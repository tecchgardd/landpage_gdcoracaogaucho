import { situationLabels, situationOf } from './adminPeople';
import { orderStatus } from './catalog';
import { staffPaymentLabels, type Capability, type Enrollment, type Group, type LocalData } from './types';
import { attendanceCount, currentAcceptance } from './workflow';

// Relatórios do painel: os mesmos dados das telas, filtrados por cidade, turma e período, prontos para CSV e PDF.
export const reportKinds = ['alunos', 'presencas', 'termos', 'ingressos', 'pagamentos', 'formandos'] as const;
export type ReportKind = typeof reportKinds[number];
export const reportCatalog: Record<ReportKind, { title: string; description: string; grant: Capability; period?: string }> = {
  alunos: { title: 'Alunos', description: 'Cadastro, contato, situação, par e padrinhos de cada inscrição.', grant: 'alunos', period: 'data da inscrição' },
  presencas: { title: 'Presenças', description: 'Presenças, faltas e frequência por aluno; com uma turma escolhida, aula a aula.', grant: 'frequencia', period: 'data da aula' },
  termos: { title: 'Termos', description: 'Quem assinou a versão vigente, quem assinou uma antiga e quem ainda não assinou.', grant: 'termos', period: 'data da assinatura' },
  ingressos: { title: 'Ingressos', description: 'Entregues, pagos, em aberto, cortesias e valores por aluno.', grant: 'financeiro' },
  pagamentos: { title: 'Pagamentos', description: 'Pedidos de inscrição com valor, forma de pagamento e situação.', grant: 'financeiro', period: 'data do pedido' },
  formandos: { title: 'Formandos', description: 'Nome no certificado, par, padrinhos, presenças e certificado emitido.', grant: 'formatura' }
};
export type ReportFilter = { city?: string; groupId?: number; from?: string; to?: string; includeCanceled?: boolean };
export type Report = { kind: ReportKind; title: string; columns: string[]; rows: string[][]; filters: string };

