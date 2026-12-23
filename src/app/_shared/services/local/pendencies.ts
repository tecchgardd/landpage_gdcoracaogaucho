import { audit } from './audit';
import { command } from './command';
import { LocalError } from './mode';
import { onCommit, updateLocal } from './storage';
import { grantsOf, reconcileQuotas, requireStaff } from './workflow';
import type { Account } from './types';
import { queueEnrollmentBlocked, queueEnrollmentReactivated } from './welcome';
import { activeException, deliveryPending, firstBlockLesson, receiptBlockLesson, termGate, ticketsReceived } from './courseRules';
import type { Enrollment, Group, LocalData, Pendency, PendencyLevel, PendencyStatus, PendencyType } from './types';

// Central de situação do aluno: pendências independentes por inscrição. A situação consolidada sai de todas as
// pendências abertas juntas, nunca de um campo só. As automáticas (termo, pagamento, ingressos, cadastro) seguem a
// regra viva e ficam registradas com histórico a cada gravação (syncPendencies); faltas seguidas abrem suspensão ao
// encerrar a aula e só saem pela reativação; as manuais são abertas e resolvidas pela equipe.

export const pendencyLabels: Record<PendencyType, string> = {
  TERMO_NAO_ASSINADO: 'Termo não assinado', PAGAMENTO_INSCRICAO_PENDENTE: 'Pagamento da inscrição pendente', PAGAMENTO_EM_ATRASO: 'Pagamento em atraso',
  FALTAS_CONSECUTIVAS: 'Faltas consecutivas (regra antiga)', INGRESSOS_PENDENTES: 'Ingressos pendentes de acerto', INGRESSOS_NAO_RECEBIDOS: 'Ingressos não recebidos', DOCUMENTACAO_PENDENTE: 'Documentação pendente',
  CADASTRO_INCOMPLETO: 'Cadastro incompleto', BLOQUEIO_ADMINISTRATIVO: 'Bloqueio administrativo', OUTROS: 'Outros'
};
export const levelLabels: Record<PendencyLevel, string> = { INFORMATIVA: 'Informativa', RESTRITIVA: 'Restrição operacional', SUSPENSAO: 'Bloqueio' };
export const pendencyStatusLabels: Record<PendencyStatus, string> = { ABERTA: 'Aberta', EM_REGULARIZACAO: 'Em regularização', RESOLVIDA: 'Resolvida', CANCELADA: 'Cancelada' };
export const studentStatuses = ['ATIVO', 'PENDENTE', 'BLOQUEADO', 'EM_REGULARIZACAO', 'CONCLUIDO', 'DESISTENTE', 'CANCELADO'] as const;
export type StudentStatus = typeof studentStatuses[number];
export const studentStatusLabels: Record<StudentStatus, string> = { ATIVO: 'Ativo', PENDENTE: 'Pendente', BLOQUEADO: 'Bloqueado', EM_REGULARIZACAO: 'Em regularização', CONCLUIDO: 'Concluído', DESISTENTE: 'Desistente', CANCELADO: 'Cancelado' };

// Pendências que só saem pela regra (assinatura, pagamento, baixa, cadastro): a equipe não as resolve à mão.
export const derivedTypes: PendencyType[] = ['TERMO_NAO_ASSINADO', 'PAGAMENTO_INSCRICAO_PENDENTE', 'PAGAMENTO_EM_ATRASO', 'INGRESSOS_PENDENTES', 'INGRESSOS_NAO_RECEBIDOS', 'CADASTRO_INCOMPLETO'];
// Bloqueios que restringem só o próprio assunto: não fecham a Área do Aluno, as compras nem a assinatura do termo.
const scopedBlocks: PendencyType[] = ['INGRESSOS_NAO_RECEBIDOS'];
export const manualTypes: PendencyType[] = ['DOCUMENTACAO_PENDENTE', 'BLOQUEIO_ADMINISTRATIVO', 'OUTROS'];
const financialTypes: PendencyType[] = ['PAGAMENTO_INSCRICAO_PENDENTE', 'PAGAMENTO_EM_ATRASO'];
const open = (item: Pendency) => item.status === 'ABERTA' || item.status === 'EM_REGULARIZACAO';
const now = () => new Date().toISOString();
const clean = (value: unknown, max = 600) => typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '';
const who = (data: LocalData) => data.staff?.name || data.staff?.role || 'sistema';
const day = (value?: string) => value && Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }) : '';
export const absenceLimit = (group?: Group) => group?.rules.consecutiveAbsenceLimit ?? 2;

