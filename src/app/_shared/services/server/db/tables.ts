import type { Account, Audit, Benefit, Certificate, Enrollment, Group, LedgerEntry, LocalData, LocalEvent, LocalOrder, LocalProduct, Notice, StockMovement, Student, Ticket } from '../../local/types';

// Mapa entre as coleções do domínio (LocalData) e as tabelas do banco (modelos do prisma/schema.prisma). `columns`
// alimenta as colunas de busca e relacionamento; o registro inteiro vai em `dados`. `newestFirst`: a lista guarda o
// mais novo primeiro (unshift). A ordem da lista é a ordem de gravação: tabelas referenciadas vêm antes.
type Any = Record<string, unknown>;
export const models: Record<string, string> = {
  contas: 'conta', alunos: 'aluno', turmas: 'turma', eventos: 'evento', pedidos: 'pedido', inscricoes: 'inscricao', ingressos: 'ingresso',
  mesas: 'mesa', lancamentos: 'lancamento', perfis_acesso: 'perfilAcesso', usuarios_equipe: 'usuarioEquipe', termos: 'termo',
  solicitacoes_baixa: 'solicitacaoBaixa', avisos: 'aviso', auditoria: 'auditoria', ocorrencias: 'ocorrencia', acessos_online: 'acessoOnline',
  aparelhos: 'aparelho', recuperacoes_senha: 'recuperacaoSenha', liberacoes_inscricao: 'liberacaoInscricao', beneficios: 'beneficio',
  certificados: 'certificado', produtos: 'produto', movimentos_estoque: 'movimentoEstoque', contatos: 'contato', conversas: 'conversa', carrinhos: 'carrinho', configuracoes: 'configuracao'
};
// Tabelas com chave inteira (o snapshot guarda as chaves como texto).
export const intIdTables = new Set(['turmas', 'eventos', 'pedidos', 'termos']);
// A senha nunca vai para `dados`: o hash fica em neon_auth.account (Better Auth).
// Ingresso devolvido ou cancelado sem uso na portaria grava numero nulo: o número fica livre no índice único
// (evento_id, numero) e segue no histórico em `dados` (mesma regra de holdsNumber, local/tickets.ts).
const withoutPassword = <T extends { password?: unknown }>(row: T) => { const { password, ...rest } = row; void password; return rest; };
export type TableSpec = {
  table: string; idColumn?: string; newestFirst?: boolean;
  read: (data: LocalData) => Array<{ id: string | number; value: unknown; columns?: Any }>;
  write: (data: LocalData, rows: Array<{ id: string; value: unknown }>) => void;
};

const iso = (value?: string) => value && Number.isFinite(Date.parse(value)) ? new Date(value).toISOString() : null;
const day = (value?: string) => value && /^\d{4}-\d{2}-\d{2}/.test(value) ? new Date(`${value.slice(0, 10)}T00:00:00Z`) : null;
function list<T>(table: string, key: keyof LocalData, id: (row: T) => string | number, columns?: (row: T) => Any, newestFirst = false, value: (row: T) => unknown = row => row): TableSpec {
  return {
    table, newestFirst,
    read: data => ((data[key] as T[] | undefined) ?? []).map(row => ({ id: id(row), value: value(row), columns: columns?.(row) })),
    write: (data, rows) => { (data as unknown as Any)[key] = rows.map(row => row.value); }
  };
}

