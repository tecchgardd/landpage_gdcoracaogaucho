import { canSeeGroup } from './pendencies';
import { text, uid } from './accounts';
import { audit } from './audit';
import { browserDataMode, LocalError, serverDataMode } from './mode';
import { updateLocal } from './storage';
import type { InboxChannel, InboxContact, InboxConversation, InboxMedia, InboxMessage, InboxQueue, LocalData } from './types';
import { profileOf, requireStaff } from './workflow';
import { command } from './command';
import { canMessage } from './messaging';
import { enrollmentForm, purchaseReceipt } from './documents';
import { siteOf } from './welcome';
import { recoveryMarker, type MessagePermission } from './types';

// Permissões da comunicação (perfil de acesso › Mensagens). A equipe sem a permissão vê, mas não age.
const permissionErrors: Partial<Record<MessagePermission, string>> = { responder: 'Seu perfil não pode responder conversas.', assumir: 'Seu perfil não pode assumir atendimentos.', transferir: 'Seu perfil não pode transferir atendimentos.', historico: 'Seu perfil não pode reprocessar envios.' };
export function needMessage(data: LocalData, permission: MessagePermission) { if (!canMessage(data, permission)) throw new LocalError(permissionErrors[permission] ?? 'Seu perfil não tem esta permissão de mensagens.', 403); }

export const queueLabels: Record<InboxQueue, string> = { GERAL: 'Geral', CURSO: 'Curso e turmas', BAILES: 'Bailes e ingressos', FINANCEIRO: 'Financeiro', LOJA: 'Loja' };
export const channelLabels: Record<InboxChannel, string> = { WHATSAPP: 'WhatsApp', INSTAGRAM: 'Instagram', SITE: 'Chat do site' };
const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
const protocol = () => `AT${new Date().getFullYear()}${String(Math.floor(Math.random() * 1e6)).padStart(6, '0')}`;
const agent = (data: LocalData) => data.staff?.name ?? profileOf(data)?.label ?? 'Equipe';

// Conversas de exemplo para a demonstração abrir com movimento; os alunos reais entram como contatos.
function seed(data: LocalData) {
  const contacts: InboxContact[] = [];
  const conversations: InboxConversation[] = [];
  const add = (contact: Omit<InboxContact, 'id' | 'createdAt' | 'tags' | 'notes'> & { tags?: string[] }, channel: InboxChannel, queue: InboxQueue, status: InboxConversation['status'], lines: Array<[number, InboxMessage['from'], string]>, unread = 0) => {
    const person: InboxContact = { id: uid(), createdAt: minutesAgo(60 * 24 * 20), tags: [], notes: '', ...contact };
    contacts.push(person);
    conversations.push({ id: uid(), protocol: protocol(), contactId: person.id, channel, queue, status, unread, assignee: status === 'FILA' ? undefined : 'Equipe CG', startedAt: minutesAgo(lines[0][0]), closedAt: status === 'ENCERRADA' ? minutesAgo(lines.at(-1)![0] - 2) : undefined,
      messages: lines.map(([minutes, from, body]) => ({ id: uid(), at: minutesAgo(minutes), from, text: body, author: from === 'EQUIPE' || from === 'NOTA' ? 'Equipe CG' : undefined })) });
  };
  add({ name: 'Mariana Costa', phone: '48991234567', tags: ['Interessada'] }, 'WHATSAPP', 'CURSO', 'FILA', [[26, 'CONTATO', 'Oi! Vi no Instagram que vai abrir turma nova. Quando começa?'], [25, 'CONTATO', 'Eu não tenho par, tem problema?']], 2);
  add({ name: 'Pedro Lemos', instagram: '@pedrolemos.rs' }, 'INSTAGRAM', 'BAILES', 'FILA', [[9, 'CONTATO', 'Bah, ainda tem ingresso pro baile de sábado? Quero levar minha mãe 😄']], 1);
  add({ name: 'Júlia Ramos', email: 'julia.ramos@email.com' }, 'SITE', 'FINANCEIRO', 'ATENDIMENTO', [[48, 'CONTATO', 'Paguei o Pix dos ingressos mas ainda aparece pendente na minha conta.'], [46, 'SISTEMA', 'Atendimento assumido por Equipe CG.'], [45, 'EQUIPE', 'Oi, Júlia! Me manda o comprovante por aqui que eu confiro agora.'], [12, 'CONTATO', 'Mandei no e-mail também. Valeu!']], 1);
  add({ name: 'Carlos Menezes', phone: '48998887766', tags: ['Cliente da loja'] }, 'WHATSAPP', 'LOJA', 'ENCERRADA', [[60 * 26, 'CONTATO', 'A camiseta oficial tem tamanho GG?'], [60 * 26 - 3, 'EQUIPE', 'Tem sim, Carlos! Já está disponível na loja do site.'], [60 * 26 - 5, 'CONTATO', 'Perfeito, já comprei. Obrigado!'], [60 * 26 - 6, 'SISTEMA', 'Atendimento encerrado por Equipe CG.']]);
  for (const enrollment of data.enrollments.filter(item => item.status === 'ATIVA').slice(0, 3)) {
    if (contacts.some(item => item.phone && item.phone === enrollment.participant.phone)) continue;
    contacts.push({ id: uid(), name: enrollment.participant.name, phone: enrollment.participant.phone || undefined, email: enrollment.participant.email || undefined, tags: ['Aluno'], notes: '', createdAt: enrollment.joinedAt });
  }
  data.inbox = { contacts, conversations };
}

