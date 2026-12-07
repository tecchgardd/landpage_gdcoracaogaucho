import { text, uid } from './accounts';
import { audit } from './audit';
import { LocalError } from './mode';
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
  add({ name: 'Júlia Ramos', email: 'julia.ramos@email.com' }, 'SITE', 'FINANCEIRO', 'ATENDIMENTO', [[48, 'CONTATO', 'Paguei o Pix da cota mas ainda aparece pendente na minha conta.'], [46, 'SISTEMA', 'Atendimento assumido por Equipe CG.'], [45, 'EQUIPE', 'Oi, Júlia! Me manda o comprovante por aqui que eu confiro agora.'], [12, 'CONTATO', 'Mandei no e-mail também. Valeu!']], 1);
  add({ name: 'Carlos Menezes', phone: '48998887766', tags: ['Cliente da loja'] }, 'WHATSAPP', 'LOJA', 'ENCERRADA', [[60 * 26, 'CONTATO', 'A camiseta oficial tem tamanho GG?'], [60 * 26 - 3, 'EQUIPE', 'Tem sim, Carlos! Já está disponível na loja do site.'], [60 * 26 - 5, 'CONTATO', 'Perfeito, já comprei. Obrigado!'], [60 * 26 - 6, 'SISTEMA', 'Atendimento encerrado por Equipe CG.']]);
  for (const enrollment of data.enrollments.filter(item => item.status === 'ATIVA').slice(0, 3)) {
    if (contacts.some(item => item.phone && item.phone === enrollment.participant.phone)) continue;
    contacts.push({ id: uid(), name: enrollment.participant.name, phone: enrollment.participant.phone || undefined, email: enrollment.participant.email || undefined, tags: ['Aluno'], notes: '', createdAt: enrollment.joinedAt });
  }
  data.inbox = { contacts, conversations };
}

export const openInbox = command('mensagens/abrir', () => updateLocal(data => { requireStaff(data, 'automacoes'); if (!data.inbox) seed(data); }));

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
  if ((channel === 'WHATSAPP' && !contact.phone) || (channel === 'INSTAGRAM' && !contact.instagram) || (channel === 'SITE' && !contact.email)) throw new LocalError(`Este contato não tem ${channel === 'WHATSAPP' ? 'telefone' : channel === 'INSTAGRAM' ? 'Instagram' : 'e-mail'} cadastrado.`);
  const open = data.inbox!.conversations.find(item => item.contactId === contactId && item.channel === channel && item.status !== 'ENCERRADA');
  if (open) return open.id;
  const conversation: InboxConversation = { id: uid(), protocol: protocol(), contactId, channel, queue, status: 'ATENDIMENTO', assignee: agent(data), unread: 0, startedAt: new Date().toISOString(), messages: [] };
  system(conversation, `Conversa iniciada por ${conversation.assignee}.`);
  data.inbox!.conversations.push(conversation);
  return conversation.id;
}));
