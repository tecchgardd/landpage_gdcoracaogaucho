import { codeFor, nowIso, requireAccount, text, uid } from './accounts';
import { audit } from './audit';
import { eventAvailability, moneyTotal } from './catalog';
import { LocalError } from './mode';
import { updateLocal } from './storage';
import { staffRoles, type AccessProfile, type Audit, type Benefit, type Capability, type Enrollment, type Graduation, type Group, type LocalData, type Notice, type QuotaRequest, type Role } from './types';
import { command } from './command';
import { renderMessage } from './messages';
import { applyQuotaPlan, noticeStillDue, queueQuotaDelivered } from './deadlines';
import { studentTicketsEnabled } from './studentTickets';
import { emitTickets, repeat } from './tickets';
import { queueTermReminder } from './termNotices';
import { canSeeGroup, checkAbsences, restrictionsOf } from './pendencies';

export const roles: Record<Role, { label: string; grants: Capability[] }> = {
  admin: { label: 'Administração', grants: ['catalogo', 'frequencia', 'financeiro', 'evento', 'alunos', 'clientes', 'formatura', 'termos', 'automacoes', 'auditoria', 'configuracoes'] },
  professor: { label: 'Professor', grants: ['frequencia'] },
  financeiro: { label: 'Financeiro', grants: ['financeiro'] },
  evento: { label: 'Portaria', grants: ['evento'] },
  suporte: { label: 'Suporte', grants: ['alunos', 'clientes'] }
};
const roleDescriptions: Record<Role, string> = {
  admin: 'Acesso total ao painel, inclusive configurações.', professor: 'Chamada das aulas e check-in.', financeiro: 'Pedidos, pagamentos, ingressos e caixa.',
  evento: 'Portaria dos bailes e validação de ingressos.', suporte: 'Atendimento a alunos e inscrições.'
};

// Perfis padrão (podem ter as permissões ajustadas em Configurações) + perfis criados pela equipe.
export function accessProfiles(data: LocalData): AccessProfile[] {
  const saved = data.accessProfiles ?? [];
  const builtIn = staffRoles.filter(role => role === 'admin' || !saved.some(item => item.id === role && item.removed)).map(role => {
    const override = saved.find(item => item.id === role);
    const grants = override?.grants ?? roles[role].grants;
    return { id: role, label: override?.label ?? roles[role].label, description: override?.description ?? roleDescriptions[role], base: role, builtIn: true, grants: role === 'admin' ? Array.from(new Set([...grants, 'clientes' as Capability, 'configuracoes' as Capability])) : grants, sections: override?.sections };
  });
  return [...builtIn, ...saved.filter(item => !staffRoles.includes(item.id as Role))];
}

// Perfis padrão excluídos pela equipe (Administração nunca sai), que podem ser restaurados.
export const removedProfiles = (data: LocalData): Array<{ id: Role; label: string }> =>
  staffRoles.filter(role => role !== 'admin' && data.accessProfiles?.some(item => item.id === role && item.removed)).map(role => ({ id: role, label: roles[role].label }));

export function profileOf(data: LocalData) {
  const session = data.staff;
  if (!session) return undefined;
  // Usuário desativado perde o acesso na hora, mesmo com a sessão aberta.
  const user = session.userId ? data.staffUsers?.find(item => item.id === session.userId) : undefined;
  if (session.userId && (!user || !user.active)) return undefined;
  return accessProfiles(data).find(item => item.id === (user?.profileId ?? session.profileId ?? session.role));
}
export const grantsOf = (data: LocalData): Capability[] => profileOf(data)?.grants ?? [];

export function requireStaff(data: LocalData, capability: Capability) {
  const role = data.staff?.role;
  if (!role || !grantsOf(data).includes(capability)) throw new LocalError('Seu perfil não tem acesso a esta operação.', 403);
  if (data.staff?.mustChangePassword) throw new LocalError('Troque a senha temporária antes de continuar.', 403);
  return role;
}

export function enqueue(data: LocalData, item: Omit<Notice, 'status' | 'at'> & { at?: string }) {
  if (!data.notices.some(entry => entry.key === item.key)) data.notices.unshift({ ...item, at: item.at ?? nowIso(), status: 'AGENDADA' });
}

