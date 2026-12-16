import { nowIso, text, uid } from './accounts';
import { audit } from './audit';
import { checkTemplate, requireMessage } from './automations';
import { command } from './command';
import { cleanConditions, commChannelLabels, createCommNotice, matches, optedOut, recipientOf, renderFor, type Subject } from './messaging';
import { LocalError } from './mode';
import { canSeeGroup, staffGroups } from './pendencies';
import { updateLocal } from './storage';
import { commCategories, type Campaign, type CampaignAudience, type CommCategory, type CommChannel, type CommSubject, type LocalData, type Notice } from './types';

// RN13: disparos manuais. O público é calculado pelos mesmos serviços das regras (combinado, termo, presença,
// pagamento); a equipe revisa a prévia, remove quem não deve receber e confirma. Cada destinatário aprovado vira um
// aviso (`camp:<disparo>:<destinatário>`) na mesma fila das automações, revalidado na hora do envio.

export const campaignStatusLabels: Record<Campaign['status'], string> = {
  RASCUNHO: 'Rascunho', AGENDADA: 'Agendado', AGUARDANDO: 'Aguardando processamento', EM_ANDAMENTO: 'Em andamento', PAUSADA: 'Pausado',
  CONCLUIDA: 'Concluído', CONCLUIDA_FALHAS: 'Concluído com falhas', CANCELADA: 'Cancelado', ARQUIVADA: 'Arquivado'
};
export type CampaignRecipient = { id: string; subject: Subject; name: string; group?: string; phone: string; email: string; eligible: boolean; reason?: string; duplicate?: boolean; title: string; text: string; channels: CommChannel[] };

const recipientId = (subject: Subject) => subject.enrollmentId ? `i:${subject.enrollmentId}` : subject.orderId !== undefined ? `p:${subject.orderId}` : `c:${subject.accountId}`;
const groupIdsOf = (data: LocalData, audience: CampaignAudience) => {
  const own = staffGroups(data);
  const all = data.groups.map(item => item.id).filter(id => !own || own.has(id));
  return audience.groupIds === 'TODAS' ? all : audience.groupIds.filter(id => all.includes(id));
};

// Candidatos do público, antes das condições: turmas para alunos; cadastro ativo para clientes; pedidos.
function candidates(data: LocalData, audience: CampaignAudience): Subject[] {
  if (audience.subject === 'INSCRICAO') {
    const groups = new Set(groupIdsOf(data, audience));
    return data.enrollments.filter(item => groups.has(item.groupId)).map(item => ({ enrollmentId: item.id }));
  }
  if (audience.subject === 'CLIENTE') return data.accounts.filter(item => !item.archived && !item.id.startsWith('equipe:')).map(item => ({ accountId: item.id }));
  const groups = audience.groupIds === 'TODAS' ? undefined : new Set(audience.groupIds);
  return data.orders.filter(order => !groups || (order.items[0]?.itemType === 'DANCE' && groups.has(order.items[0].eventId!)) || order.items.some(item => item.eventId !== undefined && groups.has(item.eventId))).map(order => ({ orderId: order.id }));
}
const extra = (id: string): Subject | undefined => id.startsWith('i:') ? { enrollmentId: id.slice(2) } : id.startsWith('p:') ? { orderId: Number(id.slice(2)) } : id.startsWith('c:') ? { accountId: id.slice(2) } : undefined;

