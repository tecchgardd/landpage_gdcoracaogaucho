export const adminModuleRelease: Record<'loja' | 'mensagens' | 'financeiro', boolean> = { loja: false, mensagens: false, financeiro: process.env.NEXT_PUBLIC_FINANCE_ENABLED === 'true' };

export function pendingAdminModule(section: string) {
  const root = section.split('/')[0];
  if (root === 'loja' && !adminModuleRelease.loja) return { key: 'loja', title: 'Loja' };
  if (['automacoes', 'atendimento', 'mensagens'].includes(root) && !adminModuleRelease.mensagens) return { key: 'automacoes', title: 'Mensagens' };
  if (root === 'financeiro' && !adminModuleRelease.financeiro) return { key: 'financeiro', title: 'Financeiro' };
  return null;
}