export function scheduleReminders(data: LocalData, enrollment: Enrollment, group: Group) {
  const first = group.lessons[0];
  if (!first || first.status !== 'AGENDADA') return;
  const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date(first.date));
  const dayStart = Date.parse(`${day}T09:00:00-03:00`);
  for (const [kind, offset] of [['D-1', 86_400_000], ['D0', 0]] as const) {
    const time = dayStart - offset;
    if (time <= Date.parse(enrollment.joinedAt) || time > Date.parse(first.date)) continue;
    enqueue(data, { key: `${kind}:${enrollment.id}:${group.scheduleVersion}`, enrollmentId: enrollment.id, calendar: true,
      at: new Date(time).toISOString(), ...renderMessage(data, kind === 'D-1' ? 'primeira-aula-vespera' : 'primeira-aula-hoje', { turma: group.title, local: group.place, data: new Date(first.date).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }) }) });
  }
}

// Professor com turmas definidas (StaffUser.groupIds) só opera as próprias turmas.
export function requireGroupScope(data: LocalData, groupId: number) {
  if (!canSeeGroup(data, groupId)) throw new LocalError('Esta turma não está sob a sua responsabilidade.', 403);
}

export function findGroup(data: LocalData, id: number) {
  const group = data.groups.find(item => item.id === id);
  if (!group) throw new LocalError('Turma não encontrada.', 404);
  return group;
}

export function ownEnrollment(data: LocalData, id: string) {
  const account = requireAccount(data);
  const enrollment = data.enrollments.find(item => item.id === id && item.accountId === account.id);
  if (!enrollment) throw new LocalError('Inscrição não encontrada nesta conta.', 404);
  return enrollment;
}

export const attendanceCount = (enrollment: Enrollment, state: 'PRESENTE' | 'FALTA') =>
  Object.values(enrollment.attendance).filter(item => item.state === state).length;
export const lessonClosed = (group: Group, position: number) => group.lessons[position - 1]?.status === 'ENCERRADA';
// O termo libera no fim da primeira aula, quando a equipe envia o termo com prazo ou libera a assinatura online
// (inclusive ao desfazer um registro em papel). Quem já assinou uma versão assina a nova sem esperar.
export const maySign = (group: Group, enrollment: Enrollment) => enrollment.status === 'ATIVA' && (lessonClosed(group, 1) || Boolean(enrollment.termPlan || enrollment.termOpenedAt) || enrollment.terms.length > 0);
export const mayGraduate = (group: Group, enrollment: Enrollment) => enrollment.status === 'ATIVA' && lessonClosed(group, group.rules.graduationLesson);
export const currentAcceptance = (data: LocalData, enrollment: Enrollment) => enrollment.terms.find(item => item.version === data.terms.at(-1)?.version);
export const canReceiveQuota = (enrollment: Enrollment) => enrollment.status === 'ATIVA' && enrollment.situation !== 'DESISTENTE' && enrollment.situation !== 'TRANSFERIDO';
// Entrega automática só para aluno regular: sem pagamento em aberto ou suspensão (pendencies.ts).
// O termo não segura a entrega em nenhuma turma: continua como pendência do aluno, com os lembretes.
// A aula da entrega libera ao ser aberta (ou depois de encerrada).
export const quotaLessonReached = (group: Group) => ['ABERTA', 'ENCERRADA'].includes(group.lessons[group.rules.quotaLesson - 1]?.status ?? '');
export const quotaReady = (data: LocalData, group: Group, enrollment: Enrollment) =>
  canReceiveQuota(enrollment) && enrollment.groupId === group.id && (group.details?.initialTickets ?? 10) > 0 && quotaLessonReached(group) &&
  attendanceCount(enrollment, 'PRESENTE') >= group.rules.minimumAttendances && restrictionsOf(data, enrollment).blocking.every(item => item.type === 'TERMO_NAO_ASSINADO');

// Entrega da cota: `initialTickets` ingressos (padrão 10) para o compromisso de `quotaSize` (padrão 7).
// Sem prazo escolhido, vale o prazo padrão (última aula da turma), aplicado só a esta entrega nova.
export function issueQuota(data: LocalData, group: Group, enrollment: Enrollment, event: LocalData['events'][number], actor: Audit['actor'] = 'sistema', detail = '') {
  const count = group.details?.initialTickets ?? 10;
  if (!canReceiveQuota(enrollment) || enrollment.groupId !== group.id || event.id !== group.rules.eventId) throw new LocalError('Esta inscrição não pode receber ingressos desta turma.', 409);
  if (enrollment.quotaIssued) throw new LocalError('Os ingressos deste aluno já foram entregues.', 409);
  if (count < 1) throw new LocalError('Defina a quantidade inicial de ingressos no combinado da turma.');
  emitTickets(data, event, repeat(count, { enrollmentId: enrollment.id, price: event.price, finance: 'ABERTO', access: 'DISPONIVEL', kind: 'COTA' }), { prefix: 'COTA' });
  enrollment.quotaIssued = true;
  delete enrollment.quotaCanceled;
  const prazo = applyQuotaPlan(data, enrollment, actor, count, event.price);
  audit(data, actor, 'Ingressos entregues ao aluno', enrollment.id, { after: `${count} ingressos · compromisso ${enrollment.commitment ?? group.rules.quotaSize} · ${prazo ? `prazo ${prazo}` : 'sem prazo'}${detail ? ` · ${detail}` : ''}` });
  queueQuotaDelivered(data, group, enrollment, count, event.price, prazo);
  return { count, prazo };
}