// Só a demonstração abre com conversas de exemplo; no servidor a central começa vazia e se enche pelo WhatsApp e pelo Instagram.
export const openInbox = command('mensagens/abrir', () => updateLocal(data => { requireStaff(data, 'automacoes'); if (!data.inbox) { if (browserDataMode) seed(data); else data.inbox = { contacts: [], conversations: [] }; } }));

// Instagram só aceita resposta até 24 h depois da última mensagem do contato (política da Meta).
export const instagramWindowMs = 24 * 60 * 60_000;
export function instagramWindowOpen(conversation: InboxConversation, now = Date.now()) {
  const last = conversation.messages.filter(item => item.from === 'CONTATO').at(-1);
  return Boolean(last && now - Date.parse(last.at) < instagramWindowMs);
}

// Telefone comparável: DDD + 8 últimos dígitos (aceita com ou sem 55 e com ou sem o nono dígito).
export const phoneKey = (value?: string) => { const digits = (value ?? '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''); return digits.length >= 10 ? digits.slice(0, 2) + digits.slice(-8) : ''; };

// automatic: aviso enviado pela plataforma (Evolution API). Fica na conversa sem tirar ninguém da fila nem assumir o atendimento.
// origin/author: automação ou disparo manual (vem da fila); media: anexo (o arquivo fica no WhatsApp, baixado sob demanda).
export type InboundMessage = { channel: 'WHATSAPP' | 'INSTAGRAM'; externalId: string; at?: string; fromMe?: boolean; automatic?: boolean; text: string; phone?: string; instagramId?: string; instagramUser?: string; name?: string;
  origin?: 'AUTOMACAO' | 'CAMPANHA'; author?: string; noticeKey?: string; media?: InboxMedia };
// Cadastros com o mesmo WhatsApp (pessoas da mesma família): a central mostra todos e pede a escolha antes de enviar dados.
export const accountsByPhone = (data: LocalData, phone?: string) => { const key = phoneKey(phone); return key ? data.accounts.filter(item => !item.archived && phoneKey(item.profile.phone) === key) : []; };
const automaticLabel = 'Mensagem automática';
const replyWindowMs = 7 * 24 * 60 * 60_000;

// Mensagem que chegou (ou saiu pelo próprio aparelho/app) pelo provedor do canal. Repetidas pelo id externo são ignoradas.
export function receiveInbound(data: LocalData, input: InboundMessage) {
  const inbox = data.inbox ??= { contacts: [], conversations: [] };
  const body = text(input.text).slice(0, 4000);
  if (!input.externalId || !body) return false;
  const echoed = inbox.conversations.flatMap(item => item.messages).find(message => message.externalId === input.externalId);
  if (echoed) { if (input.automatic) { echoed.author = input.author ?? automaticLabel; echoed.origin = input.origin ?? 'AUTOMACAO'; echoed.noticeKey = input.noticeKey; } return false; }
  const key = input.channel === 'WHATSAPP' ? phoneKey(input.phone) : '';
  if (input.channel === 'WHATSAPP' ? !key : !input.instagramId) return false;
  let contact = input.channel === 'WHATSAPP' ? inbox.contacts.find(item => phoneKey(item.phone) === key) : inbox.contacts.find(item => item.instagramId === input.instagramId);
  const handle = input.instagramUser ? '@' + input.instagramUser.replace(/^@/, '') : undefined;
  if (!contact) {
    const person = input.channel === 'WHATSAPP' ? data.accounts.find(item => phoneKey(item.profile.phone) === key)?.profile.name || data.students?.find(item => phoneKey(item.phone) === key)?.name : undefined;
    const fallback = input.channel === 'WHATSAPP' ? '+' + (input.phone ?? '').replace(/\D/g, '') : handle ?? 'Contato do Instagram';
    // Um cadastro com este WhatsApp: a conversa já nasce vinculada. Vários (telefone compartilhado): a equipe escolhe.
    const owners = input.channel === 'WHATSAPP' ? accountsByPhone(data, input.phone) : [];
    contact = { id: uid(), name: text(person || input.name) || fallback, phone: input.channel === 'WHATSAPP' ? (input.phone ?? '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '') : undefined, instagram: handle, instagramId: input.instagramId, tags: person ? ['Cliente'] : ['Não vinculado'], notes: '', createdAt: new Date().toISOString(), ...(owners.length === 1 ? { accountId: owners[0].id } : {}) };
    inbox.contacts.push(contact);
  } else if (input.channel === 'INSTAGRAM' && handle && contact.instagram !== handle) contact.instagram = handle;
  const mine = inbox.conversations.filter(item => item.contactId === contact.id && item.channel === input.channel);
  let conversation = mine.filter(item => item.status !== 'ENCERRADA').at(-1);
  const at = input.at && Number.isFinite(Date.parse(input.at)) ? new Date(input.at).toISOString() : new Date().toISOString();
  // Resposta a uma mensagem automática recente: a conversa dela volta para a fila, com o aviso de contexto.
  const latest = mine.at(-1), lastSent = latest?.messages.at(-1);
  if (!conversation && !input.fromMe && latest?.status === 'ENCERRADA' && (lastSent?.origin === 'AUTOMACAO' || lastSent?.origin === 'CAMPANHA' || lastSent?.author === automaticLabel) && Date.parse(at) - Date.parse(lastSent!.at) < replyWindowMs) {
    conversation = latest; conversation.status = 'FILA'; conversation.assignee = undefined; conversation.closedAt = undefined;
    system(conversation, lastSent?.origin === 'CAMPANHA' ? 'O contato respondeu ao disparo.' : 'O contato respondeu à mensagem automática.');
  }
  if (!conversation) {
    // Só a mensagem automática: a conversa nasce encerrada e reabre quando a pessoa responder.
    const status = input.automatic ? 'ENCERRADA' : input.fromMe ? 'ATENDIMENTO' : 'FILA';
    conversation = { id: uid(), protocol: protocol(), contactId: contact.id, channel: input.channel, queue: 'GERAL', status, assignee: input.fromMe && !input.automatic ? 'Equipe' : undefined, unread: 0, startedAt: at, ...(input.automatic ? { closedAt: at } : {}), messages: [] };
    inbox.conversations.push(conversation);
  }
  conversation.messages.push({ id: uid(), at, from: input.fromMe ? 'EQUIPE' : 'CONTATO', text: body, author: input.automatic ? input.author ?? automaticLabel : input.fromMe ? (input.channel === 'WHATSAPP' ? 'Enviado pelo celular' : 'Enviado pelo Instagram') : undefined, externalId: input.externalId,
    ...(input.automatic ? { origin: input.origin ?? 'AUTOMACAO', status: 'ENVIADA' as const, ...(input.noticeKey ? { noticeKey: input.noticeKey } : {}) } : input.fromMe ? { origin: 'CELULAR' as const, status: 'ENVIADA' as const } : {}), ...(input.media ? { media: input.media } : {}) });
  if (!input.fromMe) conversation.unread += 1;
  // Resposta dada direto no celular ou no app do Instagram: a conversa sai da fila.
  else if (!input.automatic && conversation.status === 'FILA') { conversation.status = 'ATENDIMENTO'; conversation.assignee = 'Equipe'; conversation.unread = 0; }
  return true;
}

// Destino de uma resposta da equipe, conferido antes de abrir o WhatsApp ou chamar a Meta.
export function outboundTarget(data: LocalData, id: string, body: string, media = false) {
  const conversation = find(data, id);
  needMessage(data, 'responder');
  const message = text(body);
  if (!message && !media) throw new LocalError('Escreva a mensagem.');
  if (message.length > 4000) throw new LocalError('A mensagem passou de 4.000 caracteres.');
  if (conversation.status === 'ENCERRADA') throw new LocalError('Reabra a conversa para responder.');
  if (media && conversation.channel !== 'WHATSAPP') throw new LocalError('Arquivos só podem ser enviados pelo WhatsApp.', 422);
  const contact = data.inbox!.contacts.find(item => item.id === conversation.contactId);
  if (conversation.channel === 'WHATSAPP') {
    const digits = (contact?.phone ?? '').replace(/\D/g, '');
    const phone = digits.length === 10 || digits.length === 11 ? '55' + digits : digits;
    if (!/^55\d{10,11}$/.test(phone)) throw new LocalError('O contato não tem um WhatsApp válido com DDD.', 422);
    return { channel: 'WHATSAPP' as const, phone, text: message };
  }
  if (conversation.channel === 'INSTAGRAM') {
    if (!contact?.instagramId) throw new LocalError('Este contato ainda não escreveu pelo Instagram. A conversa começa quando a pessoa manda a primeira mensagem.', 422);
    if (!instagramWindowOpen(conversation)) throw new LocalError('O Instagram só permite responder até 24 horas depois da última mensagem do contato.', 422, 'INSTAGRAM_JANELA');
    return { channel: 'INSTAGRAM' as const, recipient: contact.instagramId, text: message };
  }
  throw new LocalError('O chat do site ainda não está disponível.', 422);
}

export function recordOutbound(data: LocalData, id: string, body: string, externalId: string, media?: InboxMedia) {
  const conversation = find(data, id);
  if (conversation.status === 'FILA' || (conversation.status === 'ATENDIMENTO' && conversation.assignee === 'Equipe')) { conversation.status = 'ATENDIMENTO'; conversation.assignee = agent(data); system(conversation, `Atendimento assumido por ${conversation.assignee}.`); }
  conversation.unread = 0;
  const existing = conversation.messages.find(item => item.externalId === externalId);
  if (existing) { existing.from = 'EQUIPE'; existing.author = agent(data); existing.origin = 'ATENDIMENTO'; return; }
  conversation.messages.push({ id: uid(), at: new Date().toISOString(), from: 'EQUIPE', text: text(body), author: agent(data), externalId, origin: 'ATENDIMENTO', status: 'ENVIADA', ...(media ? { media } : {}) });
  if (media) audit(data, data.staff!.role, 'Documento enviado no atendimento', conversation.protocol, { after: media.fileName ?? media.kind });
  conversation.unread = 0;
}

// Anexo recebido ou enviado: o arquivo fica no WhatsApp e é baixado sob demanda pela equipe da central.
export function mediaMessage(data: LocalData, conversationId: string, messageId: string) {
  const conversation = find(data, conversationId);
  needMessage(data, 'ver');
  const message = conversation.messages.find(item => item.id === messageId);
  if (!message?.media || !message.externalId || conversation.channel !== 'WHATSAPP') throw new LocalError('Arquivo não encontrado.', 404);
  return { externalId: message.externalId, media: message.media };
}

// Inscrições de quem está na conversa (cadastro vinculado ou mesmo WhatsApp): base do resumo acadêmico e dos documentos.
export function contactEnrollments(data: LocalData, conversationId: string) {
  const conversation = find(data, conversationId);
  const contact = data.inbox!.contacts.find(item => item.id === conversation.contactId);
  const key = phoneKey(contact?.phone);
  return data.enrollments.filter(item => ((contact?.accountId && item.accountId === contact.accountId) || (key && phoneKey(item.participant.phone) === key)) && canSeeGroup(data, item.groupId));
}
// Documento oficial pelo atendimento: só da inscrição da própria pessoa da conversa (nunca de outra).
export function outboundDocument(data: LocalData, conversationId: string, kind: 'FICHA' | 'COMPROVANTE', enrollmentId: string) {
  const enrollment = contactEnrollments(data, conversationId).find(item => item.id === enrollmentId);
  if (!enrollment) throw new LocalError('Escolha uma inscrição desta pessoa.', 404);
  const order = data.orders.find(item => item.id === enrollment.orderId);
  const doc = kind === 'FICHA' ? enrollmentForm(data, enrollment) : order?.status === 'PAGO' ? purchaseReceipt(data, order, `https://${siteOf(data)}`) : undefined;
  if (!doc) throw new LocalError(kind === 'COMPROVANTE' ? 'O pedido desta inscrição ainda não foi pago.' : 'Documento indisponível.', 409);
  return doc;
}

function find(data: LocalData, id: string) {
  requireStaff(data, 'automacoes');
  const conversation = data.inbox?.conversations.find(item => item.id === id);
  if (!conversation) throw new LocalError('Conversa não encontrada.', 404);
  return conversation;
}
const system = (conversation: InboxConversation, message: string) => conversation.messages.push({ id: uid(), at: new Date().toISOString(), from: 'SISTEMA', text: message });

export const sendMessage = command('mensagens/enviar', (id: string, body: string, note = false) => updateLocal(data => {
  const conversation = find(data, id);
  needMessage(data, 'responder');
  const message = text(body);
  if (!message) throw new LocalError('Escreva a mensagem.');
  if (message.length > 4000) throw new LocalError('A mensagem passou de 4.000 caracteres.');
  if (conversation.status === 'ENCERRADA' && !note) throw new LocalError('Reabra a conversa para responder.');
  // Respostas pelo Instagram usam a API. O WhatsApp abre no aparelho do operador.
  if (serverDataMode && !note) throw new LocalError('Envie a resposta pela central conectada.', 400);
  if (conversation.status === 'FILA' && !note) { conversation.status = 'ATENDIMENTO'; conversation.assignee = agent(data); system(conversation, `Atendimento assumido por ${conversation.assignee}.`); }
  conversation.messages.push({ id: uid(), at: new Date().toISOString(), from: note ? 'NOTA' : 'EQUIPE', text: message, author: agent(data) });
  conversation.unread = 0;
}));

export const assumeConversation = command('mensagens/assumir', (id: string) => updateLocal(data => {
  const conversation = find(data, id);
  needMessage(data, 'assumir');
  if (conversation.status === 'ENCERRADA') throw new LocalError('Esta conversa já foi encerrada.');
  // Duas pessoas clicando juntas: a gravação é serializada e a segunda recebe o aviso, sem trocar o responsável.
  if (conversation.status === 'ATENDIMENTO' && conversation.assignee && conversation.assignee !== 'Equipe' && conversation.assignee !== agent(data)) throw new LocalError(`${conversation.assignee} já assumiu este atendimento.`, 409, 'JA_ASSUMIDO');
  conversation.status = 'ATENDIMENTO'; conversation.assignee = agent(data); conversation.unread = 0;
  system(conversation, `Atendimento assumido por ${conversation.assignee}.`);
  audit(data, data.staff!.role, 'Atendimento assumido', conversation.protocol);
}));

// Transferência para outro atendente (mesma fila ou outra): a conversa sai do "Meus" de quem passou.
export const transferToAgent = command('mensagens/transferir-atendente', (id: string, userId: string) => updateLocal(data => {
  const conversation = find(data, id);
  needMessage(data, 'transferir');
  const user = data.staffUsers?.find(item => item.id === userId && item.active);
  if (!user) throw new LocalError('Atendente não encontrado ou inativo.', 404);
  if (conversation.status === 'ENCERRADA') throw new LocalError('Reabra a conversa para transferir.');
  const before = conversation.assignee ?? 'fila';
  conversation.status = 'ATENDIMENTO'; conversation.assignee = user.name;
  system(conversation, `Transferido de ${before} para ${user.name} por ${agent(data)}.`);
  audit(data, data.staff!.role, 'Atendimento transferido para atendente', conversation.protocol, { before, after: user.name });
}));

// Vincula (ou desvincula) o contato a um cadastro de cliente; com telefone compartilhado, a equipe escolhe a pessoa.
export const linkContact = command('mensagens/vincular-contato', (contactId: string, accountId: string | null) => updateLocal(data => {
  requireStaff(data, 'automacoes');
  const contact = data.inbox?.contacts.find(item => item.id === contactId);
  if (!contact) throw new LocalError('Contato não encontrado.', 404);
  const account = accountId ? data.accounts.find(item => item.id === accountId) : undefined;
  if (accountId && !account) throw new LocalError('Cliente não encontrado.', 404);
  const before = contact.accountId;
  if (account) { contact.accountId = account.id; contact.tags = contact.tags.filter(item => item !== 'Não vinculado'); if (/^\+?\d+$/.test(contact.name)) contact.name = account.profile.name; }
  else { delete contact.accountId; if (!contact.tags.includes('Não vinculado')) contact.tags.push('Não vinculado'); }
  audit(data, data.staff!.role, 'Contato vinculado ao cliente', contact.id, { before, after: account?.id ?? 'sem vínculo' });
  return true;
}));

// Confirmações do provedor (webhook messages.update): entregue e lida, só para frente (eventos fora de ordem não voltam o estado).
const rank = { ENVIADA: 1, ENTREGUE: 2, LIDA: 3, FALHOU: 0 } as const;
export function applyMessageStatus(data: LocalData, updates: Array<{ externalId: string; status: 'ENTREGUE' | 'LIDA' | 'FALHOU'; at?: string }>) {
  let changed = 0;
  const byId = new Map<string, InboxMessage>();
  for (const conversation of data.inbox?.conversations ?? []) for (const message of conversation.messages) if (message.externalId) byId.set(message.externalId, message);
  for (const update of updates) {
    const at = update.at && Number.isFinite(Date.parse(update.at)) ? update.at : new Date().toISOString();
    const message = byId.get(update.externalId);
    if (message && (update.status === 'FALHOU' ? message.status !== 'LIDA' && message.status !== 'ENTREGUE' : rank[update.status] > rank[message.status ?? 'ENVIADA'])) { message.status = update.status; changed += 1; }
    const notice = data.notices.find(item => item.whatsapp?.externalId === update.externalId);
    if (notice?.whatsapp) {
      if (update.status !== 'FALHOU' && !notice.whatsapp.deliveredAt) { notice.whatsapp.deliveredAt = at; (notice.history ??= []).push({ at, status: 'ENTREGUE' }); changed += 1; }
      if (update.status === 'LIDA' && !notice.whatsapp.readAt) { notice.whatsapp.readAt = at; (notice.history ??= []).push({ at, status: 'LIDA' }); changed += 1; }
    }
  }
  return changed;
}

export const transferConversation = command('mensagens/transferir', (id: string, queue: InboxQueue) => updateLocal(data => {
  const conversation = find(data, id);
  needMessage(data, 'transferir');
  if (conversation.queue === queue) return;
  const before = queueLabels[conversation.queue];
  conversation.queue = queue; conversation.status = conversation.status === 'ENCERRADA' ? 'ENCERRADA' : 'FILA'; conversation.assignee = undefined;
  system(conversation, `Transferido de ${before} para ${queueLabels[queue]} por ${agent(data)}.`);
  audit(data, data.staff!.role, 'Atendimento transferido', conversation.protocol, { before, after: queueLabels[queue] });
}));

export const closeConversation = command('mensagens/encerrar', (id: string) => updateLocal(data => {
  const conversation = find(data, id);
  if (conversation.status === 'ENCERRADA') return;
  conversation.status = 'ENCERRADA'; conversation.closedAt = new Date().toISOString(); conversation.unread = 0;
  system(conversation, `Atendimento encerrado por ${agent(data)}.`);
  audit(data, data.staff!.role, 'Atendimento encerrado', conversation.protocol);
}));

export const reopenConversation = command('mensagens/reabrir', (id: string) => updateLocal(data => {
  const conversation = find(data, id);
  conversation.status = 'ATENDIMENTO'; conversation.closedAt = undefined; conversation.assignee = agent(data);
  system(conversation, `Conversa reaberta por ${conversation.assignee}.`);
}));

export const markRead = command('mensagens/marcar-lida', (id: string) => updateLocal(data => { const conversation = find(data, id); conversation.unread = 0; }));

// Só na demonstração: simula o contato respondendo, para testar fila, não lidas e avisos.
export const simulateIncoming = command('mensagens/simular-recebida', (id: string, body: string) => updateLocal(data => {
  const conversation = find(data, id);
  if (conversation.status === 'ENCERRADA') { conversation.status = 'FILA'; conversation.assignee = undefined; conversation.closedAt = undefined; system(conversation, 'O contato voltou a escrever. Conversa de volta para a fila.'); }
  conversation.messages.push({ id: uid(), at: new Date().toISOString(), from: 'CONTATO', text: text(body) || 'Oi, ainda estou aqui 🙂' });
  conversation.unread += 1;
}));

export const saveContact = command('mensagens/salvar-contato', (input: { id?: string; name: string; phone?: string; email?: string; instagram?: string; tags?: string[]; notes?: string }) => updateLocal(data => {
  requireStaff(data, 'automacoes');
  data.inbox ??= { contacts: [], conversations: [] };
  const name = text(input.name);
  if (name.length < 2) throw new LocalError('Informe o nome do contato.');
  const phone = text(input.phone).replace(/\D/g, '');
  if (phone && (phone.length < 10 || phone.length > 13)) throw new LocalError('Confira o telefone com DDD.');
  const email = text(input.email).toLowerCase();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new LocalError('Confira o e-mail.');
  const instagram = text(input.instagram).replace(/^@?/, input.instagram?.trim() ? '@' : '');
  if (!phone && !email && !instagram) throw new LocalError('Informe pelo menos telefone, e-mail ou Instagram.');
  const fields = { name, phone: phone || undefined, email: email || undefined, instagram: instagram || undefined, tags: (input.tags ?? []).map(text).filter(Boolean).slice(0, 10), notes: text(input.notes) };
  const existing = input.id ? data.inbox.contacts.find(item => item.id === input.id) : undefined;
  if (input.id && !existing) throw new LocalError('Contato não encontrado.', 404);
  if (existing) Object.assign(existing, fields); else data.inbox.contacts.push({ id: uid(), createdAt: new Date().toISOString(), ...fields });
  audit(data, data.staff!.role, 'Contato salvo', name);
  return existing?.id ?? data.inbox.contacts.at(-1)!.id;
}));

export const startConversation = command('mensagens/iniciar', (contactId: string, channel: InboxChannel, queue: InboxQueue) => updateLocal(data => {
  requireStaff(data, 'automacoes');
  const contact = data.inbox?.contacts.find(item => item.id === contactId);
  if (!contact) throw new LocalError('Contato não encontrado.', 404);
  if (serverDataMode && channel !== 'WHATSAPP') throw new LocalError(channel === 'INSTAGRAM' ? 'No Instagram, a conversa começa quando a pessoa manda mensagem para o perfil do grupo.' : 'O chat do site ainda não está disponível.', 422);
  if ((channel === 'WHATSAPP' && !contact.phone) || (channel === 'INSTAGRAM' && !contact.instagram) || (channel === 'SITE' && !contact.email)) throw new LocalError(`Este contato não tem ${channel === 'WHATSAPP' ? 'telefone' : channel === 'INSTAGRAM' ? 'Instagram' : 'e-mail'} cadastrado.`);
  const open = data.inbox!.conversations.find(item => item.contactId === contactId && item.channel === channel && item.status !== 'ENCERRADA');
  if (open) return open.id;
  const conversation: InboxConversation = { id: uid(), protocol: protocol(), contactId, channel, queue, status: 'ATENDIMENTO', assignee: agent(data), unread: 0, startedAt: new Date().toISOString(), messages: [] };
  system(conversation, `Conversa iniciada por ${conversation.assignee}.`);
  data.inbox!.conversations.push(conversation);
  return conversation.id;
}));

// Reenvio de um aviso automático cujo WhatsApp falhou (desconectado, número inválido corrigido, 3 tentativas
// esgotadas). Volta para a fila com novas tentativas; a chave do aviso continua a mesma, então não duplica.
export const resendWhatsapp = command('mensagens/reenviar-whatsapp', (key: string) => updateLocal(data => {
  const actor = requireStaff(data, 'automacoes');
  needMessage(data, 'historico');
  const notice = data.notices.find(item => item.key === key);
  if (!notice?.whatsapp) throw new LocalError('Aviso não encontrado.', 404);
  if (notice.status === 'CANCELADA') throw new LocalError('Esta mensagem foi cancelada e não pode voltar à fila.', 409);
  if (notice.whatsapp.status !== 'FALHOU' && notice.whatsapp.status !== 'DISPENSADA') throw new LocalError(notice.whatsapp.status === 'ENVIADA' ? 'Esta mensagem já foi enviada.' : 'Esta mensagem já está na fila de envio.', 409);
  const { error, sentAt, retryAt, ...delivery } = notice.whatsapp;
  void error; void sentAt; void retryAt;
  notice.whatsapp = { ...delivery, status: 'PENDENTE', attempts: 0 };
  notice.at = new Date().toISOString();
  audit(data, actor, 'WhatsApp reenviado', key, { before: delivery.status, after: 'PENDENTE' });
  return true;
}));

// Reenvio de um e-mail automático que falhou (Gmail fora, senha de app trocada). Os anexos guardados continuam no aviso.
export const resendEmail = command('mensagens/reenviar-email', (key: string) => updateLocal(data => {
  const actor = requireStaff(data, 'automacoes');
  needMessage(data, 'historico');
  const notice = data.notices.find(item => item.key === key);
  if (!notice?.email) throw new LocalError('Aviso não encontrado.', 404);
  if (notice.status === 'CANCELADA') throw new LocalError('Esta mensagem foi cancelada e não pode voltar à fila.', 409);
  if (notice.email.status !== 'FALHOU') throw new LocalError(notice.email.status === 'ENVIADA' ? 'Este e-mail já foi enviado.' : 'Este e-mail já está na fila de envio.', 409);
  if (notice.text.includes(recoveryMarker)) throw new LocalError('O código de recuperação de senha não é reenviado: a pessoa pede um novo na página "Esqueci minha senha".', 409);
  const { error, sentAt, ...delivery } = notice.email;
  void error; void sentAt;
  notice.email = { ...delivery, status: 'PENDENTE', attempts: 0 };
  notice.at = new Date().toISOString();
  audit(data, actor, 'E-mail reenviado', key, { before: 'FALHOU', after: 'PENDENTE' });
  return true;
}));
