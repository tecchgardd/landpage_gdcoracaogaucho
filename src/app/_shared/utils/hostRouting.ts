import { appHref, areaOf, internalPath, type Area } from './hosts';

// Decisão do proxy para os domínios separados. O painel não tem atalho nos domínios públicos.
export type HostRoute = { redirect: string } | { internal: string } | { status: 404 };

const firstSegment = (path: string) => path.split('/')[1] ?? '';
const storeHome = new Set(['', 'cursos', 'eventos', 'produtos']);

export function routeForHost(host: Area, pathname: string, search = ''): HostRoute {
  const segment = firstSegment(pathname);
  if (host === 'admin') {
    if (segment === 'admin') return { redirect: `${appHref(pathname, 'admin')}${search}` };
    return { internal: internalPath('admin', pathname) };
  }
  if (segment.toLowerCase() === 'admin') return { status: 404 };
  const owner = areaOf(pathname);
  if (segment === 'loja' || (owner && owner !== host && !(host === 'loja' && storeHome.has(segment)))) {
    return { redirect: `${appHref(pathname, owner ?? 'site')}${search}` };
  }
  return { internal: internalPath(host, pathname) };
}