// Cada inscrição aponta para o cadastro do aluno (um por CPF). Inscrições do site criam o cadastro na hora.
export function linkStudents(data: LocalData) {
  data.students ??= [];
  for (const enrollment of data.enrollments) {
    if (enrollment.studentId && data.students.some(item => item.id === enrollment.studentId)) continue;
    let student = data.students.find(item => item.cpf === enrollment.participant.cpf);
    if (!student) {
      const at = nowIso();
      student = { ...enrollment.participant, id: uid(), accountId: enrollment.accountId, createdAt: at, updatedAt: at };
      data.students.push(student);
    }
    enrollment.studentId = student.id;
    if (!student.accountId && enrollment.accountId) student.accountId = enrollment.accountId;
  }
  // Aluno sem cliente vinculado: liga ao cliente da própria conta ou ao cliente com o mesmo CPF.
  for (const student of data.students.filter(item => !item.clientId)) {
    const client = data.accounts.find(item => item.id === student.accountId) ?? data.accounts.find(item => item.profile.cpf === student.cpf);
    if (client && !data.students.some(item => item.clientId === client.id)) student.clientId = client.id;
  }
}

// Desistente ou desligado (inscrição não ativa) não tem direito a cortesia.
export const benefitAllowed = (enrollment: Enrollment) => enrollment.status === 'ATIVA' && enrollment.situation !== 'DESISTENTE';
const paidSales = (data: LocalData, enrollmentId: string) => data.tickets.filter(item => item.enrollmentId === enrollmentId && item.finance === 'PAGO' && item.kind !== 'CORTESIA').length;

// Um estorno pode tirar o aluno da meta antes da decisão. O histórico fica e a mesma oferta volta ao recuperar a meta.
export const benefitEligible = (data: LocalData, benefit: Benefit) =>
  data.enrollments.some(item => item.id === benefit.enrollmentId && item.groupId === benefit.groupId && benefitAllowed(item) && item.quotaIssued) &&
  paidSales(data, benefit.enrollmentId) >= benefit.milestone;

// A cada `courtesyEvery` ingressos pagos (padrão 10), nasce um benefício pendente para a equipe decidir: cortesia ou mesa.
export function detectBenefits(data: LocalData) {
  data.benefits ??= [];
  for (const enrollment of data.enrollments.filter(benefitAllowed)) {
    const group = data.groups.find(item => item.id === enrollment.groupId);
    const every = group?.details?.courtesyEvery ?? 10;
    if (!group || every < 1) continue;
    const paid = paidSales(data, enrollment.id);
    for (let milestone = every; milestone <= paid; milestone += every) {
      if (data.benefits.some(item => item.enrollmentId === enrollment.id && item.milestone === milestone)) continue;
      data.benefits.push({ id: uid(), enrollmentId: enrollment.id, groupId: group.id, milestone, paid, createdAt: nowIso(), status: 'PENDENTE' });
      audit(data, 'sistema', 'Benefício liberado', enrollment.id, { after: `${milestone} ingressos pagos` });
    }
  }
}

export function reconcileQuotas(data: LocalData) {
  linkStudents(data);
  for (const enrollment of data.enrollments) {
    if (enrollment.quotaIssued || enrollment.quotaCanceled) continue;
    const group = findGroup(data, enrollment.groupId);
    const event = data.events.find(item => item.id === group.rules.eventId && item.status === 'PUBLICADO');
    const count = group.details?.initialTickets ?? 10;
    if (!event || !group.rules.quotaSize || !quotaReady(data, group, enrollment)) continue;
    if (eventAvailability(data, event) < count) {
      // Um registro por matrícula: a entrega acontece sozinha quando houver vagas (ou pela equipe).
      if (!data.audit.some(entry => entry.action === 'Entrega automática aguardando vagas' && entry.target === enrollment.id)) {
        audit(data, 'sistema', 'Entrega automática aguardando vagas', enrollment.id, { after: `${count} ingressos · ${eventAvailability(data, event)} livre(s) em ${event.title}` });
      }
      continue;
    }
    issueQuota(data, group, enrollment, event);
  }
  detectBenefits(data);
}