// Regras automáticas avaliadas agora, sem gravar nada.
function liveDerived(data: LocalData, enrollment: Enrollment, openTickets?: number) {
  const group = data.groups.find(item => item.id === enrollment.groupId);
  const found: Array<{ type: PendencyType; level: PendencyLevel; description: string; since: string }> = [];
  if (!group || enrollment.status !== 'ATIVA' || enrollment.certificate) return found;
  const version = data.terms.at(-1)?.version;
  if (group.rules.requireTerm && version !== undefined && !enrollment.terms.some(item => item.version === version)) found.push({ type: 'TERMO_NAO_ASSINADO', level: 'RESTRITIVA', description: `Falta aceitar a versão ${version} do termo de compromisso.`, since: enrollment.joinedAt });
  const order = data.orders.find(item => item.id === enrollment.orderId);
  if (order && order.total > 0 && order.status !== 'PAGO') found.push({ type: 'PAGAMENTO_INSCRICAO_PENDENTE', level: 'RESTRITIVA', description: 'O pagamento da inscrição não está confirmado.', since: order.createdAt });
  const unpaid = openTickets ?? data.tickets.filter(item => item.enrollmentId === enrollment.id && item.finance === 'ABERTO' && item.kind !== 'CORTESIA').length;
  if (unpaid && enrollment.quotaPlan) {
    // Cortesia na venda dos ingressos: sem compromisso, os ingressos sem baixa não viram atraso (só informativo).
    if (Date.parse(enrollment.quotaPlan.dueAt) < Date.now() && !enrollment.courtesy?.tickets) found.push({ type: 'PAGAMENTO_EM_ATRASO', level: 'RESTRITIVA', description: `${unpaid} ingresso(s) sem baixa desde ${day(enrollment.quotaPlan.dueAt)}.`, since: enrollment.quotaPlan.dueAt });
    else found.push({ type: 'INGRESSOS_PENDENTES', level: 'INFORMATIVA', description: `${unpaid} ingresso(s) sem baixa; prazo até ${day(enrollment.quotaPlan.dueAt)}.`, since: enrollment.quotaPlan.at });
  }
  const pending = deliveryPending(data, enrollment);
  if (pending) found.push({ type: 'INGRESSOS_NAO_RECEBIDOS', level: 'SUSPENSAO', description: pending.unsigned ? `Ingressos sem recibo de entrega assinado até a ${pending.number}ª aula. A assinatura do recibo desfaz o bloqueio.` : `Ingressos não recebidos na ${pending.number}ª aula (${pending.present ? 'presente, sem a entrega' : 'ausente'}). A entrega com assinatura desfaz o bloqueio.`, since: pending.since });
  const person = enrollment.participant;
  if (!(person.address?.trim() && person.city?.trim())) found.push({ type: 'CADASTRO_INCOMPLETO', level: 'INFORMATIVA', description: 'Falta o endereço do aluno.', since: enrollment.joinedAt });
  return found;
}