// Prévia: elegíveis, excluídos (com o motivo), contatos inválidos, duplicados e canais indisponíveis.
export function campaignRecipients(data: LocalData, campaign: Pick<Campaign, 'audience' | 'channels' | 'title' | 'text'>): CampaignRecipient[] {
  const audience = campaign.audience;
  const ctx = { lessonNumber: audience.lessonNumber };
  const base = candidates(data, audience).filter(subject => matches(data, audience.conditions, subject, ctx));
  const seen = new Set(base.map(recipientId));
  for (const id of audience.include ?? []) { const subject = extra(id); if (subject && !seen.has(id)) { base.push(subject); seen.add(id); } }
  const excluded = new Set(audience.exclude ?? []);
  const sent = new Map<string, string>();
  return base.map(subject => {
    const { enrollment, name, phone, email } = recipientOf(data, subject);
    const group = enrollment ? data.groups.find(item => item.id === enrollment.groupId) : undefined;
    const rendered = renderFor(data, campaign, subject, ctx);
    const reachable = campaign.channels.filter(channel => channel === 'WHATSAPP' ? Boolean(phone) && !optedOut(data, phone) : channel === 'EMAIL' ? Boolean(email) : Boolean(enrollment));
    let reason: string | undefined;
    if (excluded.has(recipientId(subject))) reason = 'Removido pela equipe';
    else if (group && !canSeeGroup(data, group.id)) reason = 'Turma fora da sua responsabilidade';
    else if (!reachable.length) reason = phone && optedOut(data, phone) ? 'Pediu para não receber mensagens' : `Sem contato válido (${campaign.channels.map(item => commChannelLabels[item]).join(', ')})`;
    else if (rendered.missing.length) reason = `Sem valor para ${rendered.missing.map(item => `{${item}}`).join(', ')}`;
    // Mesmo contato com a mesma mensagem (ex.: o mesmo cliente por dois pedidos): só um envio.
    const fingerprint = `${phone || email}|${rendered.text}`;
    const duplicate = !reason && sent.has(fingerprint);
    if (!reason && !duplicate) sent.set(fingerprint, recipientId(subject));
    return { id: recipientId(subject), subject, name, group: group?.title, phone, email, eligible: !reason && !duplicate, reason: duplicate ? 'Contato duplicado (mesma mensagem)' : reason, duplicate, title: rendered.title, text: rendered.text, channels: reachable };
  });
}

// Andamento do disparo, sempre a partir dos avisos (sem contador paralelo).
export function campaignStats(data: Pick<LocalData, 'notices'>, id: string) {
  const list = data.notices.filter(item => item.campaignId === id);
  const state = (notice: Notice) => {
    if (notice.status === 'CANCELADA') return 'cancelada';
    const channel = notice.whatsapp ?? notice.email;
    if (!channel) return notice.status === 'REGISTRADA' ? 'enviada' : 'pendente';
    if (channel.status === 'ENVIADA') return 'enviada';
    if (channel.status === 'FALHOU') return 'falha';
    if (channel.status === 'DISPENSADA' || channel.status === 'CANCELADA') return notice.whatsapp?.error?.startsWith('Não elegível') ? 'inelegivel' : 'cancelada';
    return 'pendente';
  };
  const counts = { total: list.length, pendente: 0, enviada: 0, falha: 0, cancelada: 0, inelegivel: 0, entregue: 0, lida: 0 };
  for (const notice of list) { counts[state(notice)] += 1; if (notice.whatsapp?.deliveredAt) counts.entregue += 1; if (notice.whatsapp?.readAt) counts.lida += 1; }
  const processed = counts.total - counts.pendente;
  return { ...counts, processed, percent: counts.total ? Math.round(processed * 100 / counts.total) : 0 };
}
// Situação que acompanha a fila: agendado → em andamento → concluído (com ou sem falhas).
export function refreshCampaigns(data: LocalData, now = Date.now()) {
  for (const campaign of data.campaigns ?? []) {
    if (!['AGENDADA', 'AGUARDANDO', 'EM_ANDAMENTO'].includes(campaign.status)) continue;
    const stats = campaignStats(data, campaign.id);
    if (stats.total && !stats.pendente) campaign.status = stats.falha ? 'CONCLUIDA_FALHAS' : 'CONCLUIDA';
    else if (stats.processed && campaign.status !== 'EM_ANDAMENTO') campaign.status = 'EM_ANDAMENTO';
    else if (campaign.status === 'AGENDADA' && campaign.scheduleAt && Date.parse(campaign.scheduleAt) <= now) campaign.status = 'AGUARDANDO';
  }
}

