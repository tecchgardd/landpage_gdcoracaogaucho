import { codeFor, nowIso, requireAccount, text, uid } from './accounts';
import { audit } from './audit';
import { eventAvailability, moneyTotal } from './catalog';
import { LocalError } from './mode';
import { updateLocal } from './storage';
import { staffRoles, type AccessProfile, type Capability, type Enrollment, type Graduation, type Group, type LocalData, type Notice, type QuotaRequest, type Role, type Ticket } from './types';

export const roles: Record<Role, { label: string; grants: Capability[] }> = {
  admin: { label: 'Administração', grants: ['catalogo', 'frequencia', 'financeiro', 'evento', 'alunos', 'formatura', 'termos', 'automacoes', 'auditoria', 'configuracoes'] },
  professor: { label: 'Professor', grants: ['frequencia'] },
  financeiro: { label: 'Financeiro', grants: ['financeiro'] },
  evento: { label: 'Portaria', grants: ['evento'] },
  suporte: { label: 'Suporte', grants: ['alunos'] }
};
const roleDescriptions: Record<Role, string> = {
  admin: 'Acesso total ao painel, inclusive configurações.', professor: 'Chamada das aulas e check-in.', financeiro: 'Pedidos, pagamentos, cotas e caixa.',
  evento: 'Portaria dos bailes e validação de ingressos.', suporte: 'Atendimento a alunos e inscrições.'
};

// Perfis padrão (podem ter as permissões ajustadas em Configurações) + perfis criados pela equipe.
export function accessProfiles(data: LocalData): AccessProfile[] {
  const saved = data.accessProfiles ?? [];
  const builtIn = staffRoles.map(role => {
    const override = saved.find(item => item.id === role);
    const grants = override?.grants ?? roles[role].grants;
    return { id: role, label: override?.label ?? roles[role].label, description: override?.description ?? roleDescriptions[role], base: role, builtIn: true, grants: role === 'admin' ? Array.from(new Set([...grants, 'configuracoes' as Capability])) : grants };
  });
  return [...builtIn, ...saved.filter(item => !staffRoles.includes(item.id as Role))];
}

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
      at: new Date(time).toISOString(), title: kind === 'D-1' ? 'Sua primeira aula é amanhã' : 'Sua primeira aula é hoje',
      text: `${group.title}, em ${group.place} — ${new Date(first.date).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}.` });
  }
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
const lessonClosed = (group: Group, position: number) => group.lessons[position - 1]?.status === 'ENCERRADA';
export const maySign = (group: Group, enrollment: Enrollment) => enrollment.status === 'ATIVA' && lessonClosed(group, 1);
export const mayGraduate = (group: Group, enrollment: Enrollment) => enrollment.status === 'ATIVA' && lessonClosed(group, group.rules.graduationLesson);
export const currentAcceptance = (data: LocalData, enrollment: Enrollment) => enrollment.terms.find(item => item.version === data.terms.at(-1)?.version);
export const quotaReady = (data: LocalData, group: Group, enrollment: Enrollment) =>
  enrollment.status === 'ATIVA' && lessonClosed(group, group.rules.quotaLesson) &&
  (!group.rules.requireTerm || Boolean(currentAcceptance(data, enrollment))) &&
  attendanceCount(enrollment, 'PRESENTE') >= group.rules.minimumAttendances;

export function reconcileQuotas(data: LocalData) {
  for (const enrollment of data.enrollments) {
    if (enrollment.quotaIssued) continue;
    const group = findGroup(data, enrollment.groupId);
    const event = data.events.find(item => item.id === group.rules.eventId && item.status === 'PUBLICADO');
    if (!event || !group.rules.quotaSize || !quotaReady(data, group, enrollment) || eventAvailability(data, event) < group.rules.quotaSize) continue;
    enrollment.quotaIssued = true;
    for (let index = 0; index < group.rules.quotaSize; index += 1) {
      data.tickets.push({ code: codeFor('COTA'), eventId: event.id, enrollmentId: enrollment.id,
        price: event.price, finance: 'ABERTO', access: 'DISPONIVEL' });
    }
    audit(data, 'sistema', 'Cota atribuída', enrollment.id, { after: String(group.rules.quotaSize) });
    enqueue(data, { key: `cota:${enrollment.id}`, enrollmentId: enrollment.id, title: 'Sua cota está disponível', text: 'Consulte os ingressos atribuídos na central da sua matrícula.' });
  }
}

