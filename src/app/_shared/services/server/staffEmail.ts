import { canAccessAdminSection, type AdminSectionKey } from '../local/adminSections';
import { orderMessageEmail, type MessageTarget } from '../local/course';
import { LocalError } from '../local/mode';
import type { LocalData } from '../local/types';
import { whatsappNumber } from '../local/welcome';
import { profileOf } from '../local/workflow';

export function readStaffEmail(input: unknown) {
  const body = input as { target?: MessageTarget; subject?: unknown; text?: unknown } | null | undefined;
  const subject = typeof body?.subject === 'string' ? body.subject.trim() : '';
  const text = typeof body?.text === 'string' ? body.text.trim() : '';
  const target: MessageTarget = {
    clientId: typeof body?.target?.clientId === 'string' ? body.target.clientId : undefined,
    enrollmentId: typeof body?.target?.enrollmentId === 'string' ? body.target.enrollmentId : undefined,
    orderId: Number.isSafeInteger(body?.target?.orderId) && Number(body?.target?.orderId) > 0 ? body?.target?.orderId : undefined
  };
  if (Object.values(target).filter(Boolean).length !== 1) throw new LocalError('Informe um cliente, uma inscrição ou um pedido.');
  if (subject.length < 2 || subject.length > 140 || /[\r\n\x00]/.test(subject) || text.length < 2 || text.length > 4000 || /\x00/.test(text)) {
    throw new LocalError('Confira o assunto e o texto da mensagem.');
  }
  return { target, subject, text };
}

// Destinatário de uma mensagem da equipe, conferindo o acesso do perfil à origem (pedido, inscrição ou cliente).
function staffRecipient(data: LocalData, target: MessageTarget, what: string) {
  if (!data.staff) throw new LocalError(`Entre no painel para enviar ${what}.`, 401);
  if (data.staff.mustChangePassword) throw new LocalError('Troque a senha temporária antes de continuar.', 403);
  const profile = profileOf(data);
  const can = (...keys: AdminSectionKey[]) => keys.some(key => canAccessAdminSection(profile, key));
  if (target.orderId) {
    const order = data.orders.find(item => item.id === target.orderId);
    if (!can('financeiro') && !(can('inscricoes') && order?.items[0]?.itemType === 'DANCE')) throw new LocalError('Seu perfil não tem acesso a este pedido.', 403);
    if (!order) throw new LocalError('Pedido não encontrado.', 404);
    const buyer = data.accounts.find(item => item.id === order.accountId)?.profile;
    return { email: orderMessageEmail(data, order), phone: order.participants?.[0]?.phone || buyer?.phone };
  }
  if (target.enrollmentId) {
    if (!can('alunos', 'inscricoes', 'termos', 'ocorrencias', 'solicitacoes-baixa', 'formaturas')) throw new LocalError('Seu perfil não tem acesso a mensagens de inscrição.', 403);
    const enrollment = data.enrollments.find(item => item.id === target.enrollmentId);
    if (!enrollment) throw new LocalError('Inscrição não encontrada.', 404);
    return { email: enrollment.participant.email, phone: enrollment.participant.phone };
  }
  if (!can('clientes', 'alunos')) throw new LocalError('Seu perfil não tem acesso a mensagens de clientes.', 403);
  const client = data.accounts.find(item => item.id === target.clientId);
  if (!client) throw new LocalError('Cliente não encontrado.', 404);
  return { email: client.profile.email, phone: client.profile.phone };
}

export function staffEmailRecipient(data: LocalData, target: MessageTarget) {
  const email = staffRecipient(data, target, 'e-mail').email?.trim();
  if (!email || email.length > 254 || !/^[^\s@<>,;:"]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email) || /\.invalid$/i.test(email)) throw new LocalError('Cadastre um e-mail válido para o destinatário.', 422, 'EMAIL_DESTINATARIO_INVALIDO');
  return email;
}

export function staffWhatsappRecipient(data: LocalData, target: MessageTarget) {
  const phone = whatsappNumber(staffRecipient(data, target, 'WhatsApp').phone);
  if (!phone) throw new LocalError('Cadastre um celular válido com DDD para o destinatário.', 422, 'WHATSAPP_TELEFONE_INVALIDO');
  return phone;
}