// Revalidação no envio: disparo cancelado ou pausado e público que deixou de cumprir as condições.
export function campaignOutcome(data: LocalData, notice: Notice): { hold: string } | { cancel: string } | { message: { title: string; text: string }; termLink?: boolean } {
  const campaign = data.campaigns?.find(item => item.id === notice.campaignId);
  if (!campaign || campaign.status === 'CANCELADA' || campaign.status === 'ARQUIVADA') return { cancel: campaign ? `Disparo ${campaignStatusLabels[campaign.status].toLowerCase()}.` : 'O disparo foi removido.' };
  if (campaign.status === 'PAUSADA' || campaign.status === 'RASCUNHO') return { hold: 'Disparo pausado.' };
  if (data.commSettings?.pauseCampaigns) return { hold: 'Disparos pausados nas configurações.' };
  const subject: Subject = { enrollmentId: notice.enrollmentId, orderId: notice.orderId, accountId: notice.enrollmentId || notice.orderId ? undefined : notice.accountId };
  const ctx = { lessonNumber: campaign.audience.lessonNumber };
  if (campaign.revalidate && !matches(data, campaign.audience.conditions, subject, ctx) && !(campaign.audience.include ?? []).includes(recipientId(subject))) return { cancel: 'Não elegível após revalidação (as condições do público mudaram).' };
  const rendered = renderFor(data, campaign, subject, ctx);
  if (rendered.missing.length) return { cancel: `Sem valor para ${rendered.missing.map(item => `{${item}}`).join(', ')}.` };
  return { message: { title: rendered.title, text: rendered.text }, termLink: rendered.termLink };
}

// ---------- Comandos ----------
const subjects: CommSubject[] = ['INSCRICAO', 'CLIENTE', 'PEDIDO'];
const actorName = (data: LocalData) => data.staff?.name ?? data.staff?.role ?? 'equipe';
const log = (campaign: Campaign, data: LocalData, action: string, note?: string) => { (campaign.log ??= []).push({ at: nowIso(), by: actorName(data), action, ...(note ? { note } : {}) }); campaign.log = campaign.log.slice(-40); };
function find(data: LocalData, id: string) { const campaign = data.campaigns?.find(item => item.id === id); if (!campaign) throw new LocalError('Disparo não encontrado.', 404); return campaign; }
const pendingOf = (data: LocalData, id: string) => data.notices.filter(item => item.campaignId === id && item.status === 'AGENDADA');