function updateAbsenceNotice(data: LocalData, group: Group, enrollment: Enrollment) {
  if (group.rules.absenceAlert > 0 && attendanceCount(enrollment, 'FALTA') >= group.rules.absenceAlert) {
    enqueue(data, { key: `faltas:${enrollment.id}:${group.rules.absenceAlert}`, enrollmentId: enrollment.id,
      title: 'Vamos acompanhar sua frequência?', text: `Você atingiu ${group.rules.absenceAlert} faltas em ${group.title}. Confira suas aulas na central.` });
  }
}

export function changeLesson(groupId: number, lessonId: string, transition: 'abrir' | 'encerrar') {
  return updateLocal(data => {
    const actor = requireStaff(data, 'frequencia');
    const group = findGroup(data, groupId);
    const index = group.lessons.findIndex(item => item.id === lessonId);
    const lesson = group.lessons[index];
    if (!lesson) throw new LocalError('Aula não encontrada.', 404);
    const before = lesson.status;
    if (transition === 'abrir') {
      if (before !== 'AGENDADA' || group.lessons.slice(0, index).some(item => item.status !== 'ENCERRADA') || group.status !== 'PUBLICADO') {
        throw new LocalError('Encerre as aulas anteriores para abrir esta aula.');
      }
      lesson.status = 'ABERTA';
      lesson.openedAt = nowIso();
    } else {
      if (before !== 'ABERTA') throw new LocalError('Abra a aula antes de encerrá-la.');
      lesson.status = 'ENCERRADA';
      lesson.closedAt = nowIso();
      for (const enrollment of data.enrollments.filter(item => item.groupId === groupId && item.status === 'ATIVA' && item.joinedAt <= (lesson.openedAt ?? lesson.closedAt!))) {
        enrollment.attendance[lesson.id] ??= { state: 'FALTA', at: lesson.closedAt, actor, reason: 'Encerramento da aula' };
        updateAbsenceNotice(data, group, enrollment);
        if (index === 0) {
          const present = enrollment.attendance[lesson.id].state === 'PRESENTE';
          enqueue(data, { key: `primeira-aula:${enrollment.id}`, enrollmentId: enrollment.id, title: present ? 'Obrigado pela presença!' : 'A primeira aula terminou',
            text: 'O termo de compromisso já pode ser consultado e aceito na sua matrícula.' });
        }
      }
      reconcileQuotas(data);
    }
    audit(data, actor, transition === 'abrir' ? 'Aula aberta' : 'Aula encerrada', lesson.id, { before, after: lesson.status });
  });
}

export function registerAttendance(groupId: number, lessonId: string, identifier: string, state: 'PRESENTE' | 'FALTA' | 'JUSTIFICADA', reason = '') {
  return updateLocal(data => {
    const actor = requireStaff(data, 'frequencia');
    const group = findGroup(data, groupId);
    const lesson = group.lessons.find(item => item.id === lessonId);
    const enrollment = data.enrollments.find(item => item.qr === identifier.trim().toUpperCase() || item.id === identifier);
    if (!lesson || lesson.status === 'AGENDADA' || !enrollment || enrollment.groupId !== groupId || enrollment.status !== 'ATIVA') {
      throw new LocalError('O código não identifica uma matrícula ativa desta turma ou a aula ainda não abriu.');
    }
    const before = enrollment.attendance[lessonId]?.state;
    if (before === state) return false;
    if ((before || lesson.status === 'ENCERRADA' || enrollment.id === identifier || state !== 'PRESENTE') && !reason.trim()) {
      throw new LocalError('Informe um motivo para o registro manual ou a correção.');
    }
    enrollment.attendance[lessonId] = { state, at: nowIso(), actor, reason: reason.trim() || 'Leitura do QR' };
    audit(data, actor, 'Frequência registrada', `${enrollment.id}/${lessonId}`, { before, after: state, reason: reason.trim() });
    if (lesson.status === 'ENCERRADA') updateAbsenceNotice(data, group, enrollment);
    reconcileQuotas(data);
    return true;
  });
}

export const signTerm = (id: string, version: number) => updateLocal(data => {
  const enrollment = ownEnrollment(data, id);
  if (!maySign(findGroup(data, enrollment.groupId), enrollment)) throw new LocalError('O termo será liberado após o encerramento da primeira aula.');
  const term = data.terms.at(-1);
  if (!term || term.version !== version) throw new LocalError('A versão do termo mudou. Leia a versão vigente.');
  if (!currentAcceptance(data, enrollment)) {
    enrollment.terms.push({ ...term, signer: enrollment.participant.name, signedAt: nowIso() });
    audit(data, 'aluno', 'Termo aceito', id, { after: String(version) });
  }
  reconcileQuotas(data);
});