function updateAbsenceNotice(data: LocalData, group: Group, enrollment: Enrollment) {
  if (group.rules.absenceAlert > 0 && attendanceCount(enrollment, 'FALTA') >= group.rules.absenceAlert) {
    enqueue(data, { key: `faltas:${enrollment.id}:${group.rules.absenceAlert}`, enrollmentId: enrollment.id,
      ...renderMessage(data, 'faltas', { faltas: group.rules.absenceAlert, turma: group.title }) });
  }
}

function changeLessonImpl(groupId: number, lessonId: string, transition: 'abrir' | 'encerrar') {
  return updateLocal(data => {
    const actor = requireStaff(data, 'frequencia');
    const group = findGroup(data, groupId);
    requireGroupScope(data, group.id);
    const index = group.lessons.findIndex(item => item.id === lessonId);
    const lesson = group.lessons[index];
    if (!lesson) throw new LocalError('Aula não encontrada.', 404);
    const before = lesson.status;
    if (transition === 'abrir') {
      if (before === 'ABERTA') return;
      if (before !== 'AGENDADA' || group.lessons.slice(0, index).some(item => item.status !== 'ENCERRADA') || group.status !== 'PUBLICADO') {
        throw new LocalError('Encerre as aulas anteriores para abrir esta aula.');
      }
      lesson.status = 'ABERTA';
      lesson.openedAt = nowIso();
      reconcileQuotas(data);
    } else {
      if (before !== 'ABERTA') throw new LocalError('Abra a aula antes de encerrá-la.');
      lesson.status = 'ENCERRADA';
      lesson.closedAt = nowIso();
      for (const enrollment of data.enrollments.filter(item => item.groupId === groupId && item.status === 'ATIVA' && item.joinedAt <= (lesson.openedAt ?? lesson.closedAt!))) {
        enrollment.attendance[lesson.id] ??= { state: 'FALTA', at: lesson.closedAt, actor, reason: 'Encerramento da aula' };
        updateAbsenceNotice(data, group, enrollment);
        checkAbsences(data, group, enrollment);
        if (index === 0) {
          const present = enrollment.attendance[lesson.id].state === 'PRESENTE';
          enqueue(data, { key: `primeira-aula:${enrollment.id}`, enrollmentId: enrollment.id, ...renderMessage(data, present ? 'primeira-aula-presente' : 'primeira-aula-ausente', { turma: group.title }) });
        }
        if (queueTermReminder(data, group, enrollment, index + 1)) audit(data, 'sistema', 'Lembrete do termo agendado', enrollment.id, { after: `${index + 1}ª aula` });
      }
      reconcileQuotas(data);
    }
    audit(data, actor, transition === 'abrir' ? 'Aula aberta' : 'Aula encerrada', lesson.id, { before, after: lesson.status });
  });
}
export const changeLesson = command('aulas/alterar', changeLessonImpl);