export type CampaignInput = Partial<Omit<Campaign, 'status' | 'createdAt' | 'createdBy' | 'log'>>;
function cleanCampaign(data: LocalData, input: CampaignInput) {
  const name = text(input.name);
  if (name.length < 3) throw new LocalError('Dê um nome ao disparo.');
  if (!commCategories.includes(input.category as CommCategory)) throw new LocalError('Escolha a categoria.');
  const reason = text(input.reason);
  if (reason.length < 3) throw new LocalError('Informe o motivo do disparo.');
  const audience = input.audience;
  if (!audience || !subjects.includes(audience.subject)) throw new LocalError('Escolha quem vai receber.');
  let conditions;
  try { conditions = cleanConditions(audience.conditions, audience.subject); } catch (caught) { throw new LocalError(caught instanceof Error ? caught.message : 'Condição inválida.'); }
  const own = staffGroups(data);
  const groupIds = audience.groupIds === 'TODAS' ? 'TODAS' as const : (Array.isArray(audience.groupIds) ? audience.groupIds : []).map(Number).filter(id => data.groups.some(group => group.id === id));
  if (own && groupIds !== 'TODAS' && groupIds.some(id => !own.has(id))) throw new LocalError('Escolha só as turmas sob sua responsabilidade.', 403);
  if (own && audience.subject !== 'INSCRICAO') throw new LocalError('Com acesso limitado às suas turmas, o disparo vai só para os alunos delas.', 403);
  const ids = (value: unknown) => (Array.isArray(value) ? value : []).map(String).filter(item => /^[icp]:[\w-]{1,80}$/.test(item)).slice(0, 5000);
  if (own && ids(audience.include).some(id => { const groupId = id.startsWith('i:') ? data.enrollments.find(item => item.id === id.slice(2))?.groupId : undefined; return groupId === undefined || !own.has(groupId); })) throw new LocalError('Inclua só alunos das turmas sob sua responsabilidade.', 403);
  if (audience.subject === 'INSCRICAO' && groupIds !== 'TODAS' && !groupIds.length && !(Array.isArray(audience.include) && audience.include.length)) throw new LocalError('Selecione ao menos uma turma (ou todas).');
  const lessonNumber = Number.isInteger(Number(audience.lessonNumber)) && Number(audience.lessonNumber) >= 1 && Number(audience.lessonNumber) <= 60 ? Number(audience.lessonNumber) : undefined;
  if (conditions.items.some(item => item.field === 'presenca_aula') && !lessonNumber) throw new LocalError('Escolha a aula de referência para filtrar presentes ou ausentes.');
  const channels = (Array.isArray(input.channels) ? input.channels : []).filter((item): item is CommChannel => ['WHATSAPP', 'EMAIL', 'CENTRAL'].includes(item));
  if (!channels.length) throw new LocalError('Escolha ao menos um canal.');
  if (channels.includes('CENTRAL') && audience.subject !== 'INSCRICAO') throw new LocalError('A central do aluno só vale para alunos (inscrições).');
  const title = text(input.title).slice(0, 120), body = String(input.text ?? '').replace(/\r\n?/g, '\n').trim();
  checkTemplate(title, body, audience.subject);
  const scheduleAt = input.scheduleAt && Number.isFinite(Date.parse(input.scheduleAt)) ? new Date(input.scheduleAt).toISOString() : undefined;
  return { name, category: input.category as CommCategory, reason, description: text(input.description).slice(0, 500) || undefined, channels, title, text: body, templateKey: text(input.templateKey) || undefined,
    revalidate: input.revalidate !== false, scheduleAt, audience: { subject: audience.subject, groupIds, lessonNumber, conditions, include: ids(audience.include), exclude: ids(audience.exclude) } satisfies CampaignAudience };
}

export const saveCampaign = command('campanhas/salvar', (input: CampaignInput) => updateLocal(data => {
  const actor = requireMessage(data, 'campanha-criar');
  const fields = cleanCampaign(data, input);
  const list = data.campaigns ??= [];
  const previous = input.id ? find(data, input.id) : undefined;
  if (previous && !['RASCUNHO', 'PAUSADA', 'AGENDADA'].includes(previous.status)) throw new LocalError('Só disparos em rascunho, agendados ou pausados podem ser editados. Pause o disparo antes.', 409);
  if (previous) {
    // Iniciado: o público aprovado fica (sem incluir gente nova sem aprovação); muda só o conteúdo e a programação.
    const started = previous.status !== 'RASCUNHO';
    Object.assign(previous, started ? { name: fields.name, description: fields.description, title: fields.title, text: fields.text, scheduleAt: fields.scheduleAt, revalidate: fields.revalidate } : fields, { updatedAt: nowIso() });
    if (started && fields.scheduleAt) for (const notice of pendingOf(data, previous.id)) notice.at = new Date(Math.max(Date.now(), Date.parse(fields.scheduleAt))).toISOString();
    log(previous, data, 'Editado', started ? 'Conteúdo e programação dos envios ainda não feitos' : undefined);
    audit(data, actor, 'Disparo salvo', previous.id, { after: fields.name });
    return previous.id;
  }
  const campaign: Campaign = { id: uid(), ...fields, status: 'RASCUNHO', createdAt: nowIso(), createdBy: actorName(data) };
  log(campaign, data, 'Criado');
  list.unshift(campaign);
  audit(data, actor, 'Disparo salvo', campaign.id, { after: fields.name });
  return campaign.id;
}));