export const publishTerm = (value: string) => updateLocal(data => {
  const actor = requireStaff(data, 'termos');
  if (value.trim().length < 20) throw new LocalError('Informe o texto completo do termo.');
  const version = (data.terms.at(-1)?.version ?? 0) + 1;
  data.terms.push({ version, text: value.trim(), at: nowIso() });
  audit(data, actor, 'Termo publicado', String(version));
});

export const requestExpiry = (request: QuotaRequest) => !['PAGA', 'REJEITADA', 'EXPIRADA'].includes(request.status) && Date.parse(request.expiresAt) <= Date.now();
function expireQuotaRequests(data: LocalData) {
  for (const request of data.quotaRequests.filter(requestExpiry)) {
    request.status = 'EXPIRADA';
    for (const ticket of data.tickets.filter(item => request.codes.includes(item.code) && item.finance === 'RESERVADO')) ticket.finance = 'ABERTO';
  }
}

function quotaSelection(data: LocalData, enrollmentId: string, codes: string[]) {
  const unique = [...new Set(codes)];
  const tickets = unique.map(code => data.tickets.find(item => item.enrollmentId === enrollmentId && item.code === code));
  if (!tickets.length || tickets.some(ticket => ticket?.finance !== 'ABERTO')) throw new LocalError('Selecione apenas ingressos em aberto. Atualize a lista se houve outra solicitação.');
  return tickets as Ticket[];
}

export const requestQuota = (id: string, codes: string[]) => updateLocal(data => {
  const enrollment = ownEnrollment(data, id);
  if (enrollment.status !== 'ATIVA' || !enrollment.quotaIssued) throw new LocalError('A cota ainda não está disponível.');
  expireQuotaRequests(data);
  const tickets = quotaSelection(data, id, codes);
  const request: QuotaRequest = {
    id: uid(), enrollmentId: id, codes: tickets.map(ticket => ticket.code), total: moneyTotal(tickets.reduce((sum, ticket) => sum + ticket.price, 0)),
    createdAt: nowIso(), expiresAt: new Date(Date.now() + 86_400_000).toISOString(), status: 'NOVA'
  };
  for (const ticket of tickets) ticket.finance = 'RESERVADO';
  data.quotaRequests.push(request);
  audit(data, 'aluno', 'Baixa solicitada', request.id, { after: request.status });
});

export const updateQuotaRequest = (id: string, status: 'EM_ANALISE' | 'LINK_ENVIADO' | 'PAGA' | 'REJEITADA', evidence = '') => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  expireQuotaRequests(data);
  const request = data.quotaRequests.find(item => item.id === id);
  if (!request) throw new LocalError('Solicitação não encontrada.', 404);
  if (request.status === status) return;
  const before = request.status;
  const allowed = before === 'NOVA' ? ['EM_ANALISE', 'LINK_ENVIADO', 'REJEITADA']
    : before === 'EM_ANALISE' ? ['LINK_ENVIADO', 'REJEITADA'] : before === 'LINK_ENVIADO' ? ['PAGA', 'REJEITADA'] : [];
  if (!allowed.includes(status)) throw new LocalError('A solicitação já mudou de estado.');
  const tickets = data.tickets.filter(item => item.enrollmentId === request.enrollmentId && request.codes.includes(item.code));
  if (tickets.length !== request.codes.length || tickets.some(ticket => ticket.finance !== 'RESERVADO')) throw new LocalError('A reserva dos ingressos não está mais disponível.');
  if (status === 'PAGA' && !evidence.trim()) throw new LocalError('Registre a referência da confirmação simulada.');
  request.status = status;
  request.operator = actor;
  if (status === 'LINK_ENVIADO') enqueue(data, { key: `link:${id}`, enrollmentId: request.enrollmentId,
    title: 'Solicitação aprovada', text: 'A cobrança está aguardando confirmação no ambiente de demonstração.' });
  if (status === 'REJEITADA') for (const ticket of tickets) ticket.finance = 'ABERTO';
  if (status === 'PAGA') {
    request.paidAt = nowIso();
    request.evidence = evidence.trim();
    for (const ticket of tickets) ticket.finance = 'PAGO';
    enqueue(data, { key: `cota-paga:${id}`, enrollmentId: request.enrollmentId, title: 'Baixa confirmada', text: `${tickets.length} ingresso(s) da sua cota foram liquidados.` });
  }
  audit(data, actor, 'Solicitação de baixa atualizada', id, { before, after: status, reason: evidence.trim() });
});

