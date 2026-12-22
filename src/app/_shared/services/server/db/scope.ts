import { profileOf } from '../../local/workflow';
import { canAccessAdminSection } from '../../local/adminSections';
import { restrictionsOf } from '../../local/pendencies';
import type { LocalData } from '../../local/types';

// O que cada um recebe em GET /api/painel/estado. Senhas, tokens e códigos de recuperação nunca saem do servidor.
// Quem não é da equipe vê só os próprios dados; os dos outros vão anonimizados, só para o cálculo de vagas.
export function scopeState(data: LocalData): LocalData {
  // O convite de acesso sai sem o hash do token (fica só a situação, a validade e o erro de envio).
  const accounts = data.accounts.map(({ password, ...account }) => ({ ...account, hasPassword: Boolean(password),
    ...(account.access?.invite ? { access: { ...account.access, invite: { ...account.access.invite, hash: '' } } } : {}) }));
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
    // A equipe sempre vê o QR da matrícula (crachá e chamada): pendência do aluno nunca barra a equipe.
    const enrollments = data.enrollments.map(item => {
      const visible = item;
      return terms ? visible : { ...visible, terms: item.terms.map(({ document, ...acceptance }) => ({ ...acceptance, text: '', document: document && { code: document.code, contentHash: '' } })) };
    });
    return { ...data, accounts, enrollments, staffUsers,
      accessProfiles: showDirectory ? data.accessProfiles : [profile], recovery: [], signupReleases: [],
      staff: data.staff && { ...data.staff, mustChangePassword: Boolean(staffUser?.mustChangePassword) } } as LocalData;
  }
  const me = data.session;
  const mine = new Set(data.enrollments.filter(item => item.accountId === me).map(item => item.id));
  const ownOrders = new Set(data.orders.filter(item => item.accountId === me).map(item => item.id));
  return {
    ...data, staff: null, staffUsers: [], accessProfiles: [], audit: [], incidents: [], ledger: [], recovery: [], signupReleases: [], students: [], benefits: [],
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
    enrollments: data.enrollments.map(item => mine.has(item.id) ? { ...item, qr: restrictionsOf(data, item).regular ? item.qr : '', badges: undefined, badgeReminder: undefined,
      pendencies: item.pendencies?.map(({ id, type, level, status, openedAt, origin, description }) => ({ id, type, level, status, openedAt, origin, openedBy: '', history: [], description: origin === 'AUTOMATICA' ? description : '' })) } : {
      id: item.id, groupId: item.groupId, orderId: item.orderId, status: item.status, joinedAt: item.joinedAt, quotaIssued: item.quotaIssued,
      qr: '', participant: { name: '' } as never, attendance: {}, terms: []
    }),
    // Ingressos dos outros: lista fechada de campos (vagas, numeração e situação). Portador, CPF, motivos de saída,
    // cortesia e transferência (nome de quem passou e motivo interno) nunca saem. Nos próprios, sem a transferência.
    tickets: data.tickets.map((item, index) => item.accountId === me || (item.enrollmentId && mine.has(item.enrollmentId)) ? { ...item, transfer: undefined } : {
      code: `oculto-${index}`, eventId: item.eventId, number: item.number, price: item.price, finance: item.finance, access: item.access,
      kind: item.kind, origin: item.origin, orderId: item.orderId, enrollmentId: item.enrollmentId, issuedAt: item.issuedAt, usedAt: item.usedAt
    }),
    quotaRequests: data.quotaRequests.filter(item => mine.has(item.enrollmentId)),
    notices: data.notices.filter(item => item.central !== false && (!item.source || item.status === 'REGISTRADA') && ((item.enrollmentId && mine.has(item.enrollmentId)) || (item.orderId && ownOrders.has(item.orderId)))).map(({ history: _history, by: _by, ...item }) => item),
    onlineAccess: data.onlineAccess.filter(item => item.accountId === me), devices: data.devices.filter(item => item.accountId === me),
    certificates: (data.certificates ?? []).filter(item => mine.has(item.enrollmentId)), inbox: undefined, messageTemplates: undefined, automations: undefined, campaigns: undefined, commSettings: undefined, products: [], product: undefined, stockMovements: [],
    eventTables: (data.eventTables ?? []).map(table => table.reservation && !(table.reservation.enrollmentId && mine.has(table.reservation.enrollmentId)) ? { ...table, reservation: { id: '', name: '', guests: table.reservation.guests } } : table)
  } as LocalData;
}