// Pendências em aberto agora: as automáticas vivas (com o registro e o histórico, quando já gravados) e as demais abertas.
// unpaid: ingressos sem baixa por inscrição (unpaidTickets), para não varrer os ingressos a cada aluno.
export function activePendencies(data: LocalData, enrollment: Enrollment, unpaid?: Map<string, number>): Pendency[] {
  const stored = enrollment.pendencies ?? [];
  const live = liveDerived(data, enrollment, unpaid ? unpaid.get(enrollment.id) ?? 0 : undefined).map(item => {
    const saved = stored.find(entry => entry.type === item.type && open(entry));
    const level: PendencyLevel = enrollment.release || (item.type === 'TERMO_NAO_ASSINADO' && activeException(enrollment, 'AREA_ALUNO')) ? 'INFORMATIVA' : saved?.level ?? item.level;
    return saved ? { ...saved, level, description: item.description } : { id: `auto:${item.type}`, type: item.type, description: item.description, level, openedAt: item.since, origin: 'AUTOMATICA' as const, openedBy: 'sistema', status: 'ABERTA' as const, history: [] };
  });
  return [...live, ...stored.filter(item => open(item) && !derivedTypes.includes(item.type))];
}
export function unpaidTickets(data: Pick<LocalData, 'tickets'>) {
  const unpaid = new Map<string, number>();
  for (const ticket of data.tickets ?? []) if (ticket.enrollmentId && ticket.finance === 'ABERTO' && ticket.kind !== 'CORTESIA') unpaid.set(ticket.enrollmentId, (unpaid.get(ticket.enrollmentId) ?? 0) + 1);
  return unpaid;
}

export function studentStatus(data: LocalData, enrollment: Enrollment, list = activePendencies(data, enrollment)): StudentStatus {
  if (enrollment.status === 'CANCELADA') return enrollment.situation === 'DESISTENTE' ? 'DESISTENTE' : 'CANCELADO';
  if (enrollment.situation === 'DESISTENTE') return 'DESISTENTE';
  if (enrollment.situation === 'TRANSFERIDO' || enrollment.situation === 'TRANCADO' || enrollment.situation === 'NAO_FORMADO') return 'CANCELADO';
  const group = data.groups.find(item => item.id === enrollment.groupId);
  if (enrollment.certificate || enrollment.situation === 'FORMADO' || (!enrollment.situation && group?.lessons.length && group.lessons.every(lesson => lesson.status === 'ENCERRADA'))) return 'CONCLUIDO';
  const suspensions = list.filter(item => item.level === 'SUSPENSAO');
  if (suspensions.length) return suspensions.every(item => item.status === 'EM_REGULARIZACAO') ? 'EM_REGULARIZACAO' : 'BLOQUEADO';
  return list.some(item => item.level === 'RESTRITIVA') ? 'PENDENTE' : 'ATIVO';
}

// O que a inscrição pode usar agora, do lado do aluno: QR na Área do Aluno, entrega automática de ingressos e
// documentos. A equipe nunca é barrada por isso (crachá, chamada, entrega manual, inscrição e baixas seguem livres).
export function restrictionsOf(data: LocalData, enrollment: Enrollment, unpaid?: Map<string, number>) {
  const list = activePendencies(data, enrollment, unpaid);
  const blocking = list.filter(item => item.level !== 'INFORMATIVA');
  const status = studentStatus(data, enrollment, list);
  // blocked: qualquer bloqueio (painel); suspended: bloqueio que fecha a Área do Aluno e as compras (não os de escopo próprio).
  return { status, pendencies: list, blocking, reasons: blocking.map(item => pendencyLabels[item.type]), regular: enrollment.status === 'ATIVA' && !blocking.length,
    blocked: list.some(item => item.level === 'SUSPENSAO'), suspended: list.some(item => item.level === 'SUSPENSAO' && !scopedBlocks.includes(item.type)) };
}

// Ações do próprio aluno (comprar, se inscrever, pedir baixa): recusadas enquanto alguma inscrição dele estiver suspensa.
export function requireStudentFree(data: LocalData, account: Account) {
  const cpf = account.profile.cpf?.replace(/\D/g, '');
  const blocked = data.enrollments.find(item => item.status === 'ATIVA' && (item.accountId === account.id || (cpf && item.participant.cpf?.replace(/\D/g, '') === cpf)) && restrictionsOf(data, item).suspended);
  if (blocked) throw new LocalError('Sua inscrição está bloqueada. Procure o professor ou a coordenação para regularizar antes de continuar.', 409, 'ALUNO_BLOQUEADO');
}

