import type { Profile, ValidatedItem } from '../account/meService';
import type { CartItem } from '../../components/providers/CartProvider';

export type Account = { id: string; profile: Profile; password?: { salt: string; digest: string } };
export type Participant = Pick<Profile, 'name' | 'cpf' | 'email' | 'phone' | 'cep' | 'address' | 'number' | 'complement' | 'neighborhood' | 'city' | 'state'> & {
  partner: string;
  sponsorOne: string;
  sponsorTwo: string;
};
export const staffRoles = ['admin', 'professor', 'financeiro', 'evento', 'suporte'] as const;
export type Role = typeof staffRoles[number];
export type StaffSession = { role: Role; expiresAt: number; email?: string };
export type Capability = 'catalogo' | 'frequencia' | 'entrega' | 'acertos' | 'financeiro' | 'evento' | 'alunos' | 'formatura' | 'termos' | 'automacoes' | 'auditoria';
export type Publication = 'RASCUNHO' | 'PUBLICADO' | 'ENCERRADO';
export type Lesson = { id: string; date: string; status: 'AGENDADA' | 'ABERTA' | 'ENCERRADA' | 'CANCELADA'; openedAt?: string; closedAt?: string; cancelReason?: string };
// Campos opcionais: bases gravadas antes desta versão continuam válidas e recebem os padrões de `journey.ts`.
export type GroupDetails = { schedule: string; address: string; professor: string; professorEmail: string };
export type Closing = { date?: string; place: string; address: string; description: string; guidance: string };
export type Group = {
  id: number; slug: string; title: string; city: string; place: string; description: string;
  price: number; capacity: number; status: Publication; lessons: Lesson[]; scheduleVersion: number;
  rules: {
    eventId: number; quotaSize: number; quotaLesson: number; graduationLesson: number;
    requireTerm: boolean; minimumAttendances: number; absenceAlert: number;
    minimumCertificateAttendances: number; ceremony: string;
    termLesson?: number; closingCardLesson?: number; deliveryRequiresAttendance?: boolean;
  };
  details?: GroupDetails; closing?: Closing;
};
export type LocalEvent = {
  id: number; slug: string; title: string; city: string; place: string; description: string;
  price: number; capacity: number; date: string; status: Publication;
};
export type OrderStatus = 'PENDENTE' | 'PAGO' | 'FALHOU' | 'EXPIRADO' | 'CANCELADO' | 'ESTORNADO';
export type LocalOrder = {
  id: number; accountId: string; requestKey: string; createdAt: string; expiresAt: string; paidAt?: string;
  status: OrderStatus; method?: 'PIX' | 'CARTAO'; items: ValidatedItem[]; total: number; participants?: Participant[];
  holders?: Record<string, string[]>;
};
export type Attendance = { state: 'PRESENTE' | 'FALTA' | 'JUSTIFICADA'; at: string; actor: string; reason: string };
export type Term = { version: number; text: string; at: string };
// evidence: conta que assinou, navegador e SHA-256 do texto assinado (o texto também é copiado no aceite).
export type Acceptance = Term & { signer: string; signedAt: string; evidence?: { accountId: string; userAgent: string; digest: string } };
export type Graduation = { certificateName: string; partner: string; sponsorOne: string; sponsorTwo: string };
export type Enrollment = {
  id: string; qr: string; number?: string; groupId: number; orderId: number; accountId?: string; participant: Participant; joinedAt: string;
  status: 'ATIVA' | 'CANCELADA'; attendance: Record<string, Attendance>; terms: Acceptance[];
  claim?: { code: string; until: string };
  graduation?: Graduation;
  certificate?: Graduation & { code: string; issuedAt: string; operator: Role; course: string; ceremony: string };
  quotaIssued: boolean;
};
export type TicketMove = { at: string; actor: Role | 'aluno' | 'sistema'; action: string; note?: string };
// ESTOQUE: ingresso impresso ainda não entregue. ABERTO: atribuído à matrícula e não liquidado.
export type Ticket = {
  code: string; eventId: number; orderId?: number; enrollmentId?: string; accountId?: string;
  holder?: string; price: number; finance: 'ESTOQUE' | 'ABERTO' | 'RESERVADO' | 'PAGO' | 'CANCELADO';
  access: 'DISPONIVEL' | 'UTILIZADO' | 'INVALIDO'; usedAt?: string;
  kind?: 'LOJA' | 'FISICO'; lot?: string; deliveredAt?: string; deliveredBy?: string; settledAt?: string; history?: TicketMove[];
};
export type QuotaRequest = {
  id: string; enrollmentId: string; codes: string[]; total: number; createdAt: string; expiresAt: string;
  status: 'NOVA' | 'EM_ANALISE' | 'LINK_ENVIADO' | 'PAGA' | 'REJEITADA' | 'EXPIRADA';
  evidence?: string; paidAt?: string; operator?: Role;
};
export type Notice = {
  key: string; enrollmentId?: string; orderId?: number; title: string; text: string; at: string;
  status: 'AGENDADA' | 'REGISTRADA' | 'CANCELADA'; calendar?: boolean; template?: string; skipReason?: string;
};
export type Audit = { id: string; actor: Role | 'aluno' | 'sistema'; at: string; action: string; target: string; before?: string; after?: string; reason?: string };
export type Incident = { id: string; enrollmentId: string; reason: string; createdAt: string; decision?: 'ARQUIVADA' | 'ENCAMINHADA'; resolution?: string };
export type OnlineAccess = { id: string; accountId?: string; courseId: string; code: string; completed: string[]; lastLessonId?: string };
export type PlaybackDevice = { id: string; accountId: string; courseId: string; deviceId: string; name: string; at: string; revoked: boolean };
export type LocalData = {
  version: 1; session: string | null; staff: StaffSession | null; accounts: Account[]; carts: Record<string, CartItem[]>;
  groups: Group[]; events: LocalEvent[]; orders: LocalOrder[]; enrollments: Enrollment[]; tickets: Ticket[];
  terms: Term[]; quotaRequests: QuotaRequest[]; notices: Notice[]; audit: Audit[]; incidents: Incident[];
  onlineAccess: OnlineAccess[]; devices: PlaybackDevice[];
  recovery: Array<{ accountId: string; code: string; until: string }>;
  templates?: Record<string, { title: string; text: string }>;
};
