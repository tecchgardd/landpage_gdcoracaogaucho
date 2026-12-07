import { LocalError } from '../local/mode';
import type { LocalData } from '../local/types';

// Barreira das operações de escrita (POST /api/painel/comandos/<nome>), verificada no servidor ANTES da regra:
// cada operação tem um nível de acesso fixo. As regras ainda conferem perfil e dono do registro por dentro.
export type Access = 'publico' | 'conta' | 'equipe' | 'bloqueado';

// Visitante sem login: só o carrinho e a recuperação de senha. O cadastro e o login têm rotas próprias
// (/api/customer-auth/sign-up e /api/auth/*), que criam a sessão do BetterAuth.
const publicCommands = new Set(['carrinho/adicionar', 'carrinho/editar', 'conta/recuperar-senha', 'conta/redefinir-senha']);
// Cliente ou aluno logado (a regra confere se o pedido, a inscrição ou o ingresso é dele).
const accountCommands = new Set([
  'conta/perfil', 'conta/trocar-senha', 'cotas/solicitar-baixa', 'formatura/dados', 'inscricoes/reservar', 'inscricoes/vincular',
  'pedidos/criar', 'pagamentos/escolher-forma', 'pagamentos/simular', 'pagamentos/reabrir', 'termos/aceitar'
]);
// Demonstração e sessão: no modo servidor, entrar e sair passam pelo BetterAuth.
const blockedCommands = new Set([
  'conta/cadastrar', 'conta/entrar', 'conta/entrar-demonstracao', 'conta/sair', 'equipe/entrar', 'equipe/entrar-demonstracao', 'equipe/sair', 'mensagens/simular-recebida'
]);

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
  }
}