// Por que o bloqueio por ingressos não recebidos saiu. Sem entrega nem autorização, é o bloqueio aplicado antes da
// 4ª aula pela regra antiga: regularizado com o motivo na auditoria, sem mexer nas outras pendências da inscrição.
function deliveryResolution(data: LocalData, enrollment: Enrollment) {
  if (enrollment.status !== 'ATIVA') return 'Inscrição encerrada';
  if (ticketsReceived(enrollment)) return 'Ingressos entregues com recibo assinado';
  if (activeException(enrollment, 'ENTREGA_PENDENTE')) return 'Entrega adiada com autorização excepcional';
  if (enrollment.certificate) return 'Curso concluído';
  if (enrollment.quotaCanceled) return 'Entrega desfeita pela equipe';
  const group = data.groups.find(item => item.id === enrollment.groupId);
  if (group && group.lessons[receiptBlockLesson(group) - 1]?.status !== 'ENCERRADA') return `Regularizado: o bloqueio por ingressos não recebidos só vale a partir da ${firstBlockLesson}ª aula`;
  return 'A regra do bloqueio deixou de se aplicar';
}

// Grava as automáticas com histórico: abre quando a regra aparece, resolve quando some (assinatura, pagamento, baixa).
export function syncPendencies(data: LocalData) {
  if (!data.enrollments?.length || !data.groups) return;
  const unpaid = unpaidTickets(data);
  for (const enrollment of data.enrollments) {
    const live = liveDerived(data, enrollment, unpaid.get(enrollment.id) ?? 0);
    const stored = enrollment.pendencies ?? [];
    if (!live.length && !stored.some(item => open(item) && derivedTypes.includes(item.type))) continue;
    const at = now();
    for (const item of live) {
      if (stored.some(entry => entry.type === item.type && open(entry))) continue;
      const pendency: Pendency = { id: crypto.randomUUID(), type: item.type, description: item.description, level: item.level, openedAt: at, origin: 'AUTOMATICA', openedBy: 'sistema', status: 'ABERTA', history: [{ at, by: 'sistema', action: 'Aberta automaticamente', note: item.description }] };
      enrollment.pendencies = [...(enrollment.pendencies ?? []), pendency];
      audit(data, 'sistema', 'Pendência aberta', enrollment.id, { after: pendencyLabels[item.type] });
    }
    for (const entry of enrollment.pendencies ?? []) {
      if (!open(entry) || !derivedTypes.includes(entry.type) || live.some(item => item.type === entry.type)) continue;
      const reason = entry.type === 'TERMO_NAO_ASSINADO' ? 'Termo de compromisso aceito' : entry.type === 'INGRESSOS_NAO_RECEBIDOS' ? deliveryResolution(data, enrollment) : financialTypes.includes(entry.type) ? 'Pagamento confirmado' : entry.type === 'INGRESSOS_PENDENTES' ? 'Ingressos com baixa ou devolvidos' : enrollment.status !== 'ATIVA' ? 'Inscrição encerrada' : 'Cadastro atualizado';
      Object.assign(entry, { status: 'RESOLVIDA', resolvedAt: at, resolvedBy: 'sistema', justification: reason });
      entry.history.push({ at, by: 'sistema', action: 'Resolvida automaticamente', note: reason });
      audit(data, 'sistema', 'Pendência resolvida', enrollment.id, { after: pendencyLabels[entry.type], reason });
    }
  }
}
onCommit(syncPendencies);

// Faltas seguidas em aulas encerradas, contadas depois da última reativação por faltas. Justificada quebra a sequência;
// aulas sem registro (antes do ingresso na turma) não contam.
export function absenceRun(group: Group, enrollment: Enrollment) {
  const since = (enrollment.pendencies ?? []).filter(item => item.type === 'FALTAS_CONSECUTIVAS' && item.resolvedAt).map(item => item.resolvedAt!).sort().at(-1) ?? '';
  const closed = group.lessons.filter(lesson => lesson.status === 'ENCERRADA' && (lesson.closedAt ?? lesson.date) > since).sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
  const run: string[] = [];
  for (const lesson of closed) {
    const mark = enrollment.attendance[lesson.id];
    if (!mark) continue;
    if (mark.state === 'FALTA') run.push(lesson.id); else run.length = 0;
  }
  return run;
}

