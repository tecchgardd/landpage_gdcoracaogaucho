import { appHref, areaOf, internalPath, type Area } from './hosts';

// Decisão do proxy para um caminho público pedido num dos três domínios (TASK 07). Função pura, testada em
// tests/hosts.test.mjs: ou redireciona (308) para o endereço certo, ou atende pela rota interna (rewrite).
export type HostRoute = { redirect: string } | { internal: string };

const firstSegment = (path: string) => path.split('/')[1] ?? '';
const storeHome = new Set(['', 'cursos', 'eventos', 'produtos']);

export function routeForHost(host: Area, pathname: string, search = ''): HostRoute {
  const segment = firstSegment(pathname);
  // Endereço antigo com prefixo (/admin/..., /loja/...) ou de outro ambiente: vai para o domínio dono, sem o prefixo.
  const owner = areaOf(pathname);
  if (host === 'admin') {
    if (segment === 'admin') return { redirect: `${appHref(pathname, 'admin')}${search}` };
    return { internal: internalPath('admin', pathname) };
  }
  if (segment === 'admin' || segment === 'loja' || (owner && owner !== host && !(host === 'loja' && storeHome.has(segment)))) {
    return { redirect: `${appHref(pathname, owner ?? 'site')}${search}` };
  }
  return { internal: internalPath(host, pathname) };
}

