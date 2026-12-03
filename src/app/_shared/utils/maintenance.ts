export const MAINTENANCE_PATH = '/manutencao';
export type MaintenanceArea = 'loja' | 'aluno';

export function maintenanceEnabled(area: MaintenanceArea) {
  const flag = area === 'loja' ? process.env.MAINTENANCE_STORE : process.env.MAINTENANCE_STUDENT;
  return flag === 'true' || (flag !== 'false' && process.env.NODE_ENV === 'production');
}
