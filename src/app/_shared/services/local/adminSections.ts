import type { AccessProfile, Capability } from './types';

export const adminMenuLabels = { curso: 'Curso', eventos: 'Eventos', financas: 'Financeiro', loja: 'Loja', config: 'Configurações' } as const;
export type AdminMenu = keyof typeof adminMenuLabels;

export const adminSections = [
  { key: '', title: 'Visão geral', subtitle: 'Como estão as turmas, os alunos e as pendências da equipe.', grants: [] },
  { key: 'clientes', title: 'Clientes', subtitle: 'Cadastro único da pessoa: dados pessoais, endereço e o usuário e senha do site. Daqui ela vira aluno, compra ingressos e cursos.', grants: ['clientes', 'alunos'] },
  { key: 'turmas', title: 'Cadastro de turmas', subtitle: 'Flyer, local, calendário, vagas e valor da inscrição de cada turma.', menu: 'curso', grants: ['catalogo'] },
  { key: 'inscricoes', title: 'Inscrições', subtitle: 'Inscreva alunos nas turmas, com pagamento avulso ou link, e envie a ficha de inscrição.', menu: 'curso', grants: ['alunos'] },
  { key: 'alunos', title: 'Alunos', subtitle: 'Clientes que fazem curso: par, padrinhos e a liberação da plataforma de cursos.', menu: 'curso', grants: ['alunos'] },
  { key: 'regularizacao', title: 'Regularização de alunos', subtitle: 'Alunos bloqueados ou com pendências nas suas turmas: motivos, faltas, termo, pagamentos e ingressos. Regularize e reative com justificativa.', menu: 'curso', grants: ['frequencia', 'alunos'] },
  { key: 'pendencias', title: 'Gestão de alunos e pendências', subtitle: 'Indicadores e filtros da situação de todos os alunos: pendências, bloqueios, regularizações e crachás aguardando liberação.', menu: 'curso', grants: ['alunos'] },
  { key: 'crachas', title: 'Crachás', subtitle: 'Carteirinha de cada aluno da turma, com o nome e o QR da presença para a chamada.', menu: 'curso', grants: ['alunos', 'frequencia'] },
  { key: 'termos', title: 'Termos', subtitle: 'Gere o termo por aluno ou por turma e registre quem assinou. Sem termo, nenhum ingresso é entregue.', menu: 'curso', grants: ['termos'] },
  { key: 'solicitacoes-baixa', title: 'Ingressos', subtitle: 'Ingressos de cada turma (10 ingressos para o compromisso de 7), baixas e benefícios por vendas.', menu: 'curso', grants: ['financeiro'] },
  { key: 'ocorrencias', title: 'Ocorrências', subtitle: 'Alunos com faltas, ingressos sem baixa e registros que pedem decisão da equipe.', menu: 'curso', grants: ['termos'] },
  { key: 'formaturas', title: 'Formaturas', subtitle: 'Certificados da turma inteira: um por aluno e um por casal de padrinhos.', menu: 'curso', grants: ['formatura'] },
  { key: 'check-in', title: 'Check-in', subtitle: 'Valide ingressos de eventos e registre a presença nas aulas.', grants: ['evento', 'frequencia'] },
  { key: 'eventos', title: 'Cadastro de eventos', subtitle: 'Cadastre bailes e eventos e configure a disponibilidade de ingressos.', menu: 'eventos', grants: ['catalogo'] },
  { key: 'eventos/ingressos', title: 'Ingressos', subtitle: 'Consulte, imprima e valide os ingressos de cada evento.', menu: 'eventos', grants: ['evento', 'financeiro'] },
  { key: 'eventos/mesas', title: 'Mesas e reservas', subtitle: 'Organize as mesas do evento e acompanhe as reservas.', menu: 'eventos', grants: ['catalogo'] },
  { key: 'financeiro/resumo', title: 'Resumo financeiro', subtitle: 'Vendas por atividade, crescimento, entradas, despesas e saldo por período.', menu: 'financas', grants: ['financeiro'] },
  { key: 'financeiro/lancamentos', title: 'Entradas e saídas', subtitle: 'Extrato, despesas e receitas por atividade, turma ou evento.', menu: 'financas', grants: ['financeiro'] },
  { key: 'financeiro', title: 'Pedidos e pagamentos', subtitle: 'Pedidos do site e confirmação de pagamentos.', menu: 'financas', grants: ['financeiro'] },
  { key: 'loja', title: 'Vendas da loja', subtitle: 'Faturamento, ticket médio, mais vendidos, valor em estoque e alertas.', menu: 'loja', grants: ['catalogo', 'financeiro'] },
  { key: 'loja/produtos', title: 'Produtos', subtitle: 'Cadastro, fotos, preço, variações, códigos e estoque mínimo.', menu: 'loja', grants: ['catalogo'] },
  { key: 'loja/estoque', title: 'Estoque', subtitle: 'Saldo por variação, entradas, saídas, contagem e alertas de estoque baixo.', menu: 'loja', grants: ['catalogo'] },
  { key: 'loja/pedidos', title: 'Pedidos da loja', subtitle: 'Pedidos com produtos: pagamento, separação e retirada.', menu: 'loja', grants: ['catalogo', 'financeiro'] },
  { key: 'automacoes', title: 'Mensagens', subtitle: 'Central de atendimento: WhatsApp, Instagram e chat do site.', grants: ['automacoes'] },
  { key: 'relatorios', title: 'Relatórios', subtitle: 'Exportações em Excel (CSV) e PDF por cidade, turma e período: alunos, presenças, termos, ingressos, pagamentos e formandos.', grants: ['alunos', 'frequencia', 'termos', 'financeiro', 'formatura'] },
  { key: 'acessos', title: 'Histórico e acessos', subtitle: 'Consulte as operações por categoria, responsável e período.', grants: ['auditoria'] },
  { key: 'configuracoes/usuarios', title: 'Usuários', subtitle: 'Quem pode entrar no painel, com qual perfil e senha.', menu: 'config', grants: ['configuracoes'] },
  { key: 'configuracoes/perfis', title: 'Perfis de acesso', subtitle: 'O que cada perfil pode ver e fazer no painel.', menu: 'config', grants: ['configuracoes'] },
  { key: 'configuracoes/empresa', title: 'Perfil da empresa', subtitle: 'Dados do grupo, contatos, redes sociais e logo.', menu: 'config', grants: ['configuracoes'] },
  { key: 'configuracoes/mensagens', title: 'Modelos de mensagem', subtitle: 'Textos dos avisos automáticos e das mensagens de WhatsApp e e-mail para alunos e clientes.', menu: 'config', grants: ['configuracoes'] },
  { key: 'configuracoes/termo', title: 'Termo de compromisso', subtitle: 'Texto do termo que os alunos aceitam. Publicar cria uma nova versão.', menu: 'config', grants: ['configuracoes', 'termos'] },
  { key: 'configuracoes/certificado', title: 'Modelo do certificado', subtitle: 'Arte, texto, assinatura e nome do aluno nos certificados de formatura.', menu: 'config', grants: ['configuracoes'] },
  { key: 'configuracoes/site', title: 'Configuração do site', subtitle: 'Textos e fotos da página inicial do site.', menu: 'config', grants: ['configuracoes'] },
] as const satisfies readonly { key: string; title: string; subtitle: string; menu?: AdminMenu; grants: readonly Capability[] }[];