// offline: registro feito sem internet (chamada offline do painel), enviado depois. `at` é a hora da leitura no aparelho;
// se a presença mudou no servidor depois disso, o registro offline não sobrescreve: vira conflito para a equipe decidir.
const attendanceLabel = (state: string) => ({ PRESENTE: 'presente', FALTA: 'falta', JUSTIFICADA: 'falta justificada' } as Record<string, string>)[state] ?? state;
export type OfflineMark = { at: string; id: string };
function offlineMoment(offline: OfflineMark | undefined) {
  if (!offline) return undefined;
  const at = new Date(String(offline.at ?? ''));
  if (Number.isNaN(at.getTime()) || at.getTime() > Date.now() + 5 * 60_000 || at.getTime() < Date.now() - 7 * 86_400_000) throw new LocalError('Registro offline com data inválida ou com mais de 7 dias.', 422, 'OFFLINE_INVALIDO');
  if (!/^[\w-]{8,64}$/.test(String(offline.id ?? ''))) throw new LocalError('Registro offline sem identificação.', 422, 'OFFLINE_INVALIDO');
  return { at: at.toISOString(), id: String(offline.id) };
}
function registerAttendanceImpl(groupId: number, lessonId: string, identifier: string, state: 'PRESENTE' | 'FALTA' | 'JUSTIFICADA', reason = '', offlineInput?: OfflineMark) {
  return updateLocal(data => {
    const actor = requireStaff(data, 'frequencia');
    const offline = offlineMoment(offlineInput);
    const group = findGroup(data, groupId);
    requireGroupScope(data, group.id);
    const lesson = group.lessons.find(item => item.id === lessonId);
    const enrollment = data.enrollments.find(item => item.qr === identifier.trim().toUpperCase() || item.id === identifier);
    if (!lesson || lesson.status === 'AGENDADA' || !enrollment || enrollment.groupId !== groupId || enrollment.status !== 'ATIVA') {
      throw new LocalError('O código não identifica uma matrícula ativa desta turma ou a aula ainda não abriu.');
    }
    const before = enrollment.attendance[lessonId]?.state;
    if (before === state) return false;
    const current = enrollment.attendance[lessonId];
    if (offline && current && current.at > offline.at) throw new LocalError(`${enrollment.participant.name}: a frequência desta aula foi alterada depois do registro offline (${attendanceLabel(current.state)}). Confira e registre de novo, se for o caso.`, 409, 'CONFLITO_OFFLINE');
    if ((before || lesson.status === 'ENCERRADA' || enrollment.id === identifier || state !== 'PRESENTE') && !reason.trim()) {
      throw new LocalError('Informe um motivo para o registro manual ou a correção.');
    }
    const note = [reason.trim() || (enrollment.id === identifier ? '' : 'Leitura do QR'), offline ? `registro offline ${offline.id}` : ''].filter(Boolean).join(' · ');
    enrollment.attendance[lessonId] = { state, at: offline?.at ?? nowIso(), actor, reason: note };
    audit(data, actor, 'Frequência registrada', `${enrollment.id}/${lessonId}`, { before, after: state, reason: note });
    if (lesson.status === 'ENCERRADA') { updateAbsenceNotice(data, group, enrollment); checkAbsences(data, group, enrollment); }
    reconcileQuotas(data);
    return true;
  });
}
export const registerAttendance = command('aulas/presenca', registerAttendanceImpl);

// A assinatura eletrônica do termo (aceite + assinatura manuscrita) fica em termSigning.ts.

export const publishTerm = command('termos/publicar', (value: string) => updateLocal(data => {
  const actor = requireStaff(data, 'termos');
  if (value.trim().length < 20) throw new LocalError('Informe o texto completo do termo.');
  const version = (data.terms.at(-1)?.version ?? 0) + 1;
  data.terms.push({ version, text: value.trim(), at: nowIso() });
  audit(data, actor, 'Termo publicado', String(version));
}));

export const openRequest = (request: QuotaRequest) => ['NOVA', 'EM_ANALISE', 'LINK_ENVIADO'].includes(request.status);
// Desde 20/12/2026 a solicitação do aluno não expira: fica pendente, com os ingressos reservados, até a equipe responder
// (confirmar o pagamento ou devolver). Vale também para as antigas com `expiresAt` vencido. EXPIRADA fica só no histórico.
export const requestExpiry = (_request: QuotaRequest) => false;

// Na consulta, mostra o saldo disponível mesmo antes da próxima gravação. Não altera o estado original.
export function withExpiredQuotaRequests(data: LocalData): LocalData {
  const expired = new Set(data.quotaRequests.filter(requestExpiry));
  if (!expired.size) return data;
  const released = new Map<string, string>();
  for (const request of expired) for (const code of request.codes) released.set(code, request.enrollmentId);
  for (const request of data.quotaRequests) {
    if (openRequest(request) && !expired.has(request)) for (const code of request.codes) released.delete(code);
  }
  return { ...data,
    quotaRequests: data.quotaRequests.map(request => expired.has(request) ? { ...request, status: 'EXPIRADA' } : request),
    tickets: data.tickets.map(ticket => ticket.finance === 'RESERVADO' && ticket.enrollmentId && released.get(ticket.code) === ticket.enrollmentId ? { ...ticket, finance: 'ABERTO' } : ticket)
  };
}

export function expireQuotaRequests(data: LocalData) {
  const current = withExpiredQuotaRequests(data);
  data.quotaRequests = current.quotaRequests;
  data.tickets = current.tickets;
}