// Confirmação explícita: recalcula o público no servidor; se a lista mudou desde a prévia, a equipe revisa de novo.
export const confirmCampaign = command('campanhas/confirmar', (id: string, input: { expected: number; scheduleAt?: string }) => updateLocal(data => {
  const actor = requireMessage(data, 'campanha-aprovar');
  const campaign = find(data, id);
  if (campaign.status !== 'RASCUNHO') throw new LocalError('Este disparo já foi confirmado.', 409);
  const recipients = campaignRecipients(data, campaign).filter(item => item.eligible);
  if (!recipients.length) throw new LocalError('Nenhum destinatário elegível.', 422);
  if (Number(input?.expected) !== recipients.length) throw new LocalError(`A lista mudou: agora são ${recipients.length} destinatário(s). Revise a prévia antes de confirmar.`, 409, 'PREVIA_DESATUALIZADA');
  const scheduleAt = input?.scheduleAt && Number.isFinite(Date.parse(input.scheduleAt)) ? new Date(input.scheduleAt).toISOString() : campaign.scheduleAt;
  if (scheduleAt && Date.parse(scheduleAt) < Date.now() - 60_000) throw new LocalError('A data do agendamento já passou.');
  const at = scheduleAt && Date.parse(scheduleAt) > Date.now() ? scheduleAt : nowIso();
  for (const recipient of recipients) createCommNotice(data, { key: `camp:${campaign.id}:${recipient.id}`, source: 'CAMPANHA', campaignId: campaign.id, category: campaign.category, reason: campaign.reason,
    subject: recipient.subject, channels: recipient.channels, title: recipient.title, text: recipient.text, at, by: actorName(data), ref: campaign.audience.lessonNumber ? { anchor: `aula-${campaign.audience.lessonNumber}` } : undefined });
  Object.assign(campaign, { status: Date.parse(at) > Date.now() ? 'AGENDADA' : 'AGUARDANDO', scheduleAt: at, approvedAt: nowIso(), approvedBy: actorName(data), total: recipients.length });
  log(campaign, data, 'Confirmado', `${recipients.length} destinatário(s)${Date.parse(at) > Date.now() ? ` · agendado para ${new Date(at).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}` : ''}`);
  audit(data, actor, 'Disparo confirmado', campaign.id, { after: `${recipients.length} destinatário(s)` });
  return recipients.length;
}));

export const pauseCampaign = command('campanhas/pausar', (id: string) => updateLocal(data => {
  const actor = requireMessage(data, 'campanha-aprovar');
  const campaign = find(data, id);
  if (!['AGENDADA', 'AGUARDANDO', 'EM_ANDAMENTO'].includes(campaign.status)) throw new LocalError('Só disparos agendados ou em andamento podem ser pausados.', 409);
  const before = campaign.status;
  campaign.status = 'PAUSADA';
  log(campaign, data, 'Pausado', `${pendingOf(data, id).length} envio(s) aguardando`);
  audit(data, actor, 'Disparo pausado', id, { before, after: 'PAUSADA' });
  return true;
}));

export const resumeCampaign = command('campanhas/retomar', (id: string) => updateLocal(data => {
  const actor = requireMessage(data, 'campanha-aprovar');
  const campaign = find(data, id);
  if (campaign.status !== 'PAUSADA') throw new LocalError('O disparo não está pausado.', 409);
  // Os envios restantes recomeçam agora (ou no horário agendado); cada um é revalidado na hora.
  const at = campaign.scheduleAt && Date.parse(campaign.scheduleAt) > Date.now() ? campaign.scheduleAt : nowIso();
  for (const notice of pendingOf(data, id)) notice.at = at;
  campaign.status = Date.parse(at) > Date.now() ? 'AGENDADA' : 'EM_ANDAMENTO';
  log(campaign, data, 'Retomado', `${pendingOf(data, id).length} envio(s) restantes`);
  audit(data, actor, 'Disparo retomado', id, { before: 'PAUSADA', after: campaign.status });
  return true;
}));

