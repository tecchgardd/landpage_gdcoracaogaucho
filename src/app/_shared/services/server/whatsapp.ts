import { after } from 'next/server';
import { renderPdf } from '../documents/pdf';
import { sweepAutomations } from '../local/automations';
import { LocalError } from '../local/mode';
import { readLocal } from '../local/storage';
import { newTokens } from '../local/termAcceptance';
import { newInviteToken } from '../local/clients';
import type { LocalData } from '../local/types';
import { claimWhatsapp, settleWhatsapp, whatsappWindowMs, type WhatsappJob, type WhatsappResult } from '../local/whatsappQueue';
import { prisma, qualified } from './db/prisma';
import { withState } from './db/state';
import { automaticEmailConfig, loadArt, scheduleEmails } from './email';
import { automaticWhatsappConfig, evolutionStatus, sendEvolutionMedia, sendEvolutionText, type EvolutionConfig, type EvolutionStatus } from './evolution';

// Fila central da comunicação (WhatsApp automático, e-mails agendados, automações e disparos da Gestão de mensagens):
// confere barato no banco se há aviso na hora, reserva os envios numa gravação (revalidando cada um), envia fora dela
// (um por vez, com intervalo) e grava o resultado com a conversa da central. Roda depois de cada gravação com envio novo
// e a cada minuto; a cada 10 minutos também agenda os lembretes por data (aulas, prazo, baile, termo) das automações ativas.
const batch = 10;
const spacingMs = 2_500;
let running = false;