function quotaSelection(data: LocalData, enrollmentId: string, codes: string[], state: 'ABERTO' | 'RESERVADO' = 'ABERTO') {
  const enrollment = data.enrollments.find(item => item.id === enrollmentId && item.status === 'ATIVA');
  if (!enrollment) throw new LocalError('Inscrição não encontrada ou cancelada.', 404);
  if (!enrollment.quotaIssued) throw new LocalError('Os ingressos ainda não foram entregues.', 409);
  if (!Array.isArray(codes) || !codes.length || codes.some(code => !text(code))) throw new LocalError('Selecione os ingressos para a baixa.');
  const wanted = new Set(codes);
  const tickets = data.tickets.filter(ticket => ticket.enrollmentId === enrollmentId && wanted.has(ticket.code));
  if (tickets.length !== wanted.size || tickets.some(ticket => ticket.finance !== state || ticket.access !== 'DISPONIVEL' || ticket.kind === 'CORTESIA')) {
    throw new LocalError(state === 'RESERVADO' ? 'A reserva dos ingressos não está mais disponível.' : 'Selecione apenas ingressos em aberto desta inscrição. Atualize a lista se houve outra solicitação.', 409);
  }
  return tickets;
}

export const requestQuota = command('cotas/solicitar-baixa', (id: string, codes: string[]) => updateLocal(data => {
  const enrollment = ownEnrollment(data, id);
  if (!studentTicketsEnabled(findGroup(data, enrollment.groupId))) throw new LocalError('Os ingressos não estão habilitados para esta turma.', 403);
  if (enrollment.status !== 'ATIVA' || !enrollment.quotaIssued) throw new LocalError('Os ingressos ainda não estão disponíveis.');
  if (restrictionsOf(data, enrollment).suspended) throw new LocalError('Sua inscrição está bloqueada. Procure o professor ou a coordenação na próxima aula.', 409, 'ALUNO_BLOQUEADO');
  expireQuotaRequests(data);
  const tickets = quotaSelection(data, id, codes);
  const request: QuotaRequest = {
    id: uid(), enrollmentId: id, codes: tickets.map(ticket => ticket.code), total: moneyTotal(tickets.reduce((sum, ticket) => sum + ticket.price, 0)),
    createdAt: nowIso(), expiresAt: new Date(Date.now() + 86_400_000).toISOString(), status: 'NOVA'
  };
  for (const ticket of tickets) ticket.finance = 'RESERVADO';
  data.quotaRequests.push(request);
  // A solicitação vira ocorrência e só fecha com a resposta da equipe.
  data.incidents.unshift({ id: uid(), enrollmentId: id, kind: 'SOLICITACAO_BAIXA', quotaRequestId: request.id, quantity: tickets.length, createdAt: request.createdAt,
    reason: `Solicitação de baixa de ${tickets.length} ingresso(s), total ${request.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}.` });
  audit(data, 'aluno', 'Baixa solicitada', request.id, { after: `${request.status} · ${tickets.length} ingresso(s) · ${request.total} · conta ${enrollment.accountId ?? '—'} · inscrição ${id}` });
}));

export const updateQuotaRequest = command('cotas/atualizar-solicitacao', (id: string, status: 'EM_ANALISE' | 'LINK_ENVIADO' | 'PAGA' | 'REJEITADA', evidence: string = '') => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  expireQuotaRequests(data);
  const request = data.quotaRequests.find(item => item.id === id);
  if (!request) throw new LocalError('Solicitação não encontrada.', 404);
  if (!['EM_ANALISE', 'LINK_ENVIADO', 'PAGA', 'REJEITADA'].includes(status)) throw new LocalError('Operação de baixa inválida.');
  if (request.status === status) return;
  const before = request.status;
  if (before === 'EXPIRADA') throw new LocalError('A solicitação expirou. Atualize a lista antes de dar baixa.', 409);
  const allowed = before === 'NOVA' ? ['EM_ANALISE', 'LINK_ENVIADO', 'REJEITADA']
    : before === 'EM_ANALISE' ? ['LINK_ENVIADO', 'REJEITADA'] : before === 'LINK_ENVIADO' ? ['PAGA', 'REJEITADA'] : [];
  if (!allowed.includes(status)) throw new LocalError('A solicitação já mudou de estado.', 409);
  const tickets = quotaSelection(data, request.enrollmentId, request.codes, 'RESERVADO');
  if (status === 'PAGA' && !text(evidence)) throw new LocalError('Registre a referência do comprovante de pagamento.');
  if (status === 'PAGA' && moneyTotal(tickets.reduce((sum, item) => sum + item.price, 0)) !== request.total) throw new LocalError('O valor dos ingressos não corresponde ao da solicitação.', 409);
  request.status = status;
  request.operator = actor;
  if (status === 'LINK_ENVIADO') enqueue(data, { key: `link:${id}`, enrollmentId: request.enrollmentId,
    title: 'Solicitação aprovada', text: 'A equipe aprovou a solicitação e aguarda a confirmação do pagamento.' });
  if (status === 'REJEITADA') for (const ticket of tickets) ticket.finance = 'ABERTO';
  if (status === 'PAGA') {
    request.paidAt = nowIso();
    request.evidence = text(evidence);
    for (const ticket of tickets) { ticket.finance = 'PAGO'; ticket.paidAt = request.paidAt; }
    enqueue(data, { key: `cota-paga:${id}`, enrollmentId: request.enrollmentId, ...renderMessage(data, 'baixa-confirmada', { quantidade: tickets.length }) });
  }
  if (status === 'PAGA' || status === 'REJEITADA') closeRequestIncident(data, request, status === 'PAGA' ? 'ENCAMINHADA' : 'ARQUIVADA',
    status === 'PAGA' ? `Baixa confirmada de ${tickets.length} ingresso(s).` : `Solicitação devolvida; os ingressos voltaram para em aberto.${text(evidence) ? ` ${text(evidence)}` : ''}`);
  audit(data, actor, 'Solicitação de baixa atualizada', id, { before, after: status, reason: text(evidence) });
  detectBenefits(data);
}));