export type AdminSection = typeof adminSections[number];
export type AdminSectionKey = AdminSection['key'];
export const accountAdminSections = ['configuracoes/usuarios', 'configuracoes/perfis'] as const;
const sectionKeys = new Set<string>(adminSections.map(section => section.key));
export const isAdminSectionKey = (value: unknown): value is AdminSectionKey => typeof value === 'string' && sectionKeys.has(value);

export function canAccessAdminSection(profile: AccessProfile | undefined, key: AdminSectionKey, grant?: Capability) {
  if (!profile) return false;
  if (key === '') return true;
  const required: readonly Capability[] = adminSections.find(section => section.key === key)?.grants ?? [];
  if (grant ? !profile.grants.includes(grant) : !required.some(item => profile.grants.includes(item))) return false;
  return profile.sections === undefined || profile.sections.includes(key) || (profile.id === 'admin' && accountAdminSections.some(section => section === key));
}

export const adminSectionKeys = (profile: AccessProfile | undefined) => adminSections.filter(section => section.key && canAccessAdminSection(profile, section.key)).map(section => section.key);

export function canManageAccessProfile(actor: AccessProfile | undefined, target: AccessProfile) {
  if (!actor) return false;
  if (actor.id === 'admin' || actor.sections === undefined) return true;
  return target.id !== 'admin' && target.grants.every(grant => actor.grants.includes(grant)) &&
    adminSectionKeys(target).every(key => canAccessAdminSection(actor, key));
}