function cancelPending(data: LocalData, notices: Notice[], reason: string) {
  for (const notice of notices) {
    notice.status = 'CANCELADA';
    if (notice.whatsapp && ['PENDENTE', 'ENVIANDO'].includes(notice.whatsapp.status)) notice.whatsapp = { ...notice.whatsapp, status: 'DISPENSADA', error: reason };
    if (notice.email && ['AGENDADA', 'PENDENTE'].includes(notice.email.status)) notice.email = { ...notice.email, status: 'CANCELADA', error: reason };
    (notice.history ??= []).push({ at: nowIso(), status: 'CANCELADA', note: reason });
  }
}

export const cancelCampaign = command('campanhas/cancelar', (id: string, reason: string) => updateLocal(data => {
  const actor = requireMessage(data, 'campanha-cancelar');
  const campaign = find(data, id);
  if (['CANCELADA', 'CONCLUIDA', 'CONCLUIDA_FALHAS', 'ARQUIVADA'].includes(campaign.status)) throw new LocalError('Este disparo já terminou.', 409);
  if (text(reason).length < 3) throw new LocalError('Informe o motivo do cancelamento.');
  const pending = pendingOf(data, id);
  cancelPending(data, pending, `Disparo cancelado: ${text(reason)}`);
  const before = campaign.status;
  Object.assign(campaign, { status: 'CANCELADA', cancelReason: text(reason) });
  log(campaign, data, 'Cancelado', `${pending.length} envio(s) não feitos · ${text(reason)}`);
  audit(data, actor, 'Disparo cancelado', id, { before, after: 'CANCELADA', reason: text(reason) });
  return pending.length;
}));

// Durante a pausa: tira pessoas dos envios que ainda não saíram (os já enviados continuam no histórico).
export const removeCampaignRecipients = command('campanhas/remover-destinatarios', (id: string, recipientIds: string[]) => updateLocal(data => {
  const actor = requireMessage(data, 'campanha-aprovar');
  const campaign = find(data, id);
  if (campaign.status !== 'PAUSADA') throw new LocalError('Pause o disparo antes de revisar os destinatários restantes.', 409);
  const keys = new Set((Array.isArray(recipientIds) ? recipientIds : []).map(item => `camp:${id}:${item}`));
  const pending = pendingOf(data, id).filter(item => keys.has(item.key));
  cancelPending(data, pending, 'Removido do disparo pela equipe.');
  log(campaign, data, 'Destinatários removidos', String(pending.length));
  audit(data, actor, 'Destinatários removidos do disparo', id, { after: String(pending.length) });
  return pending.length;
}));

export const duplicateCampaign = command('campanhas/duplicar', (id: string) => updateLocal(data => {
  const actor = requireMessage(data, 'campanha-criar');
  const source = find(data, id);
  const copy: Campaign = { ...structuredClone(source), id: uid(), name: `${source.name} (cópia)`.slice(0, 120), status: 'RASCUNHO', createdAt: nowIso(), createdBy: actorName(data), updatedAt: undefined, approvedAt: undefined, approvedBy: undefined, total: undefined, cancelReason: undefined, scheduleAt: undefined, log: [] };
  log(copy, data, 'Criado', `Cópia de ${source.name}`);
  data.campaigns!.unshift(copy);
  audit(data, actor, 'Disparo duplicado', copy.id, { before: source.name });
  return copy.id;
}));

export const archiveCampaign = command('campanhas/arquivar', (id: string) => updateLocal(data => {
  const actor = requireMessage(data, 'campanha-cancelar');
  const campaign = find(data, id);
  if (['AGENDADA', 'AGUARDANDO', 'EM_ANDAMENTO', 'PAUSADA'].includes(campaign.status)) throw new LocalError('Cancele ou conclua o disparo antes de arquivar.', 409);
  const before = campaign.status;
  campaign.status = 'ARQUIVADA';
  log(campaign, data, 'Arquivado');
  audit(data, actor, 'Disparo arquivado', id, { before, after: 'ARQUIVADA' });
  return true;
}));