// Fecha a ocorrência ligada à solicitação de baixa com a resposta da equipe.
function closeRequestIncident(data: LocalData, request: QuotaRequest, decision: 'ARQUIVADA' | 'ENCAMINHADA', resolution: string) {
  const at = nowIso(), by = data.staff?.name || data.staff?.role || 'equipe';
  for (const issue of data.incidents.filter(item => item.kind === 'SOLICITACAO_BAIXA' && item.quotaRequestId === request.id && !item.decision)) {
    Object.assign(issue, { decision, resolution, answeredAt: at, answeredBy: by });
  }
}

export const settleQuotaManually = command('cotas/baixa-manual', (id: string, codes: string[], evidence: string) => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  if (!text(evidence)) throw new LocalError('Informe a forma de pagamento e a referência do comprovante.');
  expireQuotaRequests(data);
  const tickets = quotaSelection(data, id, codes);
  const paidAt = nowIso();
  for (const ticket of tickets) {
    ticket.finance = 'PAGO';
    ticket.paidAt = paidAt;
    audit(data, actor, 'Baixa manual', ticket.code, { before: 'ABERTO', after: 'PAGO', reason: text(evidence) });
  }
  detectBenefits(data);
  return tickets.length;
}));

export const checkIn = command('ingressos/check-in', (eventId: number, code: string) => updateLocal(data => {
  const actor = requireStaff(data, 'evento');
  const typed = code.trim().toUpperCase().replace(/^N[ºO°]?\s*/, '');
  // Só número: vale para o ingresso em papel (sem QR). Ingresso da plataforma entra só pelo código do QR.
  const byNumber = /^\d{1,5}$/.test(typed) ? data.tickets.find(item => item.eventId === eventId && item.number === Number(typed)) : undefined;
  if (byNumber && byNumber.origin !== 'PAPEL') throw new LocalError('Este número é de um ingresso emitido pela plataforma: leia o QR code do ingresso.');
  const ticket = byNumber ?? data.tickets.find(item => item.code === code.trim().toUpperCase() && item.eventId === eventId);
  if (!ticket || ticket.finance !== 'PAGO' || ticket.access === 'INVALIDO') throw new LocalError('Ingresso inválido ou sem pagamento para este evento.');
  if (ticket.access === 'UTILIZADO') throw new LocalError('Este ingresso já foi utilizado.', 409);
  ticket.access = 'UTILIZADO';
  ticket.usedAt = nowIso();
  audit(data, actor, 'Entrada registrada', ticket.code, { before: 'DISPONIVEL', after: 'UTILIZADO' });
  return ticket.holder;
}));

export const saveGraduation = command('formatura/dados', (id: string, values: Graduation) => updateLocal(data => {
  const enrollment = ownEnrollment(data, id);
  if (enrollment.certificate || !mayGraduate(findGroup(data, enrollment.groupId), enrollment)) throw new LocalError('Os dados da formatura não estão abertos para edição.');
  if (text(values.certificateName).split(/\s+/).length < 2) throw new LocalError('Informe o nome completo para o certificado.');
  enrollment.graduation = { certificateName: text(values.certificateName), partner: text(values.partner), sponsorOne: text(values.sponsorOne), sponsorTwo: text(values.sponsorTwo) };
}));

