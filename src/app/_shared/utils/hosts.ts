// Um projeto, três domínios (TASK 07): o site institucional, a loja (com a Minha Conta) e o painel.
// As rotas internas não mudam (app/(loja)/(vendas)/loja/**, app/(admin)/admin/**): o proxy (src/proxy.ts) recebe o
// caminho público de cada domínio e reescreve para a rota interna; quem pede a rota interna no domínio errado é
// redirecionado (308) para o domínio certo, sem o prefixo /loja ou /admin.
// Sem as três variáveis (localhost, previews da Vercel), tudo continua num domínio só, com os caminhos internos.
export type Area = 'site' | 'loja' | 'admin';

const clean = (value?: string) => {
  const raw = value?.trim().replace(/\/+$/, '');
  if (!raw) return undefined;
  try { return new URL(raw).origin; } catch { return undefined; }
};

export const areaUrls: Record<Area, string | undefined> = {
  site: clean(process.env.NEXT_PUBLIC_SITE_URL),
  loja: clean(process.env.NEXT_PUBLIC_STORE_URL),
  admin: clean(process.env.NEXT_PUBLIC_ADMIN_URL)
};
export const hostSplit = Boolean(areaUrls.site && areaUrls.loja && areaUrls.admin);

// Primeiro segmento das rotas internas de cada ambiente. As páginas legais e a manutenção servem a qualquer domínio.
const storeSegments = new Set(['loja', 'carrinho', 'checkout', 'pagamento', 'pagamento-recebido', 'inscricao', 'login', 'cadastro', 'recuperar-senha', 'minha-conta', 'aulas', 'termo', 'acesso']);
// Rotas da loja que ficam sob /loja na árvore interna e aparecem sem o prefixo no domínio da loja.
const storeNested = new Set(['', 'cursos', 'eventos', 'produtos']);
const sharedSegments = new Set(['cookies', 'privacidade', 'termos', 'manutencao']);

const first = (path: string) => path.split(/[/?#]/)[1] ?? '';

// Ambiente dono de um caminho interno (null: serve a qualquer domínio).
export function areaOf(path: string): Area | null {
  const segment = first(path);
  if (segment === 'admin') return 'admin';
  if (storeSegments.has(segment)) return 'loja';
  if (sharedSegments.has(segment)) return null;
  return 'site';
}

// Caminho interno -> caminho público no domínio do ambiente (/loja/eventos/x -> /eventos/x; /admin/alunos -> /alunos).
export function publicPath(path: string) {
  const prefix = first(path) === 'admin' ? '/admin' : first(path) === 'loja' ? '/loja' : '';
  if (!prefix) return path;
  const rest = path.slice(prefix.length);
  return rest.startsWith('/') ? rest : `/${rest}`;
}

// Prévia da landing em Configurações › Site: no domínio do painel, para o iframe ficar na mesma origem.
export const sitePreviewPath = '/previa-do-site';

// Caminho público num domínio -> caminho interno da rota (o inverso de publicPath).
export function internalPath(area: Area, path: string) {
  if (area === 'admin') return path === '/' ? '/admin' : path === sitePreviewPath ? '/' : `/admin${path}`;
  if (area === 'loja') return storeNested.has(first(path)) ? (path === '/' ? '/loja' : `/loja${path}`) : path;
  return path;
}

// Endereço para usar em links, redirecionamentos e mensagens: com os domínios separados, URL absoluta no domínio do
// ambiente (o Next trata URL absoluta da mesma origem como navegação interna); sem, o próprio caminho interno.
export function appHref(path: string, area: Area | null = areaOf(path)) {
  if (!hostSplit || !path.startsWith('/') || path.startsWith('//')) return path;
  return `${areaUrls[area ?? 'site']}${publicPath(path)}`;
}

// URL absoluta para quem está fora do site (e-mail, WhatsApp, Asaas): usa o domínio do ambiente ou a origem informada.
export function absoluteUrl(path: string, fallbackOrigin: string) {
  return hostSplit ? appHref(path) : `${fallbackOrigin.replace(/\/+$/, '')}${path}`;
}

// Ambiente atendido por um hostname (lista explícita: só os três domínios configurados).
export function areaOfHost(host: string | null | undefined): Area | null {
  if (!hostSplit || !host) return null;
  const name = host.toLowerCase().split(':')[0];
  return (Object.entries(areaUrls) as Array<[Area, string]>).find(([, url]) => new URL(url).hostname === name)?.[0] ?? null;
}