// Chamado ao encerrar a aula e ao corrigir a chamada de aula encerrada. Desde a TASK 02 faltas não suspendem a
// inscrição (o bloqueio automático é o de ingressos não recebidos); a contagem fica só para leitura e relatórios.
export function checkAbsences(data: LocalData, group: Group, enrollment: Enrollment) {
  void data; void group; void enrollment;
  return false;
}
export function legacyCheckAbsences(data: LocalData, group: Group, enrollment: Enrollment) {
  const limit = absenceLimit(group);
  if (!limit || enrollment.status !== 'ATIVA' || (enrollment.pendencies ?? []).some(item => item.type === 'FALTAS_CONSECUTIVAS' && open(item))) return false;
  const run = absenceRun(group, enrollment);
  if (run.length < limit) return false;
  const at = now();
  const description = `${run.length} faltas seguidas sem justificativa (aulas ${run.map(id => group.lessons.findIndex(lesson => lesson.id === id) + 1).join(', ')}).`;
  const pendency: Pendency = { id: crypto.randomUUID(), type: 'FALTAS_CONSECUTIVAS', description, level: 'SUSPENSAO', openedAt: at, origin: 'AUTOMATICA', openedBy: 'sistema', status: 'ABERTA', lessons: run, history: [{ at, by: 'sistema', action: 'Inscrição suspensa automaticamente', note: description }] };
  enrollment.pendencies = [...(enrollment.pendencies ?? []), pendency];
  audit(data, 'sistema', 'Aluno suspenso', enrollment.id, { after: 'Faltas consecutivas', reason: description });
  queueEnrollmentBlocked(data, enrollment, pendency.id, 'faltas seguidas nas aulas');
  return true;
}

// Turmas sob responsabilidade do usuário da equipe (vazio = todas).
export function staffGroups(data: LocalData) {
  const user = data.staff?.userId ? data.staffUsers?.find(item => item.id === data.staff?.userId) : undefined;
  return user?.groupIds?.length ? new Set(user.groupIds) : null;
}
export const canSeeGroup = (data: LocalData, groupId: number) => { const groups = staffGroups(data); return !groups || groups.has(groupId); };

function staffEnrollment(data: LocalData, id: string) {
  const grants = grantsOf(data);
  const actor = requireStaff(data, grants.includes('alunos') ? 'alunos' : 'frequencia');
  const enrollment = data.enrollments.find(item => item.id === id);
  if (!enrollment) throw new LocalError('Inscrição não encontrada.', 404);
  if (!canSeeGroup(data, enrollment.groupId)) throw new LocalError('Esta turma não está sob a sua responsabilidade.', 403);
  return { actor, enrollment, coordination: grants.includes('alunos') };
}

// A equipe (professor ou coordenação) resolve qualquer pendência manual e qualquer suspensão. Termo e pagamentos
// saem pela regra (assinatura, Asaas ou baixa) ou deixam de restringir com a liberação do aluno (pendencias/liberar).
const mayResolve = (type: PendencyType) => !derivedTypes.includes(type);

export const openPendency = command('pendencias/abrir', (enrollmentId: string, input: { type: PendencyType; description: string; level?: PendencyLevel; evidence?: string }) => updateLocal(data => {
  const { actor, enrollment } = staffEnrollment(data, enrollmentId);
  const type = input?.type;
  if (!manualTypes.includes(type)) throw new LocalError('Escolha documentação pendente, bloqueio administrativo ou outros. As demais pendências são automáticas.');
  const description = clean(input.description);
  if (description.length < 5) throw new LocalError('Descreva a pendência.');
  const level: PendencyLevel = type === 'BLOQUEIO_ADMINISTRATIVO' ? 'SUSPENSAO' : input.level === 'INFORMATIVA' || input.level === 'SUSPENSAO' ? input.level : 'RESTRITIVA';
  const at = now(), by = who(data);
  const pendency: Pendency = { id: crypto.randomUUID(), type, description, level, openedAt: at, origin: 'MANUAL', openedBy: by, status: 'ABERTA', evidence: clean(input.evidence) ? [clean(input.evidence)] : undefined, history: [{ at, by, action: 'Aberta', note: description }] };
  enrollment.pendencies = [...(enrollment.pendencies ?? []), pendency];
  audit(data, actor, level === 'SUSPENSAO' ? 'Aluno suspenso' : 'Pendência aberta', enrollment.id, { after: pendencyLabels[type], reason: description });
  if (level === 'SUSPENSAO') queueEnrollmentBlocked(data, enrollment, pendency.id, description);
  return pendency.id;
}));

