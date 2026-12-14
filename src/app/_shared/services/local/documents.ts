import { absoluteUrl } from '../../utils/hosts';
import { mergeCompany } from '../site/siteContent';
import { fill, parseBlocks } from '../documents/layout';
import { enrollmentFormDocument, receiptDocument, termDocument, ticketDocument, type FormValues, type ReceiptValues, type TermSignature, type TermValues, type TicketValues } from '../documents/templates';
import { ticketNumberLabel } from './tickets';
import { formatCpf, isValidCpf, onlyDigits } from '../../utils/validators';
import { staffPaymentLabels, type Acceptance, type SignedTerm, type TermIdentity, type Enrollment, type Group, type LocalData, type LocalOrder, type Term, type Ticket } from './types';

// Dados reais dos documentos oficiais (ficha, comprovante e termo), lidos do estado da plataforma. Nada aqui
// vem do navegador: no modo servidor o mesmo cálculo roda no servidor antes de gravar a assinatura.
export { defaultTermText } from './termText';

const zone = 'America/Sao_Paulo';
export const dayOf = (value?: string) => value && Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleDateString('pt-BR', { timeZone: zone, day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
const longDay = (value: string) => new Date(value).toLocaleDateString('pt-BR', { timeZone: zone, day: 'numeric', month: 'long', year: 'numeric' });
const dateTime = (value?: string) => value ? `${dayOf(value)} às ${new Date(value).toLocaleTimeString('pt-BR', { timeZone: zone, hour: '2-digit', minute: '2-digit' })}` : '';
export const phoneLabel = (value?: string) => { let d = onlyDigits(value ?? ''); if (d.length > 11 && d.startsWith('55')) d = d.slice(2); return d.length === 11 ? d.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3') : d.length === 10 ? d.replace(/^(\d{2})(\d{4})(\d{4})$/, '($1) $2-$3') : d; };
const cepLabel = (value?: string) => onlyDigits(value ?? '').replace(/^(\d{5})(\d{3})$/, '$1-$2');
const money = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const words = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove', 'vinte'];
export const orderLabel = (id: number) => `CG-${String(id).padStart(4, '0')}`;
// Código curto da matrícula (o QR leva o código inteiro, que é o que a chamada das aulas lê).
export const enrollmentLabel = (qr: string) => qr.length > 14 ? `${qr.slice(0, 12)}` : qr;
const courseName = (data: LocalData) => `Curso de Dança ${mergeCompany(data.company).name.replace(/^Grupo de Danças\s+/i, '')}`;

// Dados pessoais: o cadastro do cliente (perfil da conta) vale sobre a cópia feita na inscrição, quando é a mesma pessoa.
function personOf(data: LocalData, enrollment: Enrollment) {
  const account = data.accounts.find(item => item.id === enrollment.accountId && onlyDigits(item.profile.cpf) === onlyDigits(enrollment.participant.cpf));
  const student = data.students?.find(item => item.id === enrollment.studentId);
  const p = enrollment.participant, profile = account?.profile;
  const pick = (...values: Array<string | undefined>) => values.map(value => (value ?? '').trim()).find(Boolean) ?? '';
  return {
    name: pick(profile?.name, student?.name, p.name), cpf: pick(profile?.cpf, student?.cpf, p.cpf), phone: pick(profile?.phone, student?.phone, p.phone), email: pick(profile?.email, student?.email, p.email),
    birth: pick(profile?.birthDate, student?.birthDate), gender: pick(profile?.gender), cep: pick(profile?.cep, student?.cep, p.cep), street: pick(profile?.address, student?.address, p.address),
    number: pick(profile?.number, student?.number, p.number), complement: pick(profile?.complement, student?.complement, p.complement), neighborhood: pick(profile?.neighborhood, student?.neighborhood, p.neighborhood),
    city: pick(profile?.city, student?.city, p.city), state: pick(profile?.state, student?.state, p.state)
  };
}
const lessonDates = (group: Group) => group.lessons.map(item => item.date).filter(Boolean).sort();
const companyOf = (data: LocalData) => { const company = mergeCompany(data.company); return { name: company.name, whatsapp: phoneLabel(company.whatsapp), instagram: company.instagramHandle, site: company.site, city: company.city || 'Palhoça' }; };

// Campos do termo ({{aluno.nome}}...) e o que falta no cadastro para poder assinar.
export function termFields(data: LocalData, enrollment: Enrollment, group: Group) {
  const person = personOf(data, enrollment), company = companyOf(data), details = group.details;
  const dates = lessonDates(group), quota = group.rules.quotaSize || 7;
  const fields: Record<string, string> = {
    'aluno.nome': person.name, 'aluno.cpf': formatCpf(person.cpf), 'aluno.telefone': phoneLabel(person.phone), 'aluno.email': person.email,
    'inscricao.numero': enrollmentLabel(enrollment.qr), 'curso.nome': courseName(data), 'turma.nome': group.title, 'turma.professor': details?.teacher ?? '',
    'turma.inicio': dayOf(dates[0]) || 'a definir', 'turma.termino': dayOf(dates.at(-1)) || 'a definir', 'turma.aulas': String(group.lessons.length || group.rules.graduationLesson || 10),
    'turma.local': [group.place, details?.address, group.city].map(item => (item ?? '').trim()).filter(Boolean).join(', '),
    'turma.cota': String(quota).padStart(2, '0'), 'turma.cotaExtenso': `${String(quota).padStart(2, '0')} (${words[quota] ?? quota})`,
    'turma.aulaCota': String(group.rules.quotaLesson || 4), 'turma.aulaFinal': String(group.lessons.length || 10),
    'grupo.nome': company.name, 'grupo.cidade': company.city
  };
  // O e-mail é opcional no termo (alunos importados de planilha sem e-mail assinam do mesmo jeito; a linha fica em branco).
  // O acesso à plataforma (conta do site) continua exigindo e-mail.
  const missing = [
    person.name.split(/\s+/).length < 2 && 'o nome completo', !isValidCpf(formatCpf(person.cpf)) && 'o CPF', onlyDigits(person.phone).length < 10 && 'o telefone ou WhatsApp'
  ].filter(Boolean) as string[];
  return { fields, missing, person, company };
}

export function termValues(data: LocalData, enrollment: Enrollment, group: Group, term: Pick<Term, 'version' | 'text'>, code?: string): { values: TermValues; missing: string[] } {
  const { fields, missing, company } = termFields(data, enrollment, group);
  return {
    missing,
    values: {
      version: term.version, code,
      student: { name: fields['aluno.nome'], cpf: fields['aluno.cpf'], phone: fields['aluno.telefone'], email: fields['aluno.email'] },
      course: { name: fields['curso.nome'], group: group.title, start: fields['turma.inicio'], end: fields['turma.termino'], lessons: fields['turma.aulas'], place: fields['turma.local'] },
      company, blocks: parseBlocks(fill(term.text, fields))
    }
  };
}
export const termSignatureOf = (values: TermValues, signedAt: string, image = true, electronic?: SignedTerm['electronic'], protocol = values.code ?? ''): TermSignature => ({
  signedAt, place: values.company.city, dateLabel: longDay(signedAt), image: image && !electronic,
  ...(electronic ? { electronic: { name: values.student.name, cpf: values.student.cpf, at: `${dateTime(electronic.at)} (Brasília)`, method: electronic.identity === 'SESSAO' ? 'aceite eletrônico na área do aluno' : 'aceite eletrônico por link individual', identity: identityLabels[electronic.identity], version: values.version, protocol } } : {})
});
export const identityLabels: Record<TermIdentity, string> = { SESSAO: 'sessão autenticada na conta do(a) aluno(a)', OTP_WHATSAPP: 'código enviado ao WhatsApp cadastrado', OTP_EMAIL: 'código enviado ao e-mail cadastrado', DOCUMENTO: 'documento físico validado pela equipe' };

// Hash do conteúdo apresentado (sem a data da assinatura): o servidor confere que é o mesmo que a pessoa leu.
export async function termHash(values: TermValues) {
  const bytes = new TextEncoder().encode(JSON.stringify({ ...values, code: undefined }));
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

export function formValues(data: LocalData, enrollment: Enrollment, signed = false): FormValues | null {
  const group = data.groups.find(item => item.id === enrollment.groupId);
  if (!group) return null;
  const person = personOf(data, enrollment), { fields, company } = termFields(data, enrollment, group);
  const order = data.orders.find(item => item.id === enrollment.orderId);
  const dates = lessonDates(group), details = group.details;
  return {
    student: { name: person.name, cpf: formatCpf(person.cpf), rg: '', birth: dayOf(person.birth), gender: person.gender, street: [person.street, person.complement].filter(Boolean).join(' - '), number: person.number,
      neighborhood: person.neighborhood, city: person.city, state: person.state, cep: cepLabel(person.cep), phone: phoneLabel(person.phone), email: person.email },
    course: { group: [group.title, group.city].filter(Boolean).join(' · '), start: dayOf(dates[0]), end: dayOf(dates.at(-1)), lessons: fields['turma.aulas'], place: fields['turma.local'], days: details?.weekday ?? '', time: details?.time ?? '' },
    enrollment: { date: dayOf(enrollment.joinedAt), confirmed: enrollment.status === 'ATIVA' && (!order || order.status === 'PAGO'), code: enrollmentLabel(enrollment.qr), qr: enrollment.qr },
    company, signature: signed
  };
}

// Ingresso: dados do evento (título, data, horário, local, atração e destaques) e os do próprio ingresso.
const ticketKinds: Record<string, string> = { COTA: 'ingresso do aluno', EXTRA: 'ingresso adicional', CORTESIA: 'cortesia' };
export function ticketValues(data: LocalData, ticket: Ticket, holder = ticket.holder ?? ''): TicketValues | null {
  const event = data.events.find(item => item.id === ticket.eventId);
  if (!event) return null;
  const when = Number.isFinite(Date.parse(event.date)) ? new Date(event.date) : null;
  const part = (options: Intl.DateTimeFormatOptions) => when ? when.toLocaleString('pt-BR', { timeZone: zone, ...options }) : '';
  const hour = part({ hour: '2-digit', minute: '2-digit', hour12: false }).replace(':', 'h');
  return {
    title: event.title, subtitle: event.subtitle ?? '', dateLine: when ? `${part({ day: 'numeric' })} de ${part({ month: 'long' })}` : 'A definir', yearLine: when ? `de ${part({ year: 'numeric' })}` : '',
    timeLabel: 'A partir das', time: hour || 'A definir', place: [event.place, event.city].filter(Boolean).join(' - '), attraction: event.attraction ?? '',
    highlights: (event.highlights ?? '').split(/\s*[|\n]\s*/).filter(Boolean).slice(0, 4),
    number: ticketNumberLabel(ticket.number), code: ticket.code, holder, kind: ticketKinds[ticket.kind ?? ''] ?? ''
  };
}
export function ticketDocumentOf(data: LocalData, ticket: Ticket, holder?: string) { const values = ticketValues(data, ticket, holder); return values && ticketDocument(values); }

export const paymentMethodLabel = (order: LocalOrder) => order.payment ? staffPaymentLabels[order.payment] : order.total === 0 ? 'Gratuita' : order.method === 'PIX' ? 'Pix' : order.method === 'CARTAO' ? 'Cartão de crédito' : 'A definir';
// Comprovante: só de pedido pago. O QR leva o código do pedido para a validação no painel.
export function receiptValues(data: LocalData, order: LocalOrder, origin = ''): ReceiptValues | null {
  if (order.status !== 'PAGO') return null;
  const account = data.accounts.find(item => item.id === order.accountId);
  const people = order.participants?.map(item => item.name).filter(Boolean) ?? [];
  const course = order.items.find(item => item.itemType === 'DANCE') ? courseName(data) : order.items.map(item => item.name).join(', ');
  const group = order.items[0]?.itemType === 'DANCE' ? data.groups.find(item => item.id === order.items[0].eventId) : undefined;
  return {
    course: group ? `${course} · ${group.title}` : course, student: people[0] || account?.profile.name || 'Cliente', partner: people.slice(1).join(', ') || 'Não se aplica',
    amount: money(order.total), date: dateTime(order.paidAt ?? order.createdAt), method: paymentMethodLabel(order), code: orderLabel(order.id),
    qr: validationLink(origin, orderLabel(order.id))
  };
}
export const validationLink = (origin: string, code: string) => absoluteUrl(`/admin/documentos?tipo=validar&codigo=${encodeURIComponent(code)}`, origin);

// Documentos prontos para a tela e o PDF.
export function enrollmentForm(data: LocalData, enrollment: Enrollment) {
  const acceptance = currentSignedAcceptance(data, enrollment);
  const values = formValues(data, enrollment, Boolean(acceptance?.document?.signature || acceptance?.document?.code));
  return values && enrollmentFormDocument(values);
}
export function purchaseReceipt(data: LocalData, order: LocalOrder, origin = '') { const values = receiptValues(data, order, origin); return values && receiptDocument(values); }
export function termPreview(data: LocalData, enrollment: Enrollment) {
  const group = data.groups.find(item => item.id === enrollment.groupId);
  const term = data.terms.at(-1);
  if (!group || !term) return null;
  const { values, missing } = termValues(data, enrollment, group, term);
  return { values, missing, document: termDocument(values), term };
}
// Termo assinado: documento reconstruído do registro gravado (snapshot), nunca dos dados atuais.
export function signedTermDocument(acceptance: Acceptance) {
  const snapshot = acceptance.document?.snapshot;
  return snapshot ? termDocument(snapshot, termSignatureOf(snapshot, acceptance.signedAt, Boolean(acceptance.document?.signature || acceptance.document?.code), acceptance.document?.electronic, acceptance.document?.code)) : null;
}
export const currentSignedAcceptance = (data: LocalData, enrollment: Enrollment) => enrollment.terms.find(item => item.version === data.terms.at(-1)?.version);
