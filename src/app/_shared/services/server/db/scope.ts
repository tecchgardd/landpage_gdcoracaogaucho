import { profileOf, withExpiredQuotaRequests } from '../../local/workflow';
import { canAccessAdminSection } from '../../local/adminSections';
import { auditCategory } from '../../local/audit';
import { restrictionsOf, staffGroups } from '../../local/pendencies';
import type { LocalData } from '../../local/types';

// O que cada um recebe em GET /api/painel/estado. Senhas, tokens e códigos de recuperação nunca saem do servidor.
// Quem não é da equipe vê só os próprios dados; os dos outros vão anonimizados, só para o cálculo de vagas.
export function scopeState(data: LocalData): LocalData {
  const accounts = data.accounts.map(({ password, ...account }) => ({ ...account, hasPassword: Boolean(password) }));
  const staffUser = data.staff?.userId ? data.staffUsers?.find(item => item.id === data.staff?.userId) : undefined;
  const profile = profileOf(data);
  if (profile?.grants.length) {
    const manageUsers = !data.staff?.mustChangePassword && canAccessAdminSection(profile, 'configuracoes/usuarios');
    const showDirectory = profile.sections === undefined || manageUsers || canAccessAdminSection(profile, 'configuracoes/perfis');
    const staffUsers = (data.staffUsers ?? []).filter(user => showDirectory || user.id === staffUser?.id).map(user => ({
      ...user, cpf: manageUsers ? user.cpf : undefined, username: manageUsers || user.id === staffUser?.id ? user.username : undefined,
      photo: manageUsers || user.id === staffUser?.id ? user.photo : undefined, password: { salt: '', digest: '' }
    }));
    // Sem acesso a Termos (ex. professor), a equipe vê só o status da assinatura: sem conteúdo, snapshot nem arquivos.
    const terms = profile.grants.includes('termos');
    const ready = !data.staff?.mustChangePassword && !staffUser?.mustChangePassword;
    const quotas = ready && canAccessAdminSection(profile, 'solicitacoes-baixa');
    const statement = ready && (canAccessAdminSection(profile, 'financeiro/lancamentos') || canAccessAdminSection(profile, 'financeiro/resumo'));
    const eventTickets = ready && canAccessAdminSection(profile, 'eventos/ingressos');
    const history = ready && canAccessAdminSection(profile, 'acessos');
    // Professor com turmas definidas (StaffUser.groupIds) recebe só as matrículas, os ingressos de matrícula, os alunos e
    // as contas das suas turmas. Clientes e Financeiro trabalham com o cadastro inteiro e continuam vendo tudo.
    const groups = profile.grants.includes('clientes') || profile.grants.includes('financeiro') ? null : staffGroups(data);
    const ownGroup = (groupId: number) => !groups || groups.has(groupId);
    const visibleEnrollments = groups ? data.enrollments.filter(item => ownGroup(item.groupId)) : data.enrollments;
    const enrollmentIds = new Set(visibleEnrollments.map(item => item.id));
    const studentIds = new Set(visibleEnrollments.flatMap(item => item.studentId ? [item.studentId] : []));
    const students = groups ? (data.students ?? []).filter(item => studentIds.has(item.id)) : data.students;
    const accountIds = new Set([...visibleEnrollments.flatMap(item => item.accountId ? [item.accountId] : []),
      ...(students ?? []).flatMap(item => [item.accountId, item.clientId].filter((id): id is string => Boolean(id)))]);
    const visibleAccounts = groups ? accounts.filter(item => accountIds.has(item.id)) : accounts;
    // A equipe sempre vê o QR da matrícula (crachá e chamada): pendência do aluno nunca barra a equipe.
    const enrollments = visibleEnrollments.map(item => {
      const visible = quotas ? item : { ...item, ticketReceipts: undefined };
      return terms ? visible : { ...visible, terms: item.terms.map(({ document, ...acceptance }) => ({ ...acceptance, text: '', document: document && { code: document.code, contentHash: '' } })) };
    });
    // O extrato liga as baixas antigas ao ingresso pelo código. Outros perfis precisam só das contagens.
    const tickets = data.tickets.map((ticket, index) => {
      // De outra turma, só a ocupação do baile (as vagas continuam certas).
      if (groups && ticket.enrollmentId && !enrollmentIds.has(ticket.enrollmentId)) return { code: `oculto-${index}`, eventId: ticket.eventId, finance: ticket.finance, access: ticket.access, price: 0 };
      if (quotas) return ticket;
      const closed = ticket.closed && { ...ticket.closed, reason: statement ? ticket.closed.reason : undefined };
      if (eventTickets) return { ...ticket, closed };
      return { code: statement ? ticket.code : `oculto-${index}`, eventId: ticket.eventId, enrollmentId: ticket.enrollmentId,
        orderId: ticket.orderId, finance: ticket.finance, access: ticket.access, kind: ticket.kind, price: ticket.price, paidAt: ticket.paidAt, closed };
    });
    const showSales = ready && (profile.grants.includes('financeiro') || profile.grants.includes('evento'));
    const requestsInScope = groups ? data.quotaRequests.filter(request => enrollmentIds.has(request.enrollmentId)) : data.quotaRequests;
    const quotaRequests = quotas ? requestsInScope : !showSales ? [] : requestsInScope.filter(request => request.status === 'PAGA').map(request => ({
      ...request, evidence: undefined, codes: statement ? request.codes : request.codes.map((_, index) => `oculto-${index}`)
    }));
    const audit = quotas || history ? data.audit : data.audit.map(entry => {
      if (auditCategory(entry.action) !== 'ingressos' || entry.action === 'Crachá gerado') return entry;
      const hideCode = entry.action === 'Entrada registrada' || (entry.action === 'Baixa manual' && !statement);
      return { ...entry, target: hideCode ? '' : entry.target, before: undefined, after: undefined, reason: undefined };
    });
    const incidents = groups ? data.incidents.filter(item => enrollmentIds.has(item.enrollmentId)) : data.incidents;
    return { ...data, accounts: visibleAccounts, students, enrollments, staffUsers, tickets, quotaRequests, audit, incidents,
      benefits: !quotas ? [] : groups ? (data.benefits ?? []).filter(item => enrollmentIds.has(item.enrollmentId)) : data.benefits,
      accessProfiles: showDirectory ? data.accessProfiles : [profile], recovery: [], signupReleases: [],
      staff: data.staff && { ...data.staff, mustChangePassword: Boolean(staffUser?.mustChangePassword) } } as LocalData;
  }
  // Reserva vencida volta a ficar em aberto na consulta do aluno, mesmo antes da próxima gravação.
  data = withExpiredQuotaRequests(data);
  const me = data.session;
  const owns = (accountId?: string) => Boolean(me) && accountId === me;
  const mine = new Set(data.enrollments.filter(item => owns(item.accountId)).map(item => item.id));
  const ownOrders = new Set(data.orders.filter(item => owns(item.accountId)).map(item => item.id));
  return {
    ...data, staff: null, staffUsers: [], accessProfiles: [], audit: [], ledger: [],
    // Pedidos do próprio aluno (baixa e mais ingressos) com a situação e a resposta; ocorrências da equipe não saem.
    incidents: data.incidents.filter(item => item.kind && mine.has(item.enrollmentId)).map(({ id, enrollmentId, kind, quotaRequestId, quantity, message, createdAt, decision, resolution, answeredAt }) =>
      ({ id, enrollmentId, kind, quotaRequestId, quantity, message, createdAt, decision, resolution, answeredAt, reason: '' })), recovery: [], signupReleases: [], students: [], benefits: [],
    accounts: accounts.filter(item => item.id === me) as LocalData['accounts'],
    // Texto extra do WhatsApp é da mensagem, não do catálogo.
    groups: data.groups.map(({ whatsappNote: _note, ...group }) => group), events: data.events.map(({ whatsappNote: _note, ...event }) => event),
    carts: Object.fromEntries(Object.entries(data.carts).filter(([key]) => key === me || key === 'visitante')),
    // Pedidos e matrículas dos outros: lista fechada de campos (só o necessário para vagas e situação), para que
    // campos novos (contatos, anotações, termos, motivos internos) nunca saiam por padrão.
    orders: data.orders.map(order => ownOrders.has(order.id) ? order : {
      id: order.id, status: order.status, createdAt: order.createdAt, expiresAt: order.expiresAt, paidAt: order.paidAt, total: order.total, accountId: '', requestKey: '',
      items: order.items.map(({ holders: _holders, ...item }) => item), participants: order.participants?.map(() => ({}) as never), holders: {}
    }),
    // Pendências do próprio aluno: tipo, nível e situação; descrição só das automáticas (as da equipe podem ter nota interna).
    // Anotações, contatos e justificativas da equipe ficam fora da própria matrícula.
    enrollments: data.enrollments.map(item => mine.has(item.id) ? { ...item, qr: restrictionsOf(data, item).regular ? item.qr : '', badges: undefined, notes: undefined,
      contacts: item.contacts?.map(contact => ({ ...contact, note: '' })), release: item.release && { ...item.release, justification: '' },
      quotaCanceled: item.quotaCanceled && { ...item.quotaCanceled, reason: '' },
      pendencies: item.pendencies?.map(({ id, type, level, status, openedAt, origin, description }) => ({ id, type, level, status, openedAt, origin, openedBy: '', history: [], description: origin === 'AUTOMATICA' ? description : '' })) } : {
      id: item.id, groupId: item.groupId, orderId: item.orderId, status: item.status, joinedAt: item.joinedAt, quotaIssued: item.quotaIssued,
      qr: '', participant: { name: '' } as never, attendance: {}, terms: []
    }),
    // A matrícula prevalece sobre o comprador. De terceiros, só a ocupação do evento interessa à loja.
    tickets: data.tickets.map((item, index) => (item.enrollmentId ? mine.has(item.enrollmentId) : owns(item.accountId))
      ? item : { code: `oculto-${index}`, eventId: item.eventId, finance: item.finance, access: item.access, price: 0 }),
    quotaRequests: data.quotaRequests.filter(item => mine.has(item.enrollmentId)),
    notices: data.notices.filter(item => (item.enrollmentId && mine.has(item.enrollmentId)) || (item.orderId && ownOrders.has(item.orderId))),
    onlineAccess: data.onlineAccess.filter(item => item.accountId === me), devices: data.devices.filter(item => item.accountId === me),
    certificates: (data.certificates ?? []).filter(item => mine.has(item.enrollmentId)), inbox: undefined, messageTemplates: undefined, products: [], product: undefined, stockMovements: [],
    eventTables: (data.eventTables ?? []).map(table => table.reservation && !(table.reservation.enrollmentId && mine.has(table.reservation.enrollmentId)) ? { ...table, reservation: { id: '', name: '', guests: table.reservation.guests } } : table)
  } as LocalData;
}
