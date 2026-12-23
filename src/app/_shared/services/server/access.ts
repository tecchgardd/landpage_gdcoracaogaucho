import { LocalError } from '../local/mode';
import type { LocalData } from '../local/types';
import { canAccessAdminSection, type AdminSectionKey } from '../local/adminSections';
import { profileOf } from '../local/workflow';

// Barreira das operações de escrita (POST /api/painel/comandos/<nome>), verificada no servidor ANTES da regra:
// cada operação tem um nível de acesso fixo. As regras ainda conferem perfil e dono do registro por dentro.
export type Access = 'publico' | 'conta' | 'equipe' | 'bloqueado';

// Visitante sem login: só o carrinho e a recuperação de senha. O cadastro e o login têm rotas próprias
// (/api/customer-auth/sign-up e /api/auth/*), que criam a sessão do BetterAuth.
const publicCommands = new Set(['carrinho/adicionar', 'carrinho/editar', 'conta/recuperar-senha', 'conta/redefinir-senha']);
// Cliente ou aluno logado (a regra confere se o pedido, a inscrição ou o ingresso é dele).
const accountCommands = new Set([
  'conta/perfil', 'conta/trocar-senha', 'cotas/solicitar-baixa', 'formatura/dados', 'inscricoes/reservar', 'inscricoes/vincular',
  'pedidos/criar', 'pagamentos/escolher-forma', 'pagamentos/simular', 'pagamentos/reabrir', 'termos/recusar'
]);
// Demonstração e sessão: no modo servidor, entrar e sair passam pelo BetterAuth.
const blockedCommands = new Set([
  'conta/cadastrar', 'conta/entrar', 'conta/entrar-demonstracao', 'conta/sair', 'equipe/entrar', 'equipe/entrar-demonstracao', 'equipe/sair', 'mensagens/simular-recebida',
  // No servidor a assinatura do termo vai por POST /api/termos/assinar (PDF, armazenamento privado e registro de IP).
  'termos/aceitar',
  // Aceite por link (token e código só na memória da requisição): POST /api/termos/solicitacoes e /api/termos/aceite.
  'termos/solicitar', 'termos/aceite-abrir', 'termos/aceite-codigo', 'termos/aceite-confirmar', 'termos/aceite-recusar',
  // Termo físico: o arquivo vai por POST /api/termos/fisico.
  'termos/anexar-fisico',
  // Convite de acesso do cliente (token só na memória da requisição): POST /api/clientes/convite.
  'clientes/convite', 'clientes/convite-abrir', 'clientes/convite-aceitar',
  // TASK 02 (RN04.04): ingressos só saem pela entrega individual com assinatura (ingressos/entregar). As entregas em
  // lote e a entrega sem assinatura ficam fechadas no servidor.
  'cotas/entregar', 'cotas/gerar-turma'
]);

