import type { Audit, LocalData } from './types';

export const auditCategories = {
  ingressos: 'Ingressos e cotas',
  pagamentos: 'Pedidos e pagamentos',
  acessos: 'Acessos e vínculos',
  cadastros: 'Cadastros e matrículas',
  frequencia: 'Presenças e aulas',
  acompanhamento: 'Acompanhamento',
  termos: 'Termos',
  formatura: 'Formaturas',
  catalogo: 'Catálogo',
  mesas: 'Mesas e reservas',
  mensagens: 'Mensagens',
  configuracoes: 'Configurações',
  outros: 'Outras operações'
} as const;

const categoriesByAction = {
  'Cota atribuída': 'ingressos',
  'Baixa solicitada': 'ingressos',
  'Solicitação de baixa atualizada': 'ingressos',
  'Baixa manual': 'ingressos',
  'Entrada registrada': 'ingressos',
  'Compromisso de ingressos ajustado': 'ingressos',
  'Ingressos emitidos': 'ingressos',
  'Pedido criado': 'pagamentos',
  'Pedido atualizado': 'pagamentos',
  'Pagamento simulado confirmado': 'pagamentos',
  'Reserva reaberta': 'pagamentos',
  'Lançamento registrado': 'pagamentos',
  'Lançamento excluído': 'pagamentos',
  'Convite de vínculo gerado': 'acessos',
  'Matrícula vinculada': 'acessos',
  'Caixa de recuperação simulada consultada': 'acessos',
  'Acesso ao curso liberado': 'acessos',
  'Acesso ao curso revogado': 'acessos',
  'Conta cadastrada': 'cadastros',
  'Matrícula criada': 'cadastros',
  'Inscrição feita pela equipe': 'cadastros',
  'Aula aberta': 'frequencia',
  'Aula encerrada': 'frequencia',
  'Frequência registrada': 'frequencia',
  'Situação do aluno alterada': 'acompanhamento',
  'Nota de acompanhamento registrada': 'acompanhamento',
  'Ocorrência aberta': 'acompanhamento',
  'Ocorrência revisada': 'acompanhamento',
  'Termo aceito': 'termos',
  'Termo publicado': 'termos',
  'Certificado emitido': 'formatura',
  'Evento salvo': 'catalogo',
  'Mesa cadastrada': 'mesas',
  'Mesa atualizada': 'mesas',
  'Mesa reservada': 'mesas',
  'Reserva de mesa cancelada': 'mesas',
  'Turma salva': 'catalogo',
  'Turma arquivada': 'catalogo',
  'Turma reativada': 'catalogo',
  'Produto salvo': 'catalogo',
  'Fila local processada': 'mensagens',
  'Atendimento assumido': 'mensagens',
  'Atendimento transferido': 'mensagens',
  'Atendimento encerrado': 'mensagens',
  'Contato salvo': 'mensagens',
  'Usuário criado': 'configuracoes',
  'Usuário atualizado': 'configuracoes',
  'Senha de usuário redefinida': 'configuracoes',
  'Perfil de acesso salvo': 'configuracoes',
  'Perfil de acesso excluído': 'configuracoes',
  'Perfil da empresa salvo': 'configuracoes',
  'Conteúdo do site salvo': 'configuracoes'
} satisfies Record<string, keyof typeof auditCategories>;

type AuditAction = keyof typeof categoriesByAction;

export function auditCategory(action: string): keyof typeof auditCategories {
  return Object.hasOwn(categoriesByAction, action) ? categoriesByAction[action as AuditAction] : 'outros';
}

export function audit(data: LocalData, actor: Audit['actor'], action: AuditAction, target: string, changes: Pick<Audit, 'before' | 'after' | 'reason'> = {}) {
  data.audit.unshift({ id: crypto.randomUUID(), at: new Date().toISOString(), actor, action, target, ...changes, ...(data.staff?.name && actor !== 'aluno' && actor !== 'sistema' ? { by: data.staff.name } : {}) });
}