export type RegularizationAction = 'COMPARECIMENTO' | 'JUSTIFICAR_FALTAS' | 'OBSERVACAO' | 'SOLICITAR_FINANCEIRO' | 'SOLICITAR_AUTORIZACAO' | 'RESOLVER';
export const regularizationLabels: Record<RegularizationAction, string> = {
  COMPARECIMENTO: 'Registrar comparecimento presencial', JUSTIFICAR_FALTAS: 'Justificar as faltas', OBSERVACAO: 'Registrar observação', SOLICITAR_FINANCEIRO: 'Solicitar regularização financeira',
  SOLICITAR_AUTORIZACAO: 'Solicitar autorização da coordenação', RESOLVER: 'Marcar como resolvida'
};

// Uma ação sobre uma pendência. Nada aqui reativa a inscrição: a suspensão só sai em pendencias/reativar.
export const regularize = command('pendencias/regularizar', (enrollmentId: string, pendencyId: string, action: RegularizationAction, note: string, evidence = '') => updateLocal(data => {
  const { actor, enrollment } = staffEnrollment(data, enrollmentId);
  const text = clean(note);
  if (text.length < 5) throw new LocalError('Escreva a justificativa ou observação.');
  if (!regularizationLabels[action]) throw new LocalError('Escolha a ação.');
  const live = activePendencies(data, enrollment).find(item => item.id === pendencyId);
  if (!live) throw new LocalError('Pendência não encontrada ou já resolvida.', 404);
  // Automática ainda não gravada (aberta antes desta versão): grava agora para guardar o histórico.
  let pendency = (enrollment.pendencies ?? []).find(item => item.id === pendencyId);
  if (!pendency) { pendency = { ...live, id: crypto.randomUUID(), history: [{ at: now(), by: 'sistema', action: 'Aberta automaticamente', note: live.description }] }; enrollment.pendencies = [...(enrollment.pendencies ?? []), pendency]; }
  const at = now(), by = who(data);
  const group = data.groups.find(item => item.id === enrollment.groupId);
  if (action === 'RESOLVER') {
    if (!mayResolve(pendency.type)) throw new LocalError('Esta pendência sai sozinha quando a regra é cumprida (assinatura do termo, pagamento confirmado ou baixa dos ingressos). Para não restringir o aluno, use Liberar aluno.');
    if (pendency.level === 'SUSPENSAO') throw new LocalError('Suspensão sai pela reativação do aluno, com a justificativa.');
    Object.assign(pendency, { status: 'RESOLVIDA', resolvedAt: at, resolvedBy: by, justification: text });
    audit(data, actor, 'Pendência resolvida', enrollment.id, { after: pendencyLabels[pendency.type], reason: text });
  } else if (action === 'JUSTIFICAR_FALTAS') {
    if (pendency.type !== 'FALTAS_CONSECUTIVAS') throw new LocalError('Justificar faltas vale só para a suspensão por faltas.');
    for (const lesson of pendency.lessons ?? []) if (enrollment.attendance[lesson]?.state === 'FALTA') enrollment.attendance[lesson] = { state: 'JUSTIFICADA', at, actor, reason: text };
    pendency.status = 'EM_REGULARIZACAO';
    audit(data, actor, 'Pendência em regularização', enrollment.id, { after: 'Faltas justificadas', reason: text });
  } else if (action === 'COMPARECIMENTO') {
    if (pendency.level !== 'SUSPENSAO') throw new LocalError('O comparecimento presencial é registrado nas suspensões.');
    pendency.status = 'EM_REGULARIZACAO';
    audit(data, actor, 'Pendência em regularização', enrollment.id, { after: 'Comparecimento presencial', reason: text });
  } else if (action === 'SOLICITAR_FINANCEIRO') {
    if (!financialTypes.includes(pendency.type) && pendency.type !== 'INGRESSOS_PENDENTES') throw new LocalError('A solicitação financeira vale para pagamentos e ingressos.');
    data.incidents.unshift({ id: crypto.randomUUID(), enrollmentId: enrollment.id, reason: `Regularização financeira solicitada por ${by}: ${text}`, createdAt: at });
    audit(data, actor, 'Regularização financeira solicitada', enrollment.id, { after: pendencyLabels[pendency.type], reason: text });
  } else if (action === 'SOLICITAR_AUTORIZACAO') {
    data.incidents.unshift({ id: crypto.randomUUID(), enrollmentId: enrollment.id, reason: `Autorização da coordenação solicitada por ${by} (${pendencyLabels[pendency.type]}${group ? `, ${group.title}` : ''}): ${text}`, createdAt: at });
    if (pendency.status === 'ABERTA' && !derivedTypes.includes(pendency.type)) pendency.status = 'EM_REGULARIZACAO';
    audit(data, actor, 'Autorização administrativa solicitada', enrollment.id, { after: pendencyLabels[pendency.type], reason: text });
  } else audit(data, actor, 'Pendência atualizada', enrollment.id, { after: pendencyLabels[pendency.type], reason: text });
  if (clean(evidence)) pendency.evidence = [...(pendency.evidence ?? []), clean(evidence)];
  pendency.history.push({ at, by, action: regularizationLabels[action], note: text });
  return { status: studentStatus(data, enrollment) };
}));