export const tableSpecs: TableSpec[] = [
  list<Account>('contas', 'accounts', row => row.id, row => ({ email: row.profile.email || null, cpf: row.profile.cpf || null, usuario: row.username?.toLowerCase() || null, troca_senha: Boolean(row.mustChangePassword) }), false, withoutPassword),
  list<Student>('alunos', 'students', row => row.id, row => ({ cpf: row.cpf, nome: row.name, email: row.email || null, telefone: row.phone || null, conta_id: row.accountId ?? null })),
  list<Group>('turmas', 'groups', row => row.id, row => ({ slug: row.slug, titulo: row.title, cidade: row.city, status: row.status })),
  list<LocalEvent>('eventos', 'events', row => row.id, row => ({ slug: row.slug, titulo: row.title, status: row.status, data: iso(row.date) })),
  list<LocalOrder>('pedidos', 'orders', row => row.id, row => ({ conta_id: row.accountId || null, status: row.status, total: row.total ?? 0, turma_id: row.participants?.length ? row.items[0]?.eventId ?? null : null })),
  list<Enrollment>('inscricoes', 'enrollments', row => row.id, row => ({ turma_id: row.groupId, aluno_id: row.studentId ?? null, pedido_id: row.orderId || null, conta_id: row.accountId ?? null, status: row.status })),
  list<Ticket>('ingressos', 'tickets', row => row.code, row => ({ evento_id: row.eventId, numero: row.finance !== 'CANCELADO' || row.access === 'UTILIZADO' ? row.number ?? null : null, inscricao_id: row.enrollmentId ?? null, pedido_id: row.orderId ?? null, financeiro: row.finance, acesso: row.access, tipo: row.kind ?? null })),
  list<{ id: string; eventId: number }>('mesas', 'eventTables', row => row.id, row => ({ evento_id: row.eventId })),
  list<LedgerEntry>('lancamentos', 'ledger', row => row.id, row => ({ tipo: row.kind, valor: row.amount ?? 0, data: day(row.date) })),
  list<{ id: string }>('perfis_acesso', 'accessProfiles', row => row.id),
  list<{ id: string; email: string; active: boolean; password?: unknown }>('usuarios_equipe', 'staffUsers', row => row.id, row => ({ email: row.email.toLowerCase(), ativo: row.active }), false, withoutPassword),
  list<{ version: number }>('termos', 'terms', row => row.version),
  list<{ id: string; enrollmentId: string; status: string }>('solicitacoes_baixa', 'quotaRequests', row => row.id, row => ({ inscricao_id: row.enrollmentId, status: row.status })),
  list<Notice>('avisos', 'notices', row => row.key, row => ({ inscricao_id: row.enrollmentId ?? null, status: row.status, agendado_para: iso(row.at) }), true),
  list<Audit>('auditoria', 'audit', row => row.id, row => ({ acao: row.action, alvo: row.target, ator: row.actor, em: iso(row.at) ?? new Date().toISOString() }), true),
  list<{ id: string; enrollmentId: string }>('ocorrencias', 'incidents', row => row.id, row => ({ inscricao_id: row.enrollmentId })),
  list<{ id: string; accountId?: string }>('acessos_online', 'onlineAccess', row => row.id, row => ({ conta_id: row.accountId ?? null })),
  list<{ id: string; accountId: string }>('aparelhos', 'devices', row => row.id, row => ({ conta_id: row.accountId })),
  list<{ code: string; accountId: string; until: string }>('recuperacoes_senha', 'recovery', row => row.code, row => ({ conta_id: row.accountId, expira_em: iso(row.until) })),
  list<{ token: string; groupId: number; until: string }>('liberacoes_inscricao', 'signupReleases', row => row.token, row => ({ turma_id: row.groupId, expira_em: iso(row.until) })),
  list<Benefit>('beneficios', 'benefits', row => row.id, row => ({ inscricao_id: row.enrollmentId, status: row.status })),
  list<Certificate>('certificados', 'certificates', row => row.id, row => ({ codigo: row.code || null, turma_id: row.groupId, inscricao_id: row.enrollmentId || null, tipo: row.kind })),
  list<LocalProduct>('produtos', 'products', row => row.id, row => ({ slug: row.slug, titulo: row.title, status: row.status ?? 'PUBLICADO', arquivado: Boolean(row.archived) })),
  list<StockMovement>('movimentos_estoque', 'stockMovements', row => row.id, row => ({ produto_id: row.productId, tipo: row.kind, em: iso(row.at) ?? new Date().toISOString() }), true),
  {
    table: 'contatos',
    read: data => (data.inbox?.contacts ?? []).map(row => ({ id: row.id, value: row })),
    write: (data, rows) => { if (rows.length) (data.inbox ??= { contacts: [], conversations: [] }).contacts = rows.map(row => row.value) as NonNullable<LocalData['inbox']>['contacts']; }
  },
  {
    table: 'conversas',
    read: data => (data.inbox?.conversations ?? []).map(row => ({ id: row.id, value: row, columns: { contato_id: row.contactId, status: row.status } })),
    write: (data, rows) => { if (rows.length) (data.inbox ??= { contacts: [], conversations: [] }).conversations = rows.map(row => row.value) as NonNullable<LocalData['inbox']>['conversations']; }
  },
  {
    table: 'carrinhos',
    read: data => Object.entries(data.carts ?? {}).filter(([, items]) => items.length).map(([id, items]) => ({ id, value: items })),
    write: (data, rows) => { data.carts = Object.fromEntries(rows.map(row => [row.id, row.value])) as LocalData['carts']; }
  },
  {
    table: 'configuracoes', idColumn: 'chave',
    read: data => ([['empresa', data.company], ['site', data.siteContent], ['produto', data.product], ['certificado', data.certificateTemplate], ['modelos-mensagem', data.messageTemplates], ['mensagens', data.inbox ? true : undefined], ['automacoes', data.automations], ['campanhas', data.campaigns], ['comunicacao', data.commSettings]] as const)
      .filter(([, value]) => value !== undefined).map(([id, value]) => ({ id, value })),
    write: (data, rows) => {
      const value = (key: string) => rows.find(row => row.id === key)?.value as never;
      data.company = value('empresa'); data.siteContent = value('site'); data.product = value('produto'); data.certificateTemplate = value('certificado'); data.messageTemplates = value('modelos-mensagem');
      data.automations = value('automacoes'); data.campaigns = value('campanhas'); data.commSettings = value('comunicacao');
      if (value('mensagens')) data.inbox ??= { contacts: [], conversations: [] };
    }
  }
];

export function emptyState(): LocalData {
  return {
    version: 1, session: null, staff: null, accounts: [], carts: {}, groups: [], events: [], orders: [], enrollments: [], tickets: [],
    eventTables: [], ledger: [], accessProfiles: [], staffUsers: [], terms: [], quotaRequests: [], notices: [], audit: [], incidents: [],
    onlineAccess: [], devices: [], recovery: [], signupReleases: [], students: [], benefits: [], certificates: []
  };
}