async function hasDue(whatsapp: boolean) {
  const rows = await prisma().$queryRawUnsafe<unknown[]>(
    `select 1 from ${qualified('avisos')} where status <> 'CANCELADA' and agendado_para <= now() and agendado_para > now() - interval '${Math.round(whatsappWindowMs / 3_600_000)} hours'
     and (${whatsapp ? `(dados->'whatsapp'->>'status' = 'PENDENTE' and coalesce(dados->'whatsapp'->>'retryAt', '') <= to_char(now() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS')) or ` : ''}dados->'email'->>'status' = 'AGENDADA' or (dados->>'source' is not null and status = 'AGENDADA')
       ${whatsapp ? "or (dados->'whatsapp' is null and status = 'AGENDADA' and (id like 'cota:%' or id like 'cota-prazo:%' or id like 'termo:%' or id like 'termo-prazo:%' or id like 'acesso:%'))" : ''}) limit 1`);
  return rows.length > 0;
}
// Há automação ativa? (a varredura por data só grava quando precisa)
async function hasActiveAutomations() {
  const rows = await prisma().$queryRawUnsafe<unknown[]>(`select 1 from ${qualified('configuracoes')} where chave = 'automacoes' and jsonb_path_exists(dados, '$[*] ? (@.status == "ATIVA")') limit 1`);
  return rows.length > 0;
}

const pause = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Último estado conhecido da instância (verificação da fila ou webhook connection.update). Nunca inventado: sem
// verificação, fica 'unknown'.
type Known = EvolutionStatus | { state: EvolutionStatus['state']; reason: EvolutionStatus['reason']; checkedAt: string; latencyMs?: number; number?: string; profileName?: string };
const holder = globalThis as typeof globalThis & { __cgWhatsappState?: Known; __cgWhatsappTicker?: ReturnType<typeof setInterval>; __cgSweepAt?: number };
export const knownWhatsappState = () => holder.__cgWhatsappState ?? null;
export function rememberWhatsappState(state: Known) { holder.__cgWhatsappState = state; }

async function sendJob(config: EvolutionConfig, job: WhatsappJob, send: typeof sendEvolutionText) {
  const id = await send(config, job.phone, job.text);
  // Documentos individuais (ficha, comprovante): um arquivo por documento, logo depois do texto.
  for (const doc of job.documents ?? []) {
    const pdf = await renderPdf(doc, loadArt, undefined, { subject: doc.title });
    await sendEvolutionMedia(config, job.phone, { mediatype: 'document', mimetype: 'application/pdf', fileName: doc.fileName, base64: Buffer.from(pdf).toString('base64') });
  }
  return id;
}

const sweepEveryMs = 10 * 60_000;
export async function dispatchWhatsapp(config: EvolutionConfig | null = automaticWhatsappConfig(), send: typeof sendEvolutionText = sendEvolutionText, options: { sweep?: boolean } = {}) {
  if (running || (!config && !automaticEmailConfig())) return 0;
  running = true;
  try {
    const sweep = Boolean(options.sweep) && Date.now() - (holder.__cgSweepAt ?? 0) >= sweepEveryMs && await hasActiveAutomations();
    if (sweep) holder.__cgSweepAt = Date.now();
    // Número desconectado (QR code ainda não lido): o WhatsApp espera, sem reservar nem gastar tentativas; e-mails e a
    // central seguem.
    let connected = false;
    if (config) {
      const status = await evolutionStatus(config, fetch, false);
      const was = holder.__cgWhatsappState?.state;
      rememberWhatsappState(status);
      connected = status.state === 'open';
      if (!connected && was !== status.state) console.warn(`[whatsapp] instância sem conexão (${status.reason}); mensagens aguardando.`);
      if (connected && was && was !== 'open') console.info('[whatsapp] instância conectada; enviando a fila.');
    }
    // Desconectado: só grava se houver e-mail ou aviso da central na hora (o WhatsApp pendente espera a conexão).
    if (!sweep && !await hasDue(connected)) return 0;
    const tokens = connected ? await newTokens(batch) : [];
    const inviteTokens = connected ? await Promise.all(Array.from({ length: batch }, () => newInviteToken())) : [];
    const { result: jobs } = await withState({}, () => {
      const data = readLocal();
      if (sweep) sweepAutomations(data);
      return claimWhatsapp(data, batch, Date.now(), { whatsapp: connected, tokens, inviteTokens });
    }, { write: true });
    if (!jobs.length || !config) return 0;
    const results: WhatsappResult[] = [];
    for (const [index, job] of jobs.entries()) {
      if (index) await pause(spacingMs);
      try { results.push({ key: job.key, ok: true, externalId: await sendJob(config, job, send), text: job.record ?? job.text, phone: job.phone }); }
      catch (caught) {
        const error = caught instanceof LocalError ? caught.message : 'Falha ao enviar pelo WhatsApp.';
        // Aparelho desconectado no meio da vez: esta e as demais voltam para a fila sem gastar tentativa.
        if (caught instanceof LocalError && caught.code === 'WHATSAPP_DESCONECTADO') {
          for (const rest of jobs.slice(index)) results.push({ key: rest.key, ok: false, error, hold: true });
          rememberWhatsappState({ state: 'close', reason: 'DESCONECTADO', checkedAt: new Date().toISOString() });
          break;
        }
        results.push({ key: job.key, ok: false, error, permanent: caught instanceof LocalError && caught.code === 'WHATSAPP_NUMERO_INVALIDO' });
      }
    }
    await withState({}, () => settleWhatsapp(readLocal(), results), { write: true });
    const sent = results.filter(item => item.ok).length;
    console.info(`[whatsapp] fila: ${sent} de ${jobs.length} enviado(s).`);
    return sent;
  } catch {
    console.warn('[whatsapp] não foi possível processar a fila.');
    return 0;
  } finally { running = false; scheduleEmails(); }
}

// Depois de uma gravação com envio novo (primeira tentativa, automação imediata ou disparo confirmado): roda depois da
// resposta, sem atrasar quem comprou.
export const freshWhatsapp = (data: Pick<LocalData, 'notices'>) => data.notices.some(item => Date.parse(item.at) <= Date.now()
  && ((item.whatsapp?.status === 'PENDENTE' && item.whatsapp.attempts === 0) || (item.source && item.status === 'AGENDADA') || item.email?.status === 'AGENDADA'));
const enabled = () => Boolean(automaticWhatsappConfig() || automaticEmailConfig());
export function scheduleWhatsapp() {
  if (!enabled()) return;
  const run = () => dispatchWhatsapp().then(() => undefined);
  try { after(run); } catch { void run(); }
}

// Relógio dos agendados: um por processo (instrumentation.ts), a cada minuto.
const tickMs = 60_000;
export function startWhatsappTicker() {
  if (holder.__cgWhatsappTicker || !enabled()) return false;
  holder.__cgWhatsappTicker = setInterval(() => { void dispatchWhatsapp(undefined, undefined, { sweep: true }); }, tickMs);
  holder.__cgWhatsappTicker.unref?.();
  console.info('[comunicacao] envio automático ligado.');
  return true;
}