// Reativação: justificativa obrigatória e confirmação de cada suspensão aberta. Termo, pagamentos e as demais
// pendências continuam como estão; se sobrar suspensão que a pessoa não pode resolver, nada muda.
export const reactivate = command('pendencias/reativar', (enrollmentId: string, justification: string, confirmed: string[]) => updateLocal(data => {
  const { actor, enrollment } = staffEnrollment(data, enrollmentId);
  const text = clean(justification);
  if (text.length < 5) throw new LocalError('Escreva a justificativa da reativação.');
  const suspensions = activePendencies(data, enrollment).filter(item => item.level === 'SUSPENSAO' && !derivedTypes.includes(item.type));
  if (!suspensions.length) throw new LocalError(activePendencies(data, enrollment).some(item => item.type === 'INGRESSOS_NAO_RECEBIDOS') ? 'O bloqueio por ingressos não recebidos sai com a entrega assinada ou com uma autorização de entrega adiada.' : 'A inscrição não está suspensa.');
  const ids = new Set(Array.isArray(confirmed) ? confirmed : []);
  const missing = suspensions.filter(item => !ids.has(item.id));
  if (missing.length) throw new LocalError(`Confirme a resolução de: ${missing.map(item => pendencyLabels[item.type]).join(', ')}.`);
  const at = now(), by = who(data);
  for (const item of suspensions) {
    const stored = enrollment.pendencies!.find(entry => entry.id === item.id)!;
    Object.assign(stored, { status: 'RESOLVIDA', resolvedAt: at, resolvedBy: by, justification: text });
    stored.history.push({ at, by, action: 'Reativação', note: text });
  }
  audit(data, actor, 'Aluno reativado', enrollment.id, { after: studentStatusLabels[studentStatus(data, enrollment)], reason: text });
  queueEnrollmentReactivated(data, enrollment, suspensions[0].id);
  const left = restrictionsOf(data, enrollment);
  return { status: left.status, remaining: left.reasons };
}));