export const issueCertificate = command('formatura/emitir', (id: string) => updateLocal(data => {
  const actor = requireStaff(data, 'formatura');
  const enrollment = data.enrollments.find(item => item.id === id);
  if (!enrollment) throw new LocalError('Matrícula não encontrada.', 404);
  if (enrollment.certificate) return;
  const group = findGroup(data, enrollment.groupId);
  if (!enrollment.graduation || !mayGraduate(group, enrollment) || attendanceCount(enrollment, 'PRESENTE') < group.rules.minimumCertificateAttendances) {
    throw new LocalError('A matrícula ainda não cumpre os critérios configurados para a emissão.');
  }
  enrollment.certificate = { ...enrollment.graduation, code: codeFor('CERT'), issuedAt: nowIso(), operator: actor, course: group.title, ceremony: group.rules.ceremony };
  audit(data, actor, 'Certificado emitido', id, { after: enrollment.certificate.code });
}));

export const issueClaim = command('inscricoes/convite-vinculo', (id: string) => updateLocal(data => {
  const actor = requireStaff(data, 'alunos');
  const enrollment = data.enrollments.find(item => item.id === id && !item.accountId && item.status === 'ATIVA');
  if (!enrollment) throw new LocalError('Esta matrícula já está vinculada ou indisponível.');
  enrollment.claim = { code: codeFor('VINC'), until: new Date(Date.now() + 86_400_000).toISOString() };
  audit(data, actor, 'Convite de vínculo gerado', id);
  return enrollment.claim.code;
}));

export const claimEnrollment = command('inscricoes/vincular', (token: string) => updateLocal(data => {
  const account = requireAccount(data);
  const enrollment = data.enrollments.find(item => item.claim?.code === token.trim().toUpperCase());
  if (!enrollment?.claim || Date.parse(enrollment.claim.until) <= Date.now() || enrollment.accountId || enrollment.status !== 'ATIVA' || enrollment.participant.cpf !== account.profile.cpf) {
    throw new LocalError('Convite inválido, expirado ou incompatível com seu CPF.');
  }
  enrollment.accountId = account.id;
  delete enrollment.claim;
  audit(data, 'aluno', 'Matrícula vinculada', enrollment.id);
  return enrollment.id;
}));

export const processNotices = command('avisos/processar', () => updateLocal(data => {
  const actor = requireStaff(data, 'automacoes');
  const pending = data.notices.filter(item => item.status === 'AGENDADA' && Date.parse(item.at) <= Date.now());
  for (const item of pending) item.status = noticeStillDue(data, item) ? 'REGISTRADA' : 'CANCELADA';
  if (pending.length) audit(data, actor, 'Fila local processada', String(pending.length));
  return pending.length;
}));

export const fileIncident = command('ocorrencias/abrir', (id: string, reason: string) => updateLocal(data => {
  const actor = requireStaff(data, 'termos');
  if (!data.enrollments.some(item => item.id === id) || !reason.trim()) throw new LocalError('Informe a matrícula e descreva a ocorrência.');
  const issue = { id: uid(), enrollmentId: id, reason: reason.trim(), createdAt: nowIso() };
  data.incidents.push(issue);
  audit(data, actor, 'Ocorrência aberta', issue.id);
}));

export const resolveIncident = command('ocorrencias/resolver', (id: string, decision: 'ARQUIVADA' | 'ENCAMINHADA', resolution: string) => updateLocal(data => {
  const actor = requireStaff(data, 'termos');
  const issue = data.incidents.find(item => item.id === id && !item.decision);
  if (!issue || !text(resolution)) throw new LocalError('Informe a justificativa da decisão.');
  // Pedidos do aluno fecham com a resposta (Curso › Ingressos): arquivar sem responder deixaria o aluno sem retorno
  // e os ingressos reservados.
  if (issue.kind === 'PEDIDO_INGRESSOS') throw new LocalError('Responda ao pedido de ingressos (entregar ou recusar) em Curso › Ingressos.', 409, 'PEDIDO_ABERTO');
  if (issue.kind === 'SOLICITACAO_BAIXA' && data.quotaRequests.some(item => item.id === issue.quotaRequestId && openRequest(item))) {
    throw new LocalError('Confirme o pagamento ou devolva a solicitação de baixa em Curso › Ingressos.', 409, 'PEDIDO_ABERTO');
  }
  issue.decision = decision;
  issue.resolution = resolution.trim();
  audit(data, actor, 'Ocorrência revisada', issue.id, { after: decision, reason: issue.resolution });
}));
