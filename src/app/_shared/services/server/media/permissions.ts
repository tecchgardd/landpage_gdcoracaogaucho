import { LocalError } from '../../local/mode';
import type { LocalData } from '../../local/types';
import { grantsOf, requireStaff } from '../../local/workflow';
import type { MediaPurpose } from '../../media/policy';

export function authorizeMedia(data: LocalData, purpose?: MediaPurpose) {
  if (!data.staff) throw new LocalError('Entre no painel para enviar arquivos.', data.session ? 403 : 401);
  const grants = grantsOf(data);
  const capability = purpose ? purpose === 'catalogo' ? 'catalogo' : 'configuracoes' : grants.includes('configuracoes') ? 'configuracoes' : 'catalogo';
  requireStaff(data, capability);
  return grants;
}