// Crachá: ação da equipe, nunca barrada por pendência do aluno. Cada emissão fica registrada na inscrição e na auditoria.
export type BadgeData = { enrollmentId: string; name: string; qr: string; group: string; footer: string };
export const issueBadges = command('crachas/emitir', (enrollmentIds: string[]) => updateLocal(data => {
  const grants = grantsOf(data);
  const actor = requireStaff(data, grants.includes('alunos') ? 'alunos' : 'frequencia');
  const ids = [...new Set(Array.isArray(enrollmentIds) ? enrollmentIds.filter(item => typeof item === 'string') : [])];
  if (!ids.length) throw new LocalError('Selecione ao menos um aluno.');
  if (ids.length > 300) throw new LocalError('Imprima até 300 crachás por vez.');
  const at = now(), by = who(data);
  const badges: BadgeData[] = [];
  for (const id of ids) {
    const enrollment = data.enrollments.find(item => item.id === id);
    const group = enrollment && data.groups.find(item => item.id === enrollment.groupId);
    if (!enrollment || !group) throw new LocalError('Aluno não encontrado. Atualize a página e tente de novo.', 404);
    const gate = termGate(data, group, enrollment, 'badge');
    if (gate === null) throw new LocalError(`${enrollment.participant.name}: termo pendente. A turma exige o termo para imprimir o crachá; peça uma autorização excepcional ou tire o aluno da seleção.`, 409, 'TERMO_PENDENTE');
    if (gate) gate.usedAt = at;
    enrollment.badge ??= { id: crypto.randomUUID(), createdAt: at };
    enrollment.badges = [...(enrollment.badges ?? []), { at, by }].slice(-20);
    audit(data, actor, 'Crachá gerado', enrollment.id);
    badges.push({ enrollmentId: enrollment.id, name: enrollment.participant.name, qr: enrollment.qr, group: group.title, footer: group.city?.trim() ? `Curso de Danças ${group.city.trim()}` : group.title });
  }
  return badges;
}));

// Liberar (reativar) aluno: a equipe resolve de uma vez as suspensões e pendências manuais abertas e faz o termo e os
// pagamentos pendentes deixarem de restringir o aluno (seguem visíveis e saem sozinhos quando cumpridos). Faltas novas
// contam de novo a partir daqui. Volta a valer o acesso à plataforma, o QR e a entrega automática de ingressos.
function releaseOne(data: LocalData, actor: ReturnType<typeof requireStaff>, enrollment: Enrollment, text: string) {
  const at = now(), by = who(data);
  const list = activePendencies(data, enrollment);
  const wasSuspended = list.some(item => item.level === 'SUSPENSAO');
  for (const item of list.filter(entry => !derivedTypes.includes(entry.type))) {
    const stored = (enrollment.pendencies ?? []).find(entry => entry.id === item.id);
    if (!stored) continue;
    Object.assign(stored, { status: 'RESOLVIDA', resolvedAt: at, resolvedBy: by, justification: text });
    stored.history.push({ at, by, action: 'Aluno reativado pela equipe', note: text });
  }
  enrollment.release = { at, by, justification: text };
  audit(data, actor, 'Aluno reativado', enrollment.id, { after: 'Reativado pela equipe', reason: text });
  if (wasSuspended) queueEnrollmentReactivated(data, enrollment, `liberacao-${at}`);
}
const releaseText = (value: unknown) => { const text = clean(value); if (text.length < 5) throw new LocalError('Escreva o motivo da reativação.'); return text; };

export const releaseStudent = command('pendencias/liberar', (enrollmentId: string, justification: string) => updateLocal(data => {
  const { actor, enrollment } = staffEnrollment(data, enrollmentId);
  releaseOne(data, actor, enrollment, releaseText(justification));
  reconcileQuotas(data);
  return { status: studentStatus(data, enrollment) };
}));

// Reativar vários de uma vez (lista de Alunos › Bloqueados › Selecionar todos).
export const releaseStudents = command('pendencias/liberar-varios', (enrollmentIds: string[], justification: string) => updateLocal(data => {
  const text = releaseText(justification);
  const ids = [...new Set(Array.isArray(enrollmentIds) ? enrollmentIds.filter(item => typeof item === 'string') : [])];
  if (!ids.length) throw new LocalError('Selecione ao menos um aluno.');
  if (ids.length > 500) throw new LocalError('Reative até 500 alunos por vez.');
  for (const id of ids) { const { actor, enrollment } = staffEnrollment(data, id); releaseOne(data, actor, enrollment, text); }
  reconcileQuotas(data);
  return ids.length;
}));