const zone = 'America/Sao_Paulo';
const day = (value?: string) => value ? new Date(value).toLocaleDateString('pt-BR', { timeZone: zone }) : '';
const dayKey = (value: string) => new Intl.DateTimeFormat('sv-SE', { timeZone: zone }).format(new Date(value));
const money = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const cpf = (value?: string) => { const digits = (value ?? '').replace(/\D/g, ''); return digits.length === 11 ? digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : digits; };
const phone = (value?: string) => { const digits = (value ?? '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''); return digits.length >= 10 ? `(${digits.slice(0, 2)}) ${digits.slice(2, -4)}-${digits.slice(-4)}` : digits; };
const inPeriod = (value: string | undefined, filter: ReportFilter) => {
  if (!filter.from && !filter.to) return true;
  if (!value) return false;
  const key = dayKey(value);
  return (!filter.from || key >= filter.from) && (!filter.to || key <= filter.to);
};
const byName = (a: Enrollment, b: Enrollment) => a.participant.name.localeCompare(b.participant.name, 'pt-BR');

export const reportCities = (data: LocalData) => [...new Set(data.groups.map(group => group.city).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
export const reportGroups = (data: LocalData, city?: string) => data.groups.filter(group => !city || group.city === city).sort((a, b) => a.city.localeCompare(b.city, 'pt-BR') || a.title.localeCompare(b.title, 'pt-BR'));

function scope(data: LocalData, filter: ReportFilter) {
  const groups = new Map(reportGroups(data, filter.city).filter(group => !filter.groupId || group.id === filter.groupId).map(group => [group.id, group]));
  const enrollments = data.enrollments.filter(item => groups.has(item.groupId) && (filter.includeCanceled || item.status === 'ATIVA')).sort(byName);
  return { groups, enrollments };
}

function describe(data: LocalData, kind: ReportKind, filter: ReportFilter) {
  const group = filter.groupId ? data.groups.find(item => item.id === filter.groupId) : undefined;
  const parts = [group ? `${group.title} (${group.city})` : filter.city ? `Turmas de ${filter.city}` : 'Todas as turmas'];
  const period = reportCatalog[kind].period;
  if (period && (filter.from || filter.to)) parts.push(`${period}: ${filter.from ? day(filter.from + 'T12:00:00Z') : '…'} a ${filter.to ? day(filter.to + 'T12:00:00Z') : '…'}`);
  if (filter.includeCanceled) parts.push('inclui inscrições canceladas');
  return parts.join(' · ');
}

const lessonsDone = (group: Group, filter: ReportFilter) => group.lessons.filter(lesson => lesson.status !== 'AGENDADA' && inPeriod(lesson.date, filter));

export function buildReport(data: LocalData, kind: ReportKind, filter: ReportFilter = {}): Report {
  const { groups, enrollments } = scope(data, filter);
  const groupOf = (item: Enrollment) => groups.get(item.groupId)!;
  const base = { kind, title: reportCatalog[kind].title, filters: describe(data, kind, filter) };
  if (kind === 'alunos') {
    return { ...base, columns: ['Nome', 'CPF', 'Telefone', 'E-mail', 'Cidade', 'Turma', 'Situação', 'Inscrição', 'Par', 'Padrinhos'],
      rows: enrollments.filter(item => inPeriod(item.joinedAt, filter)).map(item => { const person = item.participant; return [person.name, cpf(person.cpf), phone(person.phone), person.email ?? '', groupOf(item).city, groupOf(item).title, item.status === 'CANCELADA' ? 'Cancelada' : situationLabels[situationOf(item, groupOf(item))], day(item.joinedAt), person.partner || '', [person.sponsorOne, person.sponsorTwo].filter(Boolean).join(' e ')]; }) };
  }
  if (kind === 'presencas') {
    const single = filter.groupId ? groups.get(filter.groupId) : undefined;
    const lessons = single ? lessonsDone(single, filter) : [];
    const columns = ['Nome', 'Turma', 'Aulas realizadas', 'Presenças', 'Faltas', 'Justificadas', 'Frequência', ...lessons.map((lesson, index) => `Aula ${index + 1} (${day(lesson.date)})`)];
    const marks = { PRESENTE: 'P', FALTA: 'F', JUSTIFICADA: 'J' } as const;
    return { ...base, columns, rows: enrollments.map(item => {
      const done = lessonsDone(groupOf(item), filter);
      const count = (state: 'PRESENTE' | 'FALTA' | 'JUSTIFICADA') => done.filter(lesson => item.attendance[lesson.id]?.state === state).length;
      const present = count('PRESENTE');
      return [item.participant.name, groupOf(item).title, String(done.length), String(present), String(count('FALTA')), String(count('JUSTIFICADA')), done.length ? `${Math.round(present / done.length * 100)}%` : '',
        ...lessons.map(lesson => { const state = item.attendance[lesson.id]?.state; return state ? marks[state] : '—'; })];
    }) };
  }
  if (kind === 'termos') {
    const latest = data.terms.at(-1)?.version;
    return { ...base, columns: ['Nome', 'CPF', 'Turma', 'Situação', 'Versão', 'Assinado em', 'Forma', 'Código'],
      rows: enrollments.map(item => {
        const accepted = currentAcceptance(data, item) ?? item.terms.at(-1);
        return { item, accepted };
      }).filter(({ accepted }) => !(filter.from || filter.to) || inPeriod(accepted?.signedAt, filter)).map(({ item, accepted }) => [item.participant.name, cpf(item.participant.cpf), groupOf(item).title,
        !accepted ? 'Pendente' : accepted.version === latest ? 'Assinado (versão vigente)' : 'Assinou versão antiga', accepted ? String(accepted.version) : '', day(accepted?.signedAt), accepted ? (accepted.channel === 'PAPEL' ? 'Papel' : accepted.channel === 'PRESENCIAL' ? 'Na aula' : 'Online') : '', accepted?.document?.code ?? '']) };
  }
  if (kind === 'ingressos') {
    return { ...base, columns: ['Nome', 'Turma', 'Entregues', 'Pagos', 'Em aberto', 'Reservados', 'Cortesias', 'Utilizados', 'Valor pago', 'Valor em aberto'],
      rows: enrollments.map(item => {
        const tickets = data.tickets.filter(ticket => ticket.enrollmentId === item.id && ticket.finance !== 'CANCELADO');
        const of = (finance: string) => tickets.filter(ticket => ticket.kind !== 'CORTESIA' && ticket.finance === finance);
        const sum = (list: typeof tickets) => list.reduce((total, ticket) => total + ticket.price, 0);
        return [item.participant.name, groupOf(item).title, String(tickets.filter(ticket => ticket.kind === 'COTA').length), String(of('PAGO').length), String(of('ABERTO').length), String(of('RESERVADO').length),
          String(tickets.filter(ticket => ticket.kind === 'CORTESIA').length), String(tickets.filter(ticket => ticket.access === 'UTILIZADO').length), money(sum(of('PAGO'))), money(sum([...of('ABERTO'), ...of('RESERVADO')]))];
      }) };
  }
  if (kind === 'pagamentos') {
    const statusLabels: Record<string, string> = { PENDENTE: 'Aguardando pagamento', PAGO: 'Pago', CANCELADO: 'Cancelado', EXPIRADO: 'Expirado', ESTORNADO: 'Estornado', FALHOU: 'Falhou' };
    const orders = data.orders.filter(order => { const item = order.items[0]; return item?.itemType === 'DANCE' && item.eventId !== undefined && groups.has(item.eventId) && inPeriod(order.createdAt, filter) && (filter.includeCanceled || order.status !== 'CANCELADO'); })
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    return { ...base, columns: ['Pedido', 'Data', 'Nome', 'Turma', 'Valor', 'Forma', 'Situação', 'Pago em'],
      rows: orders.map(order => { const group = groups.get(order.items[0].eventId!)!; const status = order.refundedAt ? 'ESTORNADO' : orderStatus(order);
        const name = order.participants?.[0]?.name ?? data.accounts.find(account => account.id === order.accountId)?.profile.name ?? '';
        return [`#${order.id}`, day(order.createdAt), name, group.title, money(order.total), order.payment ? staffPaymentLabels[order.payment] : order.method === 'CARTAO' ? 'Cartão (site)' : order.method === 'PIX' ? 'Pix (site)' : '', statusLabels[status] ?? status, day(order.paidAt)]; }) };
  }
  return { ...base, columns: ['Nome no certificado', 'Turma', 'Par', 'Padrinhos', 'Presenças', 'Certificado', 'Emitido em'],
    rows: enrollments.filter(item => item.status === 'ATIVA' && !['DESISTENTE', 'TRANSFERIDO'].includes(situationOf(item, groupOf(item)))).map(item => {
      const graduation = item.certificate ?? item.graduation;
      return [graduation?.certificateName || item.participant.name, groupOf(item).title, graduation?.partner || item.participant.partner || '', [graduation?.sponsorOne || item.participant.sponsorOne, graduation?.sponsorTwo || item.participant.sponsorTwo].filter(Boolean).join(' e '),
        String(attendanceCount(item, 'PRESENTE')), item.certificate?.code ?? 'Não emitido', day(item.certificate?.issuedAt)];
    }) };
}

// CSV para Excel em português: separador ponto e vírgula, BOM para os acentos e aspas quando preciso.
// Fórmulas (=, +, -, @) ganham um apóstrofo para não serem executadas ao abrir a planilha.
export function reportCsv(report: Report) {
  const cell = (value: string) => { const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value; return /[;"\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe; };
  return '﻿' + [report.columns, ...report.rows].map(row => row.map(cell).join(';')).join('\r\n') + '\r\n';
}

export const reportFileName = (report: Report, extension: 'csv' | 'pdf', now = new Date()) =>
  `relatorio-${report.kind}-${dayKey(now.toISOString())}.${extension}`;
