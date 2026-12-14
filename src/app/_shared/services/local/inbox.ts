import { text, uid } from './accounts';
import { audit } from './audit';
import { browserDataMode, LocalError, serverDataMode } from './mode';
import { updateLocal } from './storage';
import type { InboxChannel, InboxContact, InboxConversation, InboxMessage, InboxQueue, LocalData } from './types';
import { profileOf, requireStaff } from './workflow';
import { command } from './command';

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
export type InboundMessage = { channel: 'WHATSAPP' | 'INSTAGRAM'; externalId: string; at?: string; fromMe?: boolean; automatic?: boolean; text: string; phone?: string; instagramId?: string; instagramUser?: string; name?: string };
const automaticLabel = 'Mensagem automática';
const replyWindowMs = 7 * 24 * 60 * 60_000;

// Mensagem que chegou (ou saiu pelo próprio aparelho/app) pelo provedor do canal. Repetidas pelo id externo são ignoradas.
export function receiveInbound(data: LocalData, input: InboundMessage) {
  const inbox = data.inbox ??= { contacts: [], conversations: [] };
  const body = text(input.text).slice(0, 4000);
  if (!input.externalId || !body) return false;
  const echoed = inbox.conversations.flatMap(item => item.messages).find(message => message.externalId === input.externalId);
  if (echoed) { if (input.automatic) echoed.author = automaticLabel; return false; }
  const key = input.channel === 'WHATSAPP' ? phoneKey(input.phone) : '';
  if (input.channel === 'WHATSAPP' ? !key : !input.instagramId) return false;
  let contact = input.channel === 'WHATSAPP' ? inbox.contacts.find(item => phoneKey(item.phone) === key) : inbox.contacts.find(item => item.instagramId === input.instagramId);
  const handle = input.instagramUser ? '@' + input.instagramUser.replace(/^@/, '') : undefined;
  if (!contact) {
    const person = input.channel === 'WHATSAPP' ? data.accounts.find(item => phoneKey(item.profile.phone) === key)?.profile.name || data.students?.find(item => phoneKey(item.phone) === key)?.name : undefined;
    const fallback = input.channel === 'WHATSAPP' ? '+' + (input.phone ?? '').replace(/\D/g, '') : handle ?? 'Contato do Instagram';
    contact = { id: uid(), name: text(person || input.name) || fallback, phone: input.channel === 'WHATSAPP' ? (input.phone ?? '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '') : undefined, instagram: handle, instagramId: input.instagramId, tags: person ? ['Cliente'] : [], notes: '', createdAt: new Date().toISOString() };
    inbox.contacts.push(contact);
  } else if (input.channel === 'INSTAGRAM' && handle && contact.instagram !== handle) contact.instagram = handle;
  const mine = inbox.conversations.filter(item => item.contactId === contact.id && item.channel === input.channel);
  let conversation = mine.filter(item => item.status !== 'ENCERRADA').at(-1);
  const at = input.at && Number.isFinite(Date.parse(input.at)) ? new Date(input.at).toISOString() : new Date().toISOString();
  // Resposta a uma mensagem automática recente: a conversa dela volta para a fila, com o aviso de contexto.
  const latest = mine.at(-1), lastSent = latest?.messages.at(-1);
  if (!conversation && !input.fromMe && latest?.status === 'ENCERRADA' && lastSent?.author === automaticLabel && Date.parse(at) - Date.parse(lastSent.at) < replyWindowMs) {
    conversation = latest; conversation.status = 'FILA'; conversation.assignee = undefined; conversation.closedAt = undefined;
    system(conversation, 'O contato respondeu à mensagem automática.');
  }
  if (!conversation) {
    // Só a mensagem automática: a conversa nasce encerrada e reabre quando a pessoa responder.
    const status = input.automatic ? 'ENCERRADA' : input.fromMe ? 'ATENDIMENTO' : 'FILA';
    conversation = { id: uid(), protocol: protocol(), contactId: contact.id, channel: input.channel, queue: 'GERAL', status, assignee: input.fromMe && !input.automatic ? 'Equipe' : undefined, unread: 0, startedAt: at, ...(input.automatic ? { closedAt: at } : {}), messages: [] };
    inbox.conversations.push(conversation);
  }
  conversation.messages.push({ id: uid(), at, from: input.fromMe ? 'EQUIPE' : 'CONTATO', text: body, author: input.automatic ? automaticLabel : input.fromMe ? (input.channel === 'WHATSAPP' ? 'Enviado pelo celular' : 'Enviado pelo Instagram') : undefined, externalId: input.externalId });
  if (!input.fromMe) conversation.unread += 1;
  // Resposta dada direto no celular ou no app do Instagram: a conversa sai da fila.
  else if (!input.automatic && conversation.status === 'FILA') { conversation.status = 'ATENDIMENTO'; conversation.assignee = 'Equipe'; conversation.unread = 0; }
  return true;
}

// Destino de uma resposta da equipe, conferido antes de abrir o WhatsApp ou chamar a Meta.
export function outboundTarget(data: LocalData, id: string, body: string) {
  const conversation = find(data, id);
  const message = text(body);
  if (!message) throw new LocalError('Escreva a mensagem.');
  if (message.length > 4000) throw new LocalError('A mensagem passou de 4.000 caracteres.');
  if (conversation.status === 'ENCERRADA') throw new LocalError('Reabra a conversa para responder.');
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

export function recordOutbound(data: LocalData, id: string, body: string, externalId: string) {
  const conversation = find(data, id);
  if (conversation.status === 'FILA' || (conversation.status === 'ATENDIMENTO' && conversation.assignee === 'Equipe')) { conversation.status = 'ATENDIMENTO'; conversation.assignee = agent(data); system(conversation, `Atendimento assumido por ${conversation.assignee}.`); }
  conversation.unread = 0;
  const existing = conversation.messages.find(item => item.externalId === externalId);
  if (existing) { existing.from = 'EQUIPE'; existing.author = agent(data); return; }
  conversation.messages.push({ id: uid(), at: new Date().toISOString(), from: 'EQUIPE', text: text(body), author: agent(data), externalId });
  conversation.unread = 0;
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
  if (conversation.status === 'ENCERRADA') throw new LocalError('Esta conversa já foi encerrada.');
  conversation.status = 'ATENDIMENTO'; conversation.assignee = agent(data); conversation.unread = 0;
  system(conversation, `Atendimento assumido por ${conversation.assignee}.`);
  audit(data, data.staff!.role, 'Atendimento assumido', conversation.protocol);
}));

export const transferConversation = command('mensagens/transferir', (id: string, queue: InboxQueue) => updateLocal(data => {
  const conversation = find(data, id);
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
  const notice = data.notices.find(item => item.key === key);
  if (!notice?.whatsapp) throw new LocalError('Aviso não encontrado.', 404);
  if (notice.whatsapp.status !== 'FALHOU' && notice.whatsapp.status !== 'DISPENSADA') throw new LocalError(notice.whatsapp.status === 'ENVIADA' ? 'Esta mensagem já foi enviada.' : 'Esta mensagem já está na fila de envio.', 409);
  const { error, sentAt, ...delivery } = notice.whatsapp;
  void error; void sentAt;
  notice.whatsapp = { ...delivery, status: 'PENDENTE', attempts: 0 };
  notice.at = new Date().toISOString();
  audit(data, actor, 'WhatsApp reenviado', key, { before: delivery.status, after: 'PENDENTE' });
  return true;
}));

// Reenvio de um e-mail automático que falhou (Gmail fora, senha de app trocada). Os anexos guardados continuam no aviso.
export const resendEmail = command('mensagens/reenviar-email', (key: string) => updateLocal(data => {
  const actor = requireStaff(data, 'automacoes');
  const notice = data.notices.find(item => item.key === key);
  if (!notice?.email) throw new LocalError('Aviso não encontrado.', 404);
  if (notice.email.status !== 'FALHOU') throw new LocalError(notice.email.status === 'ENVIADA' ? 'Este e-mail já foi enviado.' : 'Este e-mail já está na fila de envio.', 409);
  const { error, sentAt, ...delivery } = notice.email;
  void error; void sentAt;
  notice.email = { ...delivery, status: 'PENDENTE', attempts: 0 };
  notice.at = new Date().toISOString();
  audit(data, actor, 'E-mail reenviado', key, { before: 'FALHOU', after: 'PENDENTE' });
  return true;
}));