export const settleQuotaManually = (id: string, codes: string[], evidence: string) => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  if (!evidence.trim()) throw new LocalError('Informe a forma de pagamento e a referência do comprovante.');
  expireQuotaRequests(data);
  const tickets = quotaSelection(data, id, codes);
  for (const ticket of tickets) {
    ticket.finance = 'PAGO';
    audit(data, actor, 'Baixa manual', ticket.code, { before: 'ABERTO', after: 'PAGO', reason: evidence.trim() });
  }
});

export const checkIn = (eventId: number, code: string) => updateLocal(data => {
  const actor = requireStaff(data, 'evento');
  const ticket = data.tickets.find(item => item.code === code.trim().toUpperCase() && item.eventId === eventId);
  if (!ticket || ticket.finance !== 'PAGO' || ticket.access === 'INVALIDO') throw new LocalError('Ingresso inválido ou sem pagamento para este evento.');
  if (ticket.access === 'UTILIZADO') throw new LocalError('Este ingresso já foi utilizado.', 409);
  ticket.access = 'UTILIZADO';
  ticket.usedAt = nowIso();
  audit(data, actor, 'Entrada registrada', ticket.code, { before: 'DISPONIVEL', after: 'UTILIZADO' });
  return ticket.holder;
});

export const saveGraduation = (id: string, values: Graduation) => updateLocal(data => {
  const enrollment = ownEnrollment(data, id);
  if (enrollment.certificate || !mayGraduate(findGroup(data, enrollment.groupId), enrollment)) throw new LocalError('Os dados da formatura não estão abertos para edição.');
  if (text(values.certificateName).split(/\s+/).length < 2) throw new LocalError('Informe o nome completo para o certificado.');
  enrollment.graduation = { certificateName: text(values.certificateName), partner: text(values.partner), sponsorOne: text(values.sponsorOne), sponsorTwo: text(values.sponsorTwo) };
});

export const issueCertificate = (id: string) => updateLocal(data => {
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
});

export const issueClaim = (id: string) => updateLocal(data => {
  const actor = requireStaff(data, 'alunos');
  const enrollment = data.enrollments.find(item => item.id === id && !item.accountId && item.status === 'ATIVA');
  if (!enrollment) throw new LocalError('Esta matrícula já está vinculada ou indisponível.');
  enrollment.claim = { code: codeFor('VINC'), until: new Date(Date.now() + 86_400_000).toISOString() };
  audit(data, actor, 'Convite de vínculo gerado', id);
  return enrollment.claim.code;
});

export const claimEnrollment = (token: string) => updateLocal(data => {
  const account = requireAccount(data);
  const enrollment = data.enrollments.find(item => item.claim?.code === token.trim().toUpperCase());
  if (!enrollment?.claim || Date.parse(enrollment.claim.until) <= Date.now() || enrollment.accountId || enrollment.status !== 'ATIVA' || enrollment.participant.cpf !== account.profile.cpf) {
    throw new LocalError('Convite inválido, expirado ou incompatível com seu CPF.');
  }
  enrollment.accountId = account.id;
  delete enrollment.claim;
  audit(data, 'aluno', 'Matrícula vinculada', enrollment.id);
  return enrollment.id;
});

export const processNotices = () => updateLocal(data => {
  const actor = requireStaff(data, 'automacoes');
  const pending = data.notices.filter(item => item.status === 'AGENDADA' && Date.parse(item.at) <= Date.now());
  for (const item of pending) item.status = 'REGISTRADA';
  if (pending.length) audit(data, actor, 'Fila local processada', String(pending.length));
  return pending.length;
});

export const fileIncident = (id: string, reason: string) => updateLocal(data => {
  const actor = requireStaff(data, 'termos');
  if (!data.enrollments.some(item => item.id === id) || !reason.trim()) throw new LocalError('Informe a matrícula e descreva a ocorrência.');
  const issue = { id: uid(), enrollmentId: id, reason: reason.trim(), createdAt: nowIso() };
  data.incidents.push(issue);
  audit(data, actor, 'Ocorrência aberta', issue.id);
});

export const resolveIncident = (id: string, decision: 'ARQUIVADA' | 'ENCAMINHADA', resolution: string) => updateLocal(data => {
  const actor = requireStaff(data, 'termos');
  const issue = data.incidents.find(item => item.id === id && !item.decision);
  if (!issue || !resolution.trim()) throw new LocalError('Informe a justificativa da decisão.');
  issue.decision = decision;
  issue.resolution = resolution.trim();
  audit(data, actor, 'Ocorrência revisada', issue.id, { after: decision, reason: issue.resolution });
});
