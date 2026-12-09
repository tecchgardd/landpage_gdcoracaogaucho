import { LocalError } from '../../local/mode';
import type { LocalData } from '../../local/types';
import { grantsOf, profileOf, requireStaff } from '../../local/workflow';
import type { MediaPurpose } from '../../media/policy';
import { canAccessAdminSection } from '../../local/adminSections';

export const canManageStaffPhotos = (data: LocalData) => !data.staff?.mustChangePassword && canAccessAdminSection(profileOf(data), 'configuracoes/usuarios');

// Cada colaborador envia a própria foto pelo Meu perfil (o comando equipe/perfil só aceita o envio feito por ele).
export const canUploadOwnStaffPhoto = (data: LocalData) => Boolean(data.staff?.userId && !data.staff.mustChangePassword && profileOf(data));

export function canReadStaffPhoto(data: LocalData, url: string) {
  return Boolean(!data.staff?.mustChangePassword && profileOf(data) &&
    (canManageStaffPhotos(data) || data.staffUsers?.some(user => user.id === data.staff?.userId && user.photo === url)));
}

export function authorizeMedia(data: LocalData, purpose?: MediaPurpose) {
  if (!data.staff) throw new LocalError('Entre no painel para enviar arquivos.', data.session ? 403 : 401);
  const grants = grantsOf(data);
  const capability = purpose ? purpose === 'catalogo' ? 'catalogo' : 'configuracoes' : grants.includes('configuracoes') ? 'configuracoes' : 'catalogo';
  requireStaff(data, capability);
  if (purpose === 'equipe' && !canManageStaffPhotos(data)) throw new LocalError('Seu perfil não pode enviar fotos da equipe.', 403);
  return grants;
}
