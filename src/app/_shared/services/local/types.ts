import type { OfficialDocument } from '../documents/layout';
import type { Profile, ValidatedItem } from '../account/meService';
import type { CartItem } from '../../components/providers/CartProvider';
import type { ImageFocus } from '../../utils/imageFocus';
import type { TicketHolder } from '../store/types';
import type { CompanyProfile, SiteContent } from '../site/siteContent';
import type { MessageTemplates } from './messages';
import type { TermValues } from '../documents/templates';
import type { AdminSectionKey } from './adminSections';

// Cadastro central da pessoa (cliente). username e mustChangePassword: acesso antigo criado pela equipe com senha temporária.
// Os campos abaixo de createdBy ficam no JSON de `contas.dados` (sem migration). Ver docs/business-rules/RN01-clientes.md.
export type Account = {
  id: string; profile: Profile; password?: { salt: string; digest: string }; username?: string; mustChangePassword?: boolean; createdBy?: string;
  origin?: ClientOrigin; createdAt?: string; updatedAt?: string; updatedBy?: string; notes?: string;
  // Cadastro provisório (importação antiga sem CPF ou WhatsApp): autorizado pela equipe, com os campos pendentes.
  provisional?: { fields: ClientPendingField[]; reason: string; by: string; at: string };
  archived?: { at: string; by: string; reason: string };
  access?: AccountAccess;
};
export type ClientOrigin = 'PAINEL' | 'SITE' | 'SOCIAL' | 'IMPORTACAO' | 'INSCRICAO' | 'LOJA';
export type ClientPendingField = 'nome' | 'cpf' | 'whatsapp';
// Convite de acesso: o banco guarda só o SHA-256 do token (o link existe só no e-mail).
export type ClientInvite = { hash: string; at: string; expiresAt: string; by: string; status: 'PENDENTE' | 'ENVIADO' | 'FALHOU'; error?: string; sentAt?: string; attempts: number };
export type AccountAccess = { invite?: ClientInvite; grantedAt?: string; disabled?: { at: string; by: string; reason: string }; lastLoginAt?: string };
export const clientPermissions = ['ver', 'cadastrar', 'editar', 'provisorio', 'acesso', 'aluno', 'cpf', 'arquivar', 'reativar', 'exportar'] as const;
export type ClientPermission = typeof clientPermissions[number];
// TASK 03 (RN14/RN12/RN13): operações da comunicação, por perfil. Sem a lista, valem as padrão (messagePermissionsOf).
export const messagePermissions = ['ver', 'responder', 'assumir', 'transferir', 'academico', 'campanha-criar', 'campanha-aprovar', 'campanha-cancelar', 'modelos', 'automacao-criar', 'automacao-pausar', 'integracoes', 'historico'] as const;
export type MessagePermission = typeof messagePermissions[number];
export type Participant = Pick<Profile, 'name' | 'cpf' | 'email' | 'phone' | 'cep' | 'address' | 'number' | 'complement' | 'neighborhood' | 'city' | 'state'> & {
  partner: string;
  sponsorOne: string;
  sponsorTwo: string;
};
export const staffRoles = ['admin', 'professor', 'financeiro', 'evento', 'suporte'] as const;
export type Role = typeof staffRoles[number];
// Usuários criados em Configurações entram com o perfil deles; `role` é a função que aparece no histórico.
export type StaffSession = { role: Role; expiresAt: number; userId?: string; profileId?: string; name?: string; mustChangePassword?: boolean };
export type Capability = 'catalogo' | 'frequencia' | 'financeiro' | 'evento' | 'alunos' | 'clientes' | 'formatura' | 'termos' | 'automacoes' | 'auditoria' | 'configuracoes';
export type Publication = 'RASCUNHO' | 'PUBLICADO' | 'ENCERRADO';
// Situação escolhida pela equipe. O status de publicação acompanha: preparação = RASCUNHO, inscrições/andamento = PUBLICADO, demais = ENCERRADO.
export type GroupStage = 'PREPARACAO' | 'INSCRICOES' | 'ANDAMENTO' | 'CONCLUIDA' | 'ENCERRADA' | 'CANCELADA';
export type Lesson = { id: string; date: string; status: 'AGENDADA' | 'ABERTA' | 'ENCERRADA'; openedAt?: string; closedAt?: string };
// Padrões do documento mestre: entrega 10, compromisso 7 (rules.quotaSize), ingresso R$ 40, cortesia a cada 10 pagos, 2 mesas.
export type GroupDetails = {
  teacher: string; address: string; weekday: string; time: string;
  initialTickets: number; ticketPrice: number; courtesyEvery: number; tableLimit: number;
  graduationDate?: string; graduationPlace?: string; archived?: boolean; stage?: GroupStage;
};
export type Group = {
  id: number; slug: string; title: string; city: string; place: string; description: string;
  program?: string;
  image?: string;
  // Enquadramento do flyer nos cartões recortados (loja, site e painel).
  imageFocus?: ImageFocus;
  price: number; capacity: number; status: Publication; lessons: Lesson[]; scheduleVersion: number;
  details?: GroupDetails;
  // Texto extra que vai no fim das mensagens de WhatsApp desta turma (o que levar, traje, endereço de referência).
  whatsappNote?: string;
  rules: {
    studentTicketsEnabled?: boolean;
    eventId: number; quotaSize: number; quotaLesson: number; graduationLesson: number;
    requireTerm: boolean; minimumAttendances: number; absenceAlert: number;
    minimumCertificateAttendances: number; ceremony: string;
    // Inscrições (site e painel) vão até o fim do dia desta aula. Sem valor, vale a 3ª.
    signupUntilLesson?: number;
    // Lembretes automáticos do termo ao encerrar as aulas 1 a 4 (padrão: ligados).
    termReminders?: boolean;
    // Legado: faltas seguidas não suspendem mais a inscrição (TASK 02, RN08.07). Mantido só para leitura dos dados antigos.
    consecutiveAbsenceLimit?: number;
    // O termo pendente segura a entrega dos ingressos e a impressão do crachá (padrão: sim), salvo autorização excepcional.
    termGates?: { delivery?: boolean; badge?: boolean };
    // Hora do prazo de acerto no dia do baile (Brasília). Sem valor, 17h.
    settlementHour?: number;
  };
};
export type LocalEvent = {
  id: number; slug: string; title: string; city: string; place: string; description: string;
  type?: 'BAILE' | 'EVENTO';
  program?: string;
  image?: string;
  price: number; capacity: number; date: string; status: Publication;
  // Texto extra no fim das mensagens de WhatsApp deste evento (traje, horário de entrada, estacionamento).
  whatsappNote?: string;
  // Planta do salão para o mapa das mesas (imagem enviada pelo painel); as mesas ficam posicionadas por cima.
  tableMap?: string;
  // Arte do ingresso: subtítulo na faixa do título, atração (conjunto musical) e destaques separados por "|".
  subtitle?: string; attraction?: string; highlights?: string;
  // Último número de ingresso emitido para o evento (services/local/tickets.ts). Só avança.
  ticketSeq?: number;
};
export type OrderStatus = 'PENDENTE' | 'PAGO' | 'FALHOU' | 'EXPIRADO' | 'CANCELADO' | 'ESTORNADO';
// Pagamento avulso registrado pela equipe (sem link de pagamento): o valor é recebido na hora.
export const staffPayments = ['PIX', 'DEBITO', 'CREDITO', 'DINHEIRO', 'TRANSFERENCIA', 'CORTESIA'] as const;
export type StaffPayment = typeof staffPayments[number];
// Pagamento recebido fora da plataforma, na baixa dos ingressos e na venda das mesas.
export const externalPayments = ['PIX', 'DINHEIRO', 'DEBITO', 'CREDITO', 'TRANSFERENCIA'] as const;
export type ExternalPayment = typeof externalPayments[number];
export const staffPaymentLabels: Record<StaffPayment, string> = { PIX: 'Pix', DEBITO: 'Cartão de débito', CREDITO: 'Cartão de crédito', DINHEIRO: 'Dinheiro', TRANSFERENCIA: 'Transferência', CORTESIA: 'Cortesia' };
export type LocalOrder = {
  refundedAt?: string;
  id: number; accountId: string; requestKey: string; createdAt: string; expiresAt: string; paidAt?: string;
  status: OrderStatus; method?: 'PIX' | 'CARTAO'; payment?: StaffPayment; items: ValidatedItem[]; total: number; participants?: Participant[];
  holders?: Record<string, TicketHolder[]>;
  // Pedido aberto pela equipe (inscrição com link ou avulsa) e inscrição fora do prazo.
  createdBy?: string; lateSignup?: boolean;
  // Anotação feita na reserva (ex.: coluna PAG da planilha): vira anotação da inscrição quando o pagamento entra.
  note?: { text: string; actor: Role; at: string };
  // Retirada dos produtos da loja e cobrança no gateway (Asaas).
  delivery?: OrderDelivery; gateway?: OrderGateway;
  // Cortesia da inscrição: motivo, valor original e quem autorizou; na indicação, quem indicou (cadastro ou só o nome).
  courtesy?: Courtesy;
  // Volta da lista de espera aproveitando a inscrição anterior (sem cobrança e sem ser cortesia).
  reused?: { enrollmentId: string; groupId: number; paid: boolean };
  // Inscrição pela equipe com "enviar na 1ª aula o link para completar o cadastro": passa para a inscrição na confirmação.
  accessInvite?: boolean;
};
export const courtesyReasons = ['INDICACAO', 'PROMOCAO', 'ADMINISTRATIVA', 'BENEFICIO', 'OUTRO'] as const;
export type CourtesyReason = typeof courtesyReasons[number];
export type Courtesy = { reason: CourtesyReason; note?: string; originalValue: number; by: string; at: string; referrer?: { name: string; studentId?: string; clientId?: string; enrollmentId?: string; pending?: boolean } };
// Cortesia do aluno inscrito: o que ficou isento, a regra (observação), quem foi indicado e, no histórico, a retirada.
export type EnrollmentCourtesy = { registration: boolean; tickets: boolean; reason: CourtesyReason; note: string; at: string; by: string; originalCommitment: number; beneficiaries: string[]; referred?: string; revokedAt?: string; revokedBy?: string; revokeReason?: string };
export type Attendance = { state: 'PRESENTE' | 'FALTA' | 'JUSTIFICADA'; at: string; actor: string; reason: string };
export type Term = { version: number; text: string; at: string };
// Assinatura eletrônica do termo: código de autenticação, hash do conteúdo lido e (no servidor) o hash do PDF
// definitivo. O registro completo (snapshot, IP, navegador, chaves privadas) fica na tabela termos_assinados; na
// demonstração local o snapshot e a imagem da assinatura ficam aqui mesmo.
// signature: imagem (data URL) só na demonstração local; no servidor ficam as chaves privadas do Cloudflare R2.
// electronic: aceite eletrônico (sem assinatura desenhada); o PDF traz o bloco de formalização eletrônica no lugar.
// physicalId: termo físico validado (o arquivo original fica preservado no registro do termo físico).
export type SignedTerm = { code: string; contentHash: string; pdfHash?: string; snapshot?: TermValues; signature?: string; signatureKey?: string; pdfKey?: string; electronic?: { identity: TermIdentity; at: string }; physicalId?: string };
// method: ASSINATURA (desenhada), ACEITE (eletrônico, sem desenho) ou FISICO (papel anexado e validado). Registros
// antigos sem method: PAPEL = físico, os demais = assinatura.
export type TermMethod = 'ASSINATURA' | 'ACEITE' | 'FISICO';
export type TermIdentity = 'SESSAO' | 'OTP_WHATSAPP' | 'OTP_EMAIL' | 'DOCUMENTO';
export type Acceptance = Term & { signer: string; signedAt: string; channel?: 'ONLINE' | 'PAPEL' | 'PRESENCIAL'; registeredBy?: string; document?: SignedTerm; method?: TermMethod; identity?: TermIdentity; requestId?: string };
// Solicitação de aceite remoto (link individual). O token e o código nunca são guardados: só o hash (SHA-256 do
// token, HMAC do código). Estado da solicitação separado do estado do termo e do envio da mensagem.
export type TermRequestStatus = 'CRIADA' | 'ENVIADA' | 'VISUALIZADA' | 'CONCLUIDA' | 'EXPIRADA' | 'REVOGADA' | 'FALHOU';
export type TermRequestChannel = 'WHATSAPP' | 'EMAIL' | 'LINK' | 'PRESENCIAL';
export type TermRequest = {
  id: string; channel: TermRequestChannel; to: string; tokenHash: string; version: number; status: TermRequestStatus;
  createdAt: string; createdBy: string; expiresAt: string; sentAt?: string; viewedAt?: string; completedAt?: string; revokedAt?: string; revokedBy?: string;
  reason?: string; failure?: string; outcome?: 'ACEITO' | 'RECUSADO'; reminder?: number;
  code?: { hash: string; channel: 'WHATSAPP' | 'EMAIL'; to: string; sentAt: string; expiresAt: string; attempts: number; verifiedAt?: string; consumedAt?: string };
};
// Termo assinado no papel e anexado: só libera depois de validado por quem tem a permissão Termos.
export type PhysicalTerm = {
  id: string; version: number; status: 'AGUARDANDO' | 'VALIDADO' | 'RECUSADO';
  file: { name: string; type: string; size: number; sha256: string; key?: string; dataUrl?: string };
  signedOn: string; uploadedAt: string; uploadedBy: string; note?: string; validatedAt?: string; validatedBy?: string; decision?: string;
};
export type TermRefusal = { version: number; at: string; reason: string; requestId?: string; via: 'LINK' | 'CONTA' };
// Prazo combinado pela equipe ao entregar a cota ou enviar o termo: lembretes (dias antes do prazo) e alertas.
export type DeadlinePlan = { dueAt: string; reminders: number[]; alertStudent: boolean; alertTeam: boolean; at: string; by: string };
export type Graduation = { certificateName: string; partner: string; sponsorOne: string; sponsorTwo: string };
export type Enrollment = {
  id: string; qr: string; groupId: number; orderId: number; accountId?: string; participant: Participant; joinedAt: string;
  status: 'ATIVA' | 'CANCELADA'; attendance: Record<string, Attendance>; terms: Acceptance[];
  claim?: { code: string; until: string };
  graduation?: Graduation;
  certificate?: Graduation & { code: string; issuedAt: string; operator: Role; course: string; ceremony: string };
  quotaIssued: boolean;
  // Liberação da equipe: termo e pagamentos pendentes deixam de restringir o aluno (continuam visíveis e saem sozinhos pela regra).
  release?: { at: string; by: string; justification: string };
  // Entrega dos ingressos feita pela equipe numa aula (ex.: devia ser na 4ª, saiu na 5ª), com a presença registrada junto.
  quotaLesson?: { lessonId: string; number: number; at: string; by: string };
  // Entrega da cota desfeita pela equipe: a entrega automática não refaz; a próxima entrega manual limpa.
  quotaCanceled?: { at: string; by: Role; reason: string };
  // Recibos de entrega dos ingressos: quem recebeu assina no painel (PNG do quadro) os ingressos entregues naquele momento.
  ticketReceipts?: TicketReceipt[];
  situation?: Situation;
  notes?: Array<{ id: string; at: string; actor: Role; text: string }>;
  commitment?: number;
  courtesy?: EnrollmentCourtesy;
  courtesyHistory?: EnrollmentCourtesy[];
  commitmentHistory?: Array<{ at: string; actor: Role; before: number; after: number; reason: string }>;
  studentId?: string;
  // Inscrição feita depois do prazo, com liberação da equipe.
  lateSignup?: boolean;
  quotaPlan?: DeadlinePlan & { quantity: number; price: number };
  termPlan?: DeadlinePlan & { version: number };
  // Assinatura online liberada pela equipe antes do fim da primeira aula.
  termOpenedAt?: string;
  termRequests?: TermRequest[];
  physicalTerms?: PhysicalTerm[];
  termRefusal?: TermRefusal;
  contacts?: Array<{ id: string; at: string; channel: 'WHATSAPP' | 'EMAIL' | 'TELEFONE' | 'PRESENCIAL'; reason: string; note: string; by: string }>;
  // Pendências independentes da inscrição (pendencies.ts): as automáticas e as abertas pela equipe, com histórico.
  pendencies?: Pendency[];
  // Crachás emitidos pelo servidor (crachas/emitir): quando e por quem.
  badges?: Array<{ at: string; by: string }>;
  // Registro do crachá, criado na confirmação da inscrição (o QR é o da inscrição); impressão e entrega são separadas.
  badge?: { id: string; createdAt: string };
  // Lembrete interno, criado e resolvido manualmente pela administração; imprimir não o remove.
  badgeReminder?: { reason: 'CORRECAO' | 'REIMPRESSAO'; note: string; at: string; by: string };
  // Condições da turma aceitas na confirmação: mudanças posteriores na turma não alteram estes valores.
  conditions?: EnrollmentConditions;
  // Autorizações excepcionais (nunca marcam o termo como assinado): escopo, justificativa, responsável e validade.
  exceptions?: ExceptionGrant[];
  // Cancelamento pela equipe (inscricoes/cancelar): sai da turma e libera a vaga; cliente, aluno e histórico ficam.
  canceled?: EnrollmentCancellation;
  // Lista de espera (waitlist.ts) e, na inscrição nova, de qual inscrição o aluno voltou.
  waitlist?: EnrollmentWaitlist;
  resumedFrom?: { enrollmentId: string; groupId: number; reused: boolean };
  // Na 1ª aula sai pelo WhatsApp o link individual para criar a senha e completar o cadastro (aviso acesso:, workflow.ts).
  accessInvite?: boolean;
};
export const cancelMotives = ['DESISTENCIA', 'TRANSFERENCIA', 'TRANCAMENTO', 'NAO_FORMADO', 'COORDENACAO'] as const;
export type CancelMotive = typeof cancelMotives[number];
// Lista de espera: quem saiu da turma (desistência, transferência, trancamento ou não formado) e pode voltar. A volta é uma
// inscrição nova numa turma, ligada à antiga; a cobrança é escolhida na hora (inclusive aproveitar a inscrição anterior).
export const waitMotives = ['DESISTENCIA', 'TRANSFERENCIA', 'TRANCAMENTO', 'NAO_FORMADO'] as const satisfies readonly CancelMotive[];
export type WaitMotive = typeof waitMotives[number];
export type EnrollmentWaitlist = { at: string; by: string; motive: WaitMotive; reason: string; closed?: { at: string; by: string; reason: string }; resumed?: { at: string; by: string; groupId: number; orderId: number; enrollmentId?: string; reused: boolean } };
export type EnrollmentCancellation = { at: string; by: string; actor: Role; motive: CancelMotive; reason: string; returned: string[]; keptPaid: string[] };
export type EnrollmentConditions = { at: string; price: number; termVersion?: number; eventId?: number; commitment: number; delivery: number; ticketPrice: number; deliveryLesson: number; courtesyEvery: number };
export const exceptionScopes = ['CRACHA', 'ENTREGA_INGRESSOS', 'AREA_ALUNO', 'ENTREGA_PENDENTE'] as const;
export type ExceptionScope = typeof exceptionScopes[number];
export type ExceptionGrant = { id: string; scope: ExceptionScope; reason: string; by: string; at: string; until?: string; usedAt?: string; revokedAt?: string; revokedBy?: string };
export const pendencyTypes = ['TERMO_NAO_ASSINADO', 'PAGAMENTO_INSCRICAO_PENDENTE', 'PAGAMENTO_EM_ATRASO', 'FALTAS_CONSECUTIVAS', 'INGRESSOS_PENDENTES', 'INGRESSOS_NAO_RECEBIDOS', 'DOCUMENTACAO_PENDENTE', 'CADASTRO_INCOMPLETO', 'BLOQUEIO_ADMINISTRATIVO', 'OUTROS'] as const;
export type PendencyType = typeof pendencyTypes[number];
// Restrições valem só do lado do aluno (a equipe nunca é barrada). INFORMATIVA só aparece; RESTRITIVA tira o QR da Área do
// Aluno e a entrega automática de ingressos; SUSPENSAO também fecha a Área do Aluno da inscrição e as compras e inscrições dele.
export type PendencyLevel = 'INFORMATIVA' | 'RESTRITIVA' | 'SUSPENSAO';
export type PendencyStatus = 'ABERTA' | 'EM_REGULARIZACAO' | 'RESOLVIDA' | 'CANCELADA';
export type PendencyEvent = { at: string; by: string; action: string; note?: string };
export type Pendency = {
  id: string; type: PendencyType; description: string; level: PendencyLevel; openedAt: string; origin: 'AUTOMATICA' | 'MANUAL'; openedBy: string;
  status: PendencyStatus; resolvedAt?: string; resolvedBy?: string; justification?: string; evidence?: string[];
  // Faltas seguidas: as aulas que abriram a suspensão.
  lessons?: string[];
  history: PendencyEvent[];
};
// Cadastro da pessoa (aluno). A inscrição liga o aluno a uma turma; a conta de acesso é opcional.
// clientId: cadastro do cliente (contas) de onde vêm os dados pessoais; accountId: acesso à plataforma liberado.
export type Student = Participant & { id: string; birthDate?: string; clientId?: string; accountId?: string; createdAt: string; updatedAt: string };
// Benefício por venda de ingressos da cota: a cada `courtesyEvery` ingressos pagos, a equipe decide cortesia ou mesa.
export type Benefit = { id: string; enrollmentId: string; groupId: number; milestone: number; paid: number; createdAt: string; status: 'PENDENTE' | 'CORTESIA' | 'MESA' | 'RECUSADO'; decidedAt?: string; decidedBy?: string; ticketCode?: string; note?: string };
export type Certificate = { id: string; code: string; kind: 'ALUNO' | 'PADRINHOS'; groupId: number; enrollmentId: string; names: string[]; course: string; issuedAt: string; operator: string };
export type CertificateTemplate = { background: string; title: string; studentText: string; sponsorText: string; signatureImage: string; signerName: string; signerRole: string; accent: string };
export const situations = ['INSCRITO', 'ATIVO', 'ACOMPANHAMENTO', 'DESISTENTE', 'TRANSFERIDO', 'TRANCADO', 'NAO_FORMADO', 'FORMADO'] as const;
export type Situation = typeof situations[number];
// Variação: `available` é a base do estoque (entradas e ajustes). Vendas pagas e reservas pendentes são descontadas
// na hora pelos pedidos (store.ts), então estorno e expiração devolvem o saldo sem gravar nada.
export type ProductVariant = { id: string; label: string; available: number; sku?: string; minimum?: number; price?: number };
export type LocalProduct = {
  id: string; slug: string; title: string; category: string; description: string; images: string[]; price: number; available: number;
  variants: ProductVariant[]; status?: Publication; compareAtPrice?: number; cost?: number; minimum?: number; archived?: boolean; createdAt?: string; updatedAt?: string;
  // Texto extra no fim da mensagem de WhatsApp do pedido (retirada, troca de tamanho).
  whatsappNote?: string;
};
export type StockMovementKind = 'ENTRADA' | 'SAIDA' | 'PERDA' | 'AJUSTE';
export type StockMovement = { id: string; productId: string; variantId: string; kind: StockMovementKind; quantity: number; balance: number; reason: string; actor: string; at: string };
export type DeliveryStatus = 'SEPARACAO' | 'PRONTO' | 'ENTREGUE';
export type OrderDelivery = { status: DeliveryStatus; history: Array<{ status: DeliveryStatus; at: string; actor: string; note?: string }> };
export type OrderGateway = { provider: 'ASAAS'; paymentId: string; billingType: 'PIX' | 'CREDIT_CARD' | 'UNDEFINED'; invoiceUrl: string; createdAt: string; status?: string; events?: string[]; previous?: string[] };
export type Ticket = {
  code: string; eventId: number; orderId?: number; enrollmentId?: string; accountId?: string;
  holder?: string; holderCpf?: string; price: number; finance: 'ABERTO' | 'RESERVADO' | 'PAGO' | 'CANCELADO';
  access: 'DISPONIVEL' | 'UTILIZADO' | 'INVALIDO'; usedAt?: string;
  // kind: COTA (entregue ao aluno), EXTRA (pedido a mais), CORTESIA (benefício). Ausente = venda do site.
  kind?: 'COTA' | 'EXTRA' | 'CORTESIA'; paidAt?: string;
  // Como a baixa foi paga (Pix, Dinheiro, Cartão de débito... ou Asaas · Pix), quando informado.
  paidWith?: string;
  // Cortesia lançada pela equipe (ingresso novo grátis ou ingresso em aberto isentado; price guarda o valor que tinha).
  courtesy?: { at: string; by: string; note: string; price?: number; kind?: 'COTA' | 'EXTRA' };
  // number: sequência do evento (001, 002...), igual para cotas e avulsos; o QR leva `code`, nunca o número.
  // Ingressos emitidos antes da numeração não têm number nem issuedAt.
  number?: number; issuedAt?: string;
  // PAPEL: bloco impresso já numerado, registrado pela equipe; entra na portaria pelo número digitado.
  origin?: 'PAPEL';
  // Ingresso devolvido, resgatado ou cancelado pela equipe (fica CANCELADO/INVALIDO; o número fica livre para outra entrega).
  // previous/paidAt: estava pago ao sair (o financeiro mostra a entrada na data da baixa e o estorno na data do cancelamento).
  closed?: { as: 'DEVOLVIDO' | 'CANCELADO'; at: string; by: string; reason?: string; previous?: 'PAGO'; paidAt?: string };
  // Ingresso recebido por transferência: de qual ingresso (código) e de quem veio o número.
  transfer?: { from: string; fromName: string; at: string; by: string; reason: string };
};
// Recibo de entrega (separado do termo): quem recebeu, os ingressos entregues e a assinatura. requestId: a tentativa
// do painel, para que repetir o envio (clique duplo, rede caiu) devolva o mesmo recibo em vez de entregar de novo.
export type TicketReceipt = { id: string; at: string; by: Role; byName?: string; signer: string; codes: string[]; numbers?: string; signature: string; requestId?: string; lessonId?: string };
// Reserva/venda da mesa (só pelo painel): a pagar (RESERVADA) ou paga (PAGA, com lançamento de entrada no Financeiro).
// Reservas antigas não têm status nem preço (contam como reservadas).
export type TableReservation = {
  id: string; name: string; guests: number; enrollmentId?: string; phone?: string; cpf?: string; note?: string;
  status?: 'RESERVADA' | 'PAGA'; price?: number; at?: string; by?: string;
  payment?: { method: LedgerMethod; at: string; by: string; ledgerId: string; detail?: string };
  // Link de pagamento da reserva (Asaas): a venda é confirmada pelo webhook (referência mesa-<id da reserva>).
  gateway?: OrderGateway;
};
// x/y: centro da mesa no mapa, em % da planta (0–100); price: valor da mesa (só o lugar, sem ingressos).
export type EventTable = { id: string; eventId: number; number: number; seats: number; reservation?: TableReservation; x?: number; y?: number; shape?: 'REDONDA' | 'QUADRADA'; price?: number };
export type QuotaRequest = {
  id: string; enrollmentId: string; codes: string[]; total: number; createdAt: string; expiresAt: string;
  status: 'NOVA' | 'EM_ANALISE' | 'LINK_ENVIADO' | 'PAGA' | 'REJEITADA' | 'EXPIRADA';
  evidence?: string; paidAt?: string; operator?: Role;
  // Link de pagamento gerado pela equipe (Asaas): a baixa vem pelo webhook (referência ingressos-<id>).
  gateway?: OrderGateway; createdBy?: string;
};
// Link do convite de acesso da 1ª aula: criado só na hora do envio do WhatsApp (convite novo, guardado como hash).
export const accessLinkMarker = '[link de acesso à plataforma]';
export const recoveryMarker = '[código de recuperação]';
export type Notice = {
  key: string; enrollmentId?: string; orderId?: number; accountId?: string; title: string; text: string; at: string;
  status: 'AGENDADA' | 'REGISTRADA' | 'CANCELADA'; calendar?: boolean;
  // Histórico do WhatsApp e avisos disponíveis para envio manual.
  // DISPENSADA: a pendência acabou antes da hora do envio (cota paga, termo aceito) ou a pessoa não tem WhatsApp válido.
  // deliveredAt/readAt: confirmações do aparelho do destinatário (webhook messages.update); ENVIADA = o provedor aceitou.
  // documents: PDFs individuais (ficha, comprovante) montados na hora do envio. termLink: o link individual do termo é criado na hora do envio.
  whatsapp?: { phone: string; status: 'PENDENTE' | 'ENVIANDO' | 'ENVIADA' | 'FALHOU' | 'DISPENSADA'; attempts: number; sentAt?: string; error?: string; externalId?: string; deliveredAt?: string; readAt?: string; retryAt?: string; documents?: OfficialDocument[]; termLink?: boolean };
  // E-mail automático (Gmail SMTP, modo servidor): o título é o assunto, o texto é o corpo e os documentos viram PDFs
  // anexos na hora do envio (guardados como foram gerados; saem do registro depois de enviados, ficam só os nomes).
  // AGENDADA: e-mail de automação ou disparo que só vira PENDENTE na hora, depois da revalidação. CANCELADA: deixou de valer.
  // secret: valor que só vai no e-mail, no lugar de recoveryMarker (código de recuperação de senha); sai do registro depois do envio.
  email?: { to: string; status: 'AGENDADA' | 'PENDENTE' | 'ENVIANDO' | 'ENVIADA' | 'FALHOU' | 'CANCELADA'; attempts: number; sentAt?: string; error?: string; documents?: OfficialDocument[]; files: string[]; secret?: string };
  // TASK 03: origem e vínculos do envio (uma só base de mensagens para automações, disparos e avisos do sistema).
  source?: 'AUTOMACAO' | 'CAMPANHA' | 'SISTEMA'; automationId?: string; campaignId?: string; version?: number; category?: CommCategory; reason?: string;
  // central: false = não aparece na Minha Conta (só WhatsApp/e-mail). ref: aula ou âncora que originou o envio.
  central?: false; ref?: { lessonId?: string; anchor?: string; repeat?: number }; by?: string; docs?: string[];
  history?: Array<{ at: string; status: string; note?: string }>;
};
export const commCategories = ['CLIENTES', 'INSCRICOES', 'CURSOS', 'PRESENCAS', 'INGRESSOS', 'TERMOS', 'OCORRENCIAS', 'FINANCEIRO', 'LOJA', 'EVENTOS', 'FORMATURAS', 'COMUNICADOS', 'ATENDIMENTO'] as const;
export type CommCategory = typeof commCategories[number];
export type CommChannel = 'WHATSAPP' | 'EMAIL' | 'CENTRAL';
export type CommSubject = 'INSCRICAO' | 'CLIENTE' | 'PEDIDO';
export type ConditionOp = 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'between' | 'filled' | 'pending' | 'done' | 'overdue';
export type Condition = { field: string; op: ConditionOp; value?: string | number; to?: string | number };
export type ConditionGroup = { mode: 'E' | 'OU'; items: Condition[] };
// Momento: logo após o evento, N minutos/horas/dias depois (ou antes da aula/evento/prazo, nas agendas), ou numa hora do dia.
export type CommTiming = { mode: 'IMEDIATO' | 'DEPOIS' | 'ANTES'; amount?: number; unit?: 'MINUTOS' | 'HORAS' | 'DIAS'; hour?: string };
export type Automation = {
  id: string; name: string; category: CommCategory; reason: string; description: string; event: string; lesson?: number | 'ENTREGA' | 'QUALQUER';
  conditions: ConditionGroup; groupIds?: number[]; channels: CommChannel[]; timing: CommTiming; repeat?: { everyHours: number; max: number };
  title: string; text: string; documents?: string[]; status: 'RASCUNHO' | 'ATIVA' | 'PAUSADA' | 'ARQUIVADA';
  version: number; versions?: Array<{ version: number; at: string; by: string; title: string; text: string }>;
  createdAt: string; createdBy: string; updatedAt?: string; activatedAt?: string; lastRunAt?: string; runs?: number; preset?: string;
};
export type CampaignAudience = { subject: CommSubject; groupIds: number[] | 'TODAS'; lessonNumber?: number; conditions: ConditionGroup; include?: string[]; exclude?: string[] };
export type Campaign = {
  id: string; name: string; category: CommCategory; reason: string; description?: string; audience: CampaignAudience; channels: CommChannel[];
  title: string; text: string; templateKey?: string; documents?: string[]; scheduleAt?: string; revalidate: boolean;
  status: 'RASCUNHO' | 'AGENDADA' | 'AGUARDANDO' | 'EM_ANDAMENTO' | 'PAUSADA' | 'CONCLUIDA' | 'CONCLUIDA_FALHAS' | 'CANCELADA' | 'ARQUIVADA';
  createdAt: string; createdBy: string; updatedAt?: string; approvedAt?: string; approvedBy?: string; total?: number; cancelReason?: string;
  log?: Array<{ at: string; by: string; action: string; note?: string }>;
};
// Configurações gerais da comunicação (o resto: credenciais só nas variáveis de ambiente do servidor).
export type CommSettings = {
  hours?: { start: string; end: string }; dailyLimit?: number; reminderGapHours?: number; maxAttempts?: number;
  pauseAutomations?: boolean; pauseCampaigns?: boolean; retentionDays?: number; testContacts?: string[];
  builtins?: Record<string, 'ATIVA' | 'PAUSADA'>; optOut?: string[];
  whatsappState?: { state: string; at: string; number?: string };
};
export type Audit = { id: string; actor: Role | 'aluno' | 'sistema'; at: string; action: string; target: string; before?: string; after?: string; reason?: string; by?: string };
export type Incident = { id: string; enrollmentId: string; reason: string; createdAt: string; decision?: 'ARQUIVADA' | 'ENCAMINHADA'; resolution?: string };
export type OnlineAccess = { id: string; accountId?: string; courseId: string; code: string; completed: string[]; lastLessonId?: string };
export type PlaybackDevice = { id: string; accountId: string; courseId: string; deviceId: string; name: string; at: string; revoked: boolean };
export const ledgerMethods = ['PIX', 'CARTAO', 'DINHEIRO', 'TRANSFERENCIA', 'OUTRO'] as const;
export type LedgerMethod = typeof ledgerMethods[number];
// Lançamento manual do financeiro (despesa ou receita fora do site). Excluir só marca `removed`, para manter o histórico.
export type LedgerEntry = {
  segment?: 'INSCRICOES' | 'INGRESSOS' | 'LOJA' | 'GERAL';
  id: string; kind: 'ENTRADA' | 'SAIDA'; category: string; description: string; amount: number; date: string;
  method: LedgerMethod; groupId?: number; eventId?: number; createdAt: string; actor: Role;
  removed?: { at: string; actor: Role; reason: string };
};
// clientPermissions: operações do módulo Clientes. Sem a lista, valem as padrão da permissão (ver clientPermissionsOf).
export type AccessProfile = { id: string; label: string; description: string; grants: Capability[]; sections?: AdminSectionKey[]; clientPermissions?: ClientPermission[]; messagePermissions?: MessagePermission[]; base: Role; builtIn?: boolean; removed?: boolean };
// groupIds: turmas sob responsabilidade (professor); vazio ou ausente = todas.
export type StaffUser = { groupIds?: number[]; id: string; name: string; email: string; cpf?: string; username?: string; photo?: string; profileId: string; active: boolean; password: { salt: string; digest: string }; createdAt: string; lastLoginAt?: string; mustChangePassword?: boolean };
export type { CompanyProfile, SiteContent } from '../site/siteContent';
export type InboxChannel = 'WHATSAPP' | 'INSTAGRAM' | 'SITE';
export type InboxQueue = 'GERAL' | 'CURSO' | 'BAILES' | 'FINANCEIRO' | 'LOJA';
// origin: quem gerou a mensagem enviada (automação, disparo, atendente, celular). status: confirmações do provedor (ENTREGUE/LIDA só com o retorno do aparelho).
// media: anexo recebido ou enviado (o arquivo fica no WhatsApp; a central baixa pela Evolution quando a equipe abre).
export type InboxMedia = { kind: 'image' | 'video' | 'audio' | 'document' | 'sticker'; mimetype?: string; fileName?: string; remoteJid?: string };
export type InboxMessage = { id: string; at: string; from: 'CONTATO' | 'EQUIPE' | 'SISTEMA' | 'NOTA'; text: string; author?: string; externalId?: string;
  origin?: 'AUTOMACAO' | 'CAMPANHA' | 'ATENDIMENTO' | 'CELULAR'; status?: 'ENVIADA' | 'ENTREGUE' | 'LIDA' | 'FALHOU'; media?: InboxMedia; noticeKey?: string };
// accountId: cadastro de cliente vinculado (pelo WhatsApp normalizado ou pela equipe, quando o telefone é compartilhado).
export type InboxContact = { id: string; name: string; phone?: string; email?: string; instagram?: string; instagramId?: string; tags: string[]; notes: string; createdAt: string; accountId?: string };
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
  // Legado: o produto único de antes da loja com catálogo. A loja usa `products`.
  product?: LocalProduct;
  products?: LocalProduct[]; stockMovements?: StockMovement[];
  // Liberações de inscrição fora do prazo: uso único, válidas por pouco tempo.
  signupReleases?: Array<{ token: string; groupId: number; until: string; by: string }>;
  students?: Student[]; benefits?: Benefit[]; certificates?: Certificate[]; certificateTemplate?: Partial<CertificateTemplate>;
  // Textos personalizados das mensagens (só o que difere do padrão de messages.ts).
  messageTemplates?: MessageTemplates;
  // TASK 03: automações criadas pela equipe, disparos manuais e configurações gerais da comunicação (tabela configuracoes).
  automations?: Automation[]; campaigns?: Campaign[]; commSettings?: CommSettings;
};