const commandSections: Record<string, readonly AdminSectionKey[]> = {
  'alunos': ['alunos', 'inscricoes'],
  'aulas': ['check-in'],
  'avisos': ['automacoes'],
  'clientes': ['clientes'],
  // Formulário compartilhado: o cliente também é cadastrado (e vira aluno) em Alunos e em Inscrições.
  'clientes/salvar': ['clientes', 'alunos', 'inscricoes'],
  'clientes/tornar-aluno': ['clientes', 'alunos', 'inscricoes'],
  'configuracoes/certificado': ['configuracoes/certificado'],
  'configuracoes/mensagens': ['configuracoes/mensagens'],
  // Gestão de mensagens: automações, disparos e configurações gerais da comunicação (permissões finas em messagePermissions).
  'automacoes': ['configuracoes/mensagens'],
  'campanhas': ['configuracoes/mensagens'],
  'comunicacao': ['configuracoes/mensagens', 'automacoes'],
  'cotas': ['solicitacoes-baixa'],
  'crachas': ['crachas'],
  'empresa': ['configuracoes/empresa'],
  'eventos': ['eventos'],
  'financeiro': ['financeiro/lancamentos'],
  'formatura': ['formaturas'],
  'ingressos': ['check-in', 'eventos/ingressos'],
  'inscricoes': ['alunos'],
  'inscricoes/cadastrar-equipe': ['inscricoes'],
  'inscricoes/editar': ['inscricoes', 'alunos'],
  'inscricoes/cancelar': ['inscricoes', 'alunos'],
  // Lista de espera (waitlist.ts): na aba Em espera das Inscrições e na ficha do aluno.
  'inscricoes/espera-incluir': ['inscricoes', 'alunos'],
  'inscricoes/espera-retirar': ['inscricoes', 'alunos'],
  'inscricoes/reintegrar': ['inscricoes', 'alunos'],
  // Cortesia (indicação etc.): na inscrição, na ficha do aluno e no editor de ingressos; a regra exige Financeiro.
  'inscricoes/cortesia': ['inscricoes', 'alunos', 'solicitacoes-baixa'],
  'inscricoes/cortesia-retirar': ['inscricoes', 'alunos', 'solicitacoes-baixa'],
  'cotas/cortesia': ['solicitacoes-baixa', 'alunos', 'inscricoes'],
  'cotas/cortesia-desfazer': ['solicitacoes-baixa', 'alunos', 'inscricoes'],
  'inscricoes/importar': ['inscricoes'],
  'inscricoes/contato': ['alunos', 'solicitacoes-baixa'],
  'inscricoes/liberar-fora-do-prazo': ['inscricoes'],
  'loja': ['loja/produtos', 'loja/estoque'],
  'loja/entrega': ['loja/pedidos'],
  'mensagens': ['automacoes'],
  'mensagens/excluir-fila': ['configuracoes/mensagens'],
  'mensagens/registrar-envio': ['clientes', 'alunos', 'inscricoes', 'termos', 'financeiro', 'solicitacoes-baixa', 'formaturas'],
  'mesas': ['eventos/mesas'],
  // Ocorrências agora ficam em Alunos (TASK 02, RN08).
  'ocorrencias': ['alunos', 'termos'],
  'excecoes': ['alunos'],
  'ingressos/entregar': ['alunos', 'check-in', 'solicitacoes-baixa'],
  // O recibo assinado depois (ingressos vinculados sem assinatura) regulariza o bloqueio: mesmas telas da entrega.
  'cotas/assinar-recebimento': ['alunos', 'check-in', 'solicitacoes-baixa'],
  'ingressos/desvincular': ['solicitacoes-baixa'],
  // Consulta e resgate na tela de Ingressos (a regra exige Financeiro); a portaria só valida.
  'ingressos/resgatar': ['eventos/ingressos', 'solicitacoes-baixa'],
  'ingressos/transferir': ['eventos/ingressos', 'solicitacoes-baixa'],
  'pagamentos/baixa': ['financeiro'],
  'pendencias': ['alunos'],
  'pagamentos/link': ['inscricoes', 'financeiro'],
  'perfis': ['configuracoes/perfis'],
  'site': ['configuracoes/site'],
  'suporte': ['clientes'],
  'termos': ['termos'],
  'termos/publicar': ['configuracoes/termo'],
  'turmas': ['turmas'],
  'turmas/combinado-ingressos': ['turmas', 'solicitacoes-baixa'],
  'usuarios': ['configuracoes/usuarios']
};

export function accessOf(name: string): Access {
  if (blockedCommands.has(name)) return 'bloqueado';
  if (publicCommands.has(name)) return 'publico';
  if (accountCommands.has(name)) return 'conta';
  return 'equipe';
}

export function guardCommand(name: string, data: LocalData) {
  const access = accessOf(name);
  if (access === 'bloqueado') throw new LocalError('Operação indisponível.', 404);
  if (access === 'conta' && !data.session) throw new LocalError('Entre na sua conta para continuar.', data.staff ? 403 : 401);
  if (access === 'equipe') {
    if (!data.staff) throw data.session ? new LocalError('Seu perfil não tem acesso a esta operação.', 403) : new LocalError('Entre no painel para continuar.', 401);
    if (data.staff.mustChangePassword && name !== 'equipe/trocar-senha') throw new LocalError('Troque a senha temporária antes de continuar.', 403, 'TROCA_SENHA');
    const profile = profileOf(data);
    const sections = commandSections[name] ?? commandSections[name.split('/')[0]];
    if (profile?.sections !== undefined && sections && !sections.some(key => canAccessAdminSection(profile, key))) throw new LocalError('Seu perfil não tem acesso a esta operação.', 403);
  }
}
