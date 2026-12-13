import { after } from 'next/server';
import { LocalError } from '../local/mode';
import { readLocal } from '../local/storage';
import type { LocalData } from '../local/types';
import { claimWhatsapp, settleWhatsapp, whatsappWindowMs, type WhatsappResult } from '../local/whatsappQueue';
import { prisma, qualified } from './db/prisma';
import { withState } from './db/state';
import { automaticWhatsappConfig, evolutionState, sendEvolutionText, type EvolutionConfig } from './evolution';

// Fila do WhatsApp automático: confere barato no banco se há aviso na hora, reserva os envios numa gravação,
// envia fora dela (um por vez, com intervalo, para o número não parecer robô) e grava o resultado com a conversa da central.
// Roda depois de cada gravação com WhatsApp novo e, para os agendados (lembretes da cota e do termo), a cada minuto.
const batch = 10;
const spacingMs = 2_500;
let running = false;

async function hasDue() {
  const rows = await prisma().$queryRawUnsafe<unknown[]>(
    `select 1 from ${qualified('avisos')} where status <> 'CANCELADA' and agendado_para <= now() and agendado_para > now() - interval '${Math.round(whatsappWindowMs / 3_600_000)} hours'
     and (dados->'whatsapp'->>'status' = 'PENDENTE' or (dados->'whatsapp' is null and status = 'AGENDADA' and (id like 'cota:%' or id like 'cota-prazo:%' or id like 'termo:%' or id like 'termo-prazo:%'))) limit 1`);
  return rows.length > 0;
}

const pause = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

let offline = false;

export async function dispatchWhatsapp(config: EvolutionConfig | null = automaticWhatsappConfig(), send: typeof sendEvolutionText = sendEvolutionText) {
  if (!config || running) return 0;
  running = true;
  try {
    if (!await hasDue()) return 0;
    // Número desconectado (QR code ainda não lido): a fila espera, sem reservar nem gastar tentativas.
    const state = await evolutionState(config);
    if (state !== 'open') { if (!offline) console.warn(`[whatsapp] instância sem conexão (${state}); mensagens aguardando.`); offline = true; return 0; }
    if (offline) console.info('[whatsapp] instância conectada; enviando a fila.');
    offline = false;
    const { result: jobs } = await withState({}, () => claimWhatsapp(readLocal(), batch), { write: true });
    if (!jobs.length) return 0;
    const results: WhatsappResult[] = [];
    for (const [index, job] of jobs.entries()) {
      if (index) await pause(spacingMs);
      try { results.push({ key: job.key, ok: true, externalId: await send(config, job.phone, job.text), text: job.text, phone: job.phone }); }
      catch (caught) {
        const error = caught instanceof LocalError ? caught.message : 'Falha ao enviar pelo WhatsApp.';
        // Aparelho desconectado no meio da vez: esta e as demais voltam para a fila sem gastar tentativa.
        if (caught instanceof LocalError && caught.code === 'WHATSAPP_DESCONECTADO') {
          for (const rest of jobs.slice(index)) results.push({ key: rest.key, ok: false, error, hold: true });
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
  } finally { running = false; }
}

// Depois de uma gravação com WhatsApp novo (primeira tentativa): roda depois da resposta, sem atrasar quem comprou.
export const freshWhatsapp = (data: Pick<LocalData, 'notices'>) => data.notices.some(item => item.whatsapp?.status === 'PENDENTE' && item.whatsapp.attempts === 0 && Date.parse(item.at) <= Date.now());
export function scheduleWhatsapp() {
  if (!automaticWhatsappConfig()) return;
  const run = () => dispatchWhatsapp().then(() => undefined);
  try { after(run); } catch { void run(); }
}

// Relógio dos agendados: um por processo (instrumentation.ts), a cada minuto.
const tickMs = 60_000;
export function startWhatsappTicker() {
  const holder = globalThis as typeof globalThis & { __cgWhatsappTicker?: ReturnType<typeof setInterval> };
  if (holder.__cgWhatsappTicker || !automaticWhatsappConfig()) return false;
  holder.__cgWhatsappTicker = setInterval(() => { void dispatchWhatsapp(); }, tickMs);
  holder.__cgWhatsappTicker.unref?.();
  console.info('[whatsapp] envio automático ligado.');
  return true;
}
