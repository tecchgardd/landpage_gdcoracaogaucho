import { absoluteUrl, areaUrls, hostSplit } from '../../utils/hosts';
import { isValidEmail } from '../../utils/validators';
import { mergeCompany } from '../site/siteContent';
import { emitDomainEvent } from './domainEvents';
import { renderMessage } from './messages';
import type { Acceptance, Enrollment, Group, LocalData, Notice } from './types';
import { whatsappNumber } from './welcome';

// Situação do termo de compromisso (estado de negócio), separada do estado das solicitações e das mensagens.
// Só ASSINADO, ACEITO e FISICO_VALIDADO contam para a cota (a regra da cota continua em workflow.quotaReady).
export type TermState = 'PENDENTE' | 'ASSINADO' | 'ACEITO' | 'FISICO_PENDENTE' | 'FISICO_VALIDADO' | 'RECUSADO';
export const termStateLabels: Record<TermState, string> = {
  PENDENTE: 'Pendente', ASSINADO: 'Assinado', ACEITO: 'Aceito eletronicamente', FISICO_PENDENTE: 'Físico aguardando validação', FISICO_VALIDADO: 'Físico validado', RECUSADO: 'Recusado'
};
export const formalized = (state: TermState) => state === 'ASSINADO' || state === 'ACEITO' || state === 'FISICO_VALIDADO';

const latest = (data: Pick<LocalData, 'terms'>) => data.terms.at(-1)?.version;
const acceptanceOf = (data: Pick<LocalData, 'terms'>, enrollment: Enrollment) => enrollment.terms.find(item => item.version === latest(data));
export const methodOf = (acceptance: Acceptance) => acceptance.method ?? (acceptance.channel === 'PAPEL' ? 'FISICO' : 'ASSINATURA');
export const methodLabels = { ASSINATURA: 'Assinatura manual', ACEITE: 'Aceite eletrônico', FISICO: 'Termo físico' } as const;

export function termState(data: Pick<LocalData, 'terms'>, enrollment: Enrollment): TermState {
  const acceptance = acceptanceOf(data, enrollment);
  if (acceptance) { const method = methodOf(acceptance); return method === 'ACEITE' ? 'ACEITO' : method === 'FISICO' ? 'FISICO_VALIDADO' : 'ASSINADO'; }
  const version = latest(data);
  if (enrollment.physicalTerms?.some(item => item.status === 'AGUARDANDO' && item.version === version)) return 'FISICO_PENDENTE';
  if (version !== undefined && enrollment.termRefusal?.version === version) return 'RECUSADO';
  return 'PENDENTE';
}

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? '';
const areaLink = (data: Pick<LocalData, 'company'>) => hostSplit && areaUrls.loja ? `${areaUrls.loja.replace(/\/$/, '')}/minha-conta/inscricoes` : `${mergeCompany(data.company).site.replace(/\/$/, '')}/minha-conta/inscricoes`;
export const courseLabel = (group?: Group) => group?.title ?? '';

// Mensagem automática pelo WhatsApp e/ou e-mail, gravada como aviso PENDENTE (no servidor sai depois da gravação).
// A chave evita duplicar: um aviso por inscrição e motivo.
function queue(data: LocalData, enrollment: Enrollment, key: string, message: { title: string; text: string }) {
  if (data.notices.some(item => item.key === key)) return false;
  const phone = whatsappNumber(enrollment.participant.phone), email = enrollment.participant.email?.trim().toLowerCase() ?? '';
  if (!phone && !isValidEmail(email)) return false;
  const notice: Notice = { key, enrollmentId: enrollment.id, ...message, at: new Date().toISOString(), status: 'REGISTRADA' };
  if (phone) notice.whatsapp = { phone, status: 'PENDENTE', attempts: 0 };
  if (isValidEmail(email)) notice.email = { to: email, status: 'PENDENTE', attempts: 0, files: [] };
  data.notices.unshift(notice);
  return true;
}

// Lembretes ligados ao calendário: ao encerrar a 1ª, 2ª, 3ª e 4ª aula, para quem ainda não formalizou o termo.
// Param após a formalização (o estado é conferido na hora) e após a recusa expressa (vai para a equipe tratar).
const stageText = [
  'Lembrete: seu termo de compromisso ainda está pendente.',
  'Reforçando: precisamos do seu aceite no termo de compromisso.',
  'Atenção: o seu termo de compromisso continua pendente.',
  'Última chamada: seu termo de compromisso ainda está pendente. Formalize o quanto antes.'
];
export function queueTermReminder(data: LocalData, group: Group, enrollment: Enrollment, lesson: number) {
  if (lesson < 1 || lesson > 4 || group.rules.termReminders === false || !latest(data) || !group.rules.requireTerm) return false;
  if (enrollment.status !== 'ATIVA' || termState(data, enrollment) !== 'PENDENTE') return false;
  return queue(data, enrollment, `termo-lembrete:${enrollment.id}:${latest(data)}:${lesson}`,
    renderMessage(data, 'termo-lembrete-aula', { nome: firstName(enrollment.participant.name), aviso: stageText[lesson - 1], curso: courseLabel(group), area: areaLink(data) }));
}

// Confirmação depois da formalização válida (assinatura, aceite ou termo físico validado).
export const queueTermConfirmation = (data: LocalData, enrollment: Enrollment, protocol: string) =>
  (emitDomainEvent(data, 'termo.assinado', { enrollmentId: enrollment.id }, { anchor: protocol }), queue(data, enrollment, `termo-confirmacao:${enrollment.id}:${latest(data)}`, renderMessage(data, 'termo-confirmacao', { nome: firstName(enrollment.participant.name), protocolo: protocol, area: areaLink(data) })));

export const acceptanceLink = (token: string, origin = typeof window !== 'undefined' && window.location ? window.location.origin : (process.env.SITE_URL || 'http://localhost:3000')) => absoluteUrl(`/termo/aceite/${token}`, origin);
