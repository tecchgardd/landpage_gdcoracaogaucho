import type { Profile, ValidatedItem } from '../account/meService';
import type { CartItem } from '../../components/providers/CartProvider';
import type { TicketHolder } from '../store/types';
import type { CompanyProfile, SiteContent } from '../site/siteContent';

export type Account = { id: string; profile: Profile; password?: { salt: string; digest: string } };
export type Participant = Pick<Profile, 'name' | 'cpf' | 'email' | 'phone' | 'cep' | 'address' | 'number' | 'complement' | 'neighborhood' | 'city' | 'state'> & {
  partner: string;
  sponsorOne: string;
  sponsorTwo: string;
};
export const staffRoles = ['admin', 'professor', 'financeiro', 'evento', 'suporte'] as const;
export type Role = typeof staffRoles[number];
// Usuários criados em Configurações entram com o perfil deles; `role` é a função que aparece no histórico.
export type StaffSession = { role: Role; expiresAt: number; userId?: string; profileId?: string; name?: string };
export type Capability = 'catalogo' | 'frequencia' | 'financeiro' | 'evento' | 'alunos' | 'formatura' | 'termos' | 'automacoes' | 'auditoria' | 'configuracoes';
export type Publication = 'RASCUNHO' | 'PUBLICADO' | 'ENCERRADO';
export type Lesson = { id: string; date: string; status: 'AGENDADA' | 'ABERTA' | 'ENCERRADA'; openedAt?: string; closedAt?: string };
// Padrões do documento mestre: entrega 10, compromisso 7 (rules.quotaSize), ingresso R$ 40, cortesia a cada 10 pagos, 2 mesas.
export type GroupDetails = {
  teacher: string; address: string; weekday: string; time: string;
  initialTickets: number; ticketPrice: number; courtesyEvery: number; tableLimit: number;
  graduationDate?: string; graduationPlace?: string; archived?: boolean;
};
export type Group = {
  id: number; slug: string; title: string; city: string; place: string; description: string;
  program?: string;
  image?: string;
  price: number; capacity: number; status: Publication; lessons: Lesson[]; scheduleVersion: number;
  details?: GroupDetails;
  rules: {
    eventId: number; quotaSize: number; quotaLesson: number; graduationLesson: number;
    requireTerm: boolean; minimumAttendances: number; absenceAlert: number;
    minimumCertificateAttendances: number; ceremony: string;
  };
};
export type LocalEvent = {
  id: number; slug: string; title: string; city: string; place: string; description: string;
  type?: 'BAILE' | 'EVENTO';
  program?: string;
  image?: string;
  price: number; capacity: number; date: string; status: Publication;
};
export type OrderStatus = 'PENDENTE' | 'PAGO' | 'FALHOU' | 'EXPIRADO' | 'CANCELADO' | 'ESTORNADO';
export type LocalOrder = {
  id: number; accountId: string; requestKey: string; createdAt: string; expiresAt: string; paidAt?: string;
  status: OrderStatus; method?: 'PIX' | 'CARTAO'; items: ValidatedItem[]; total: number; participants?: Participant[];
  holders?: Record<string, TicketHolder[]>;
};
export type Attendance = { state: 'PRESENTE' | 'FALTA' | 'JUSTIFICADA'; at: string; actor: string; reason: string };
export type Term = { version: number; text: string; at: string };
export type Acceptance = Term & { signer: string; signedAt: string };
export type Graduation = { certificateName: string; partner: string; sponsorOne: string; sponsorTwo: string };
export type Enrollment = {
  id: string; qr: string; groupId: number; orderId: number; accountId?: string; participant: Participant; joinedAt: string;
  status: 'ATIVA' | 'CANCELADA'; attendance: Record<string, Attendance>; terms: Acceptance[];
  claim?: { code: string; until: string };
  graduation?: Graduation;
  certificate?: Graduation & { code: string; issuedAt: string; operator: Role; course: string; ceremony: string };
  quotaIssued: boolean;
  situation?: Situation;
  notes?: Array<{ id: string; at: string; actor: Role; text: string }>;
  commitment?: number;
  commitmentHistory?: Array<{ at: string; actor: Role; before: number; after: number; reason: string }>;
};
export const situations = ['INSCRITO', 'ATIVO', 'ACOMPANHAMENTO', 'DESISTENTE', 'TRANSFERIDO', 'FORMADO'] as const;
export type Situation = typeof situations[number];
export type LocalProduct = { id: string; slug: string; title: string; category: string; description: string; images: string[]; price: number; available: number; variants: Array<{ id: string; label: string; available: number }>; status?: Publication };
export type Ticket = {
  code: string; eventId: number; orderId?: number; enrollmentId?: string; accountId?: string;
  holder?: string; holderCpf?: string; price: number; finance: 'ABERTO' | 'RESERVADO' | 'PAGO' | 'CANCELADO';
  access: 'DISPONIVEL' | 'UTILIZADO' | 'INVALIDO'; usedAt?: string;
};
export type TableReservation = { id: string; name: string; guests: number; enrollmentId?: string };
export type EventTable = { id: string; eventId: number; number: number; seats: number; reservation?: TableReservation };
export type QuotaRequest = {
  id: string; enrollmentId: string; codes: string[]; total: number; createdAt: string; expiresAt: string;
  status: 'NOVA' | 'EM_ANALISE' | 'LINK_ENVIADO' | 'PAGA' | 'REJEITADA' | 'EXPIRADA';
  evidence?: string; paidAt?: string; operator?: Role;
};
export type Notice = {
  key: string; enrollmentId?: string; orderId?: number; title: string; text: string; at: string;
  status: 'AGENDADA' | 'REGISTRADA' | 'CANCELADA'; calendar?: boolean;
};
export type Audit = { id: string; actor: Role | 'aluno' | 'sistema'; at: string; action: string; target: string; before?: string; after?: string; reason?: string; by?: string };
export type Incident = { id: string; enrollmentId: string; reason: string; createdAt: string; decision?: 'ARQUIVADA' | 'ENCAMINHADA'; resolution?: string };
export type OnlineAccess = { id: string; accountId?: string; courseId: string; code: string; completed: string[]; lastLessonId?: string };
export type PlaybackDevice = { id: string; accountId: string; courseId: string; deviceId: string; name: string; at: string; revoked: boolean };
export const ledgerMethods = ['PIX', 'CARTAO', 'DINHEIRO', 'TRANSFERENCIA', 'OUTRO'] as const;
export type LedgerMethod = typeof ledgerMethods[number];
// Lançamento manual do financeiro (despesa ou receita fora do site). Excluir só marca `removed`, para manter o histórico.
export type LedgerEntry = {
  id: string; kind: 'ENTRADA' | 'SAIDA'; category: string; description: string; amount: number; date: string;
  method: LedgerMethod; groupId?: number; eventId?: number; createdAt: string; actor: Role;
  removed?: { at: string; actor: Role; reason: string };
};
export type AccessProfile = { id: string; label: string; description: string; grants: Capability[]; base: Role; builtIn?: boolean };
export type StaffUser = { id: string; name: string; email: string; profileId: string; active: boolean; password: { salt: string; digest: string }; createdAt: string; lastLoginAt?: string };
export type { CompanyProfile, SiteContent } from '../site/siteContent';
export type InboxChannel = 'WHATSAPP' | 'INSTAGRAM' | 'SITE';
export type InboxQueue = 'GERAL' | 'CURSO' | 'BAILES' | 'FINANCEIRO' | 'LOJA';
export type InboxMessage = { id: string; at: string; from: 'CONTATO' | 'EQUIPE' | 'SISTEMA' | 'NOTA'; text: string; author?: string };
export type InboxContact = { id: string; name: string; phone?: string; email?: string; instagram?: string; tags: string[]; notes: string; createdAt: string };
export type InboxConversation = {
  id: string; protocol: string; contactId: string; channel: InboxChannel; queue: InboxQueue; status: 'FILA' | 'ATENDIMENTO' | 'ENCERRADA';
  assignee?: string; unread: number; startedAt: string; closedAt?: string; messages: InboxMessage[];
};
export type LocalData = {
  version: 1; session: string | null; staff: StaffSession | null; accounts: Account[]; carts: Record<string, CartItem[]>;
  groups: Group[]; events: LocalEvent[]; orders: LocalOrder[]; enrollments: Enrollment[]; tickets: Ticket[];
  eventTables?: EventTable[];
  ledger?: LedgerEntry[];
  accessProfiles?: AccessProfile[]; staffUsers?: StaffUser[]; company?: Partial<CompanyProfile>; siteContent?: Partial<SiteContent>;
  inbox?: { contacts: InboxContact[]; conversations: InboxConversation[] };
  terms: Term[]; quotaRequests: QuotaRequest[]; notices: Notice[]; audit: Audit[]; incidents: Incident[];
  onlineAccess: OnlineAccess[]; devices: PlaybackDevice[];
  recovery: Array<{ accountId: string; code: string; until: string }>;
  product?: LocalProduct;
};
