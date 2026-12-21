module.exports=[(()=>{"use strict";return["[project]/src/app/_shared/services/local/mode.ts [middleware] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "LocalError",
    ()=>LocalError,
    "browserDataMode",
    ()=>browserDataMode,
    "localDataMode",
    ()=>localDataMode,
    "serverDataMode",
    ()=>serverDataMode
]);
const localDataMode = ("TURBOPACK compile-time value", "local") !== 'api';
const serverDataMode = ("TURBOPACK compile-time value", "local") === 'server';
const browserDataMode = localDataMode && !serverDataMode;
class LocalError extends Error {
    status;
    code;
    details;
    constructor(message, status = 400, code, details){
        super(message), this.status = status, this.code = code, this.details = details;
    }
}
}),"[project]/src/app/_shared/services/server/auth.ts [middleware] (ecmascript)",((__turbopack_context__) => {


return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "SESSION_COOKIES",
    ()=>SESSION_COOKIES,
    "auth",
    ()=>auth,
    "enabledProviders",
    ()=>enabledProviders,
    "siteUrl",
    ()=>siteUrl,
    "trustedOrigins",
    ()=>trustedOrigins
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$server$2f$socialProviders$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/server/socialProviders.ts [middleware] (ecmascript)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth__$5b$external$5d$__$28$better$2d$auth$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$better$2d$auth$29$__ = __turbopack_context__.i("[externals]/better-auth [external] (better-auth, esm_import, [project]/node_modules/better-auth)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth$2f$plugins__$5b$external$5d$__$28$better$2d$auth$2f$plugins$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$better$2d$auth$29$__ = __turbopack_context__.i("[externals]/better-auth/plugins [external] (better-auth/plugins, esm_import, [project]/node_modules/better-auth)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$loginPreference$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/utils/loginPreference.ts [middleware] (ecmascript)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth$2f$next$2d$js__$5b$external$5d$__$28$better$2d$auth$2f$next$2d$js$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$better$2d$auth$29$__ = __turbopack_context__.i("[externals]/better-auth/next-js [external] (better-auth/next-js, esm_import, [project]/node_modules/better-auth)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$pg$29$__ = __turbopack_context__.i("[externals]/pg [external] (pg, esm_import, [project]/node_modules/pg)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/utils/hosts.ts [middleware] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth__$5b$external$5d$__$28$better$2d$auth$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$better$2d$auth$29$__,
    __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth$2f$plugins__$5b$external$5d$__$28$better$2d$auth$2f$plugins$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$better$2d$auth$29$__,
    __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth$2f$next$2d$js__$5b$external$5d$__$28$better$2d$auth$2f$next$2d$js$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$better$2d$auth$29$__,
    __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$pg$29$__
]);
[__TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth__$5b$external$5d$__$28$better$2d$auth$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$better$2d$auth$29$__, __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth$2f$plugins__$5b$external$5d$__$28$better$2d$auth$2f$plugins$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$better$2d$auth$29$__, __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth$2f$next$2d$js__$5b$external$5d$__$28$better$2d$auth$2f$next$2d$js$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$better$2d$auth$29$__, __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$pg$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
;
const clean = (value)=>value?.trim().replace(/\/+$/, '') || undefined;
const siteUrl = clean(process.env.SITE_URL) ?? clean(process.env.BETTER_AUTH_URL) ?? 'http://localhost:3000';
const trustedOrigins = [
    ...new Set([
        siteUrl,
        clean(process.env.BETTER_AUTH_URL),
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["areaUrls"].site,
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["areaUrls"].loja,
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["areaUrls"].admin,
        ...(process.env.TRUSTED_ORIGINS ?? '').split(',').map(clean)
    ].filter((value)=>Boolean(value)).map((value)=>new URL(value).origin))
];
const { providers, enabled } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$server$2f$socialProviders$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["configureSocialProviders"])(process.env);
const enabledProviders = enabled;
const SESSION_COOKIES = [
    'gd.session_token',
    '__Secure-gd.session_token'
];
function createAuth() {
    const secret = process.env.BETTER_AUTH_SECRET?.trim();
    const connectionString = process.env.DATABASE_URL?.trim();
    if (!connectionString || !secret || secret.length < 32) throw new Error('Verifique DATABASE_URL e BETTER_AUTH_SECRET.');
    const domain = clean(process.env.AUTH_COOKIE_DOMAIN);
    // Mantém o namespace restaurado e não busca tabelas homônimas em public.
    const database = new __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$pg$29$__["Pool"]({
        connectionString,
        options: '-c search_path=neon_auth',
        max: 2,
        connectionTimeoutMillis: 10000
    });
    return (0, __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth__$5b$external$5d$__$28$better$2d$auth$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$better$2d$auth$29$__["betterAuth"])({
        database,
        secret,
        baseURL: clean(process.env.BETTER_AUTH_URL) ?? siteUrl,
        trustedOrigins,
        emailAndPassword: {
            enabled: true,
            disableSignUp: true
        },
        // A coincidência de e-mail não concede acesso a uma conta de cliente ou da equipe.
        account: {
            accountLinking: {
                disableImplicitLinking: true
            }
        },
        socialProviders: providers,
        advanced: {
            cookiePrefix: 'gd',
            useSecureCookies: ("TURBOPACK compile-time value", "development") === 'production',
            database: {
                generateId: 'uuid'
            },
            ...domain ? {
                crossSubDomainCookies: {
                    enabled: true,
                    domain
                }
            } : {}
        },
        plugins: [
            (0, __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth$2f$plugins__$5b$external$5d$__$28$better$2d$auth$2f$plugins$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$better$2d$auth$29$__["lastLoginMethod"])({
                cookieName: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$loginPreference$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["LAST_LOGIN_COOKIE"],
                maxAge: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$loginPreference$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["LAST_LOGIN_TTL"],
                // A senha passa pela validação de perfil em authGateway antes de registrar o acesso.
                beforeStoreCookie: (ctx, method)=>method === 'google' && Boolean(ctx.context.newSession) && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$loginPreference$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["allowsPreferences"])(ctx.getCookie(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$loginPreference$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["CONSENT_COOKIE"]))
            }),
            (0, __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth$2f$next$2d$js__$5b$external$5d$__$28$better$2d$auth$2f$next$2d$js$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$better$2d$auth$29$__["nextCookies"])()
        ]
    });
}
const holder = globalThis;
function auth() {
    return holder.__cgAuth ??= createAuth();
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),"[project]/src/app/_shared/services/server/socialProviders.ts [middleware] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "configureSocialProviders",
    ()=>configureSocialProviders
]);
function configureSocialProviders(env) {
    const requested = env.AUTH_SOCIAL_PROVIDERS?.split(',').some((name)=>name.trim().toLowerCase() === 'google');
    const clientId = env.GOOGLE_CLIENT_ID?.trim();
    const clientSecret = env.GOOGLE_CLIENT_SECRET?.trim();
    if (!requested || !clientId || !clientSecret) return {
        providers: {},
        enabled: []
    };
    return {
        providers: {
            google: {
                clientId,
                clientSecret
            }
        },
        enabled: [
            'google'
        ]
    };
}
}),"[project]/src/app/_shared/utils/hostRouting.ts [middleware] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "routeForHost",
    ()=>routeForHost
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/utils/hosts.ts [middleware] (ecmascript)");
;
const firstSegment = (path)=>path.split('/')[1] ?? '';
const storeHome = new Set([
    '',
    'cursos',
    'eventos',
    'produtos'
]);
function routeForHost(host, pathname, search = '') {
    const segment = firstSegment(pathname);
    if (host === 'admin') {
        if (segment === 'admin') return {
            redirect: `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["appHref"])(pathname, 'admin')}${search}`
        };
        return {
            internal: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["internalPath"])('admin', pathname)
        };
    }
    if (segment.toLowerCase() === 'admin') return {
        status: 404
    };
    const owner = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["areaOf"])(pathname);
    if (segment === 'loja' || owner && owner !== host && !(host === 'loja' && storeHome.has(segment))) {
        return {
            redirect: `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["appHref"])(pathname, owner ?? 'site')}${search}`
        };
    }
    return {
        internal: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["internalPath"])(host, pathname)
    };
}
}),"[project]/src/app/_shared/utils/hosts.ts [middleware] (ecmascript)",((__turbopack_context__) => {


// Um projeto, três domínios (TASK 07): o site institucional, a loja (com a Minha Conta) e o painel.
// As rotas internas não mudam (app/(loja)/(vendas)/loja/**, app/(admin)/admin/**): o proxy (src/proxy.ts) recebe o
// caminho público de cada domínio e reescreve para a rota interna; quem pede a rota interna no domínio errado é
// redirecionado (308) para o domínio certo, sem o prefixo /loja ou /admin.
// Sem as três variáveis (localhost, previews da Vercel), tudo continua num domínio só, com os caminhos internos.
__turbopack_context__.s([
    "absoluteUrl",
    ()=>absoluteUrl,
    "appHref",
    ()=>appHref,
    "areaOf",
    ()=>areaOf,
    "areaOfHost",
    ()=>areaOfHost,
    "areaUrls",
    ()=>areaUrls,
    "hostSplit",
    ()=>hostSplit,
    "internalPath",
    ()=>internalPath,
    "publicPath",
    ()=>publicPath,
    "sitePreviewPath",
    ()=>sitePreviewPath
]);
const clean = (value)=>{
    const raw = value?.trim().replace(/\/+$/, '');
    if (!raw) return undefined;
    try {
        return new URL(raw).origin;
    } catch  {
        return undefined;
    }
};
const areaUrls = {
    site: clean(("TURBOPACK compile-time value", "")),
    loja: clean(("TURBOPACK compile-time value", "")),
    admin: clean(("TURBOPACK compile-time value", ""))
};
const hostSplit = Boolean(areaUrls.site && areaUrls.loja && areaUrls.admin);
// Primeiro segmento das rotas internas de cada ambiente. As páginas legais e a manutenção servem a qualquer domínio.
const storeSegments = new Set([
    'loja',
    'carrinho',
    'checkout',
    'pagamento',
    'pagamento-recebido',
    'inscricao',
    'login',
    'cadastro',
    'recuperar-senha',
    'minha-conta',
    'aulas',
    'termo',
    'acesso'
]);
// Rotas da loja que ficam sob /loja na árvore interna e aparecem sem o prefixo no domínio da loja.
const storeNested = new Set([
    '',
    'cursos',
    'eventos',
    'produtos'
]);
const sharedSegments = new Set([
    'cookies',
    'privacidade',
    'termos',
    'manutencao'
]);
const first = (path)=>path.split(/[/?#]/)[1] ?? '';
function areaOf(path) {
    const segment = first(path);
    if (segment === 'admin') return 'admin';
    if (storeSegments.has(segment)) return 'loja';
    if (sharedSegments.has(segment)) return null;
    return 'site';
}
function publicPath(path) {
    const prefix = first(path) === 'admin' ? '/admin' : first(path) === 'loja' ? '/loja' : '';
    if (!prefix) return path;
    const rest = path.slice(prefix.length);
    return rest.startsWith('/') ? rest : `/${rest}`;
}
const sitePreviewPath = '/previa-do-site';
function internalPath(area, path) {
    if (area === 'admin') return path === '/' ? '/admin' : path === sitePreviewPath ? '/' : `/admin${path}`;
    if (area === 'loja') return storeNested.has(first(path)) ? path === '/' ? '/loja' : `/loja${path}` : path;
    return path;
}
function appHref(path, area = areaOf(path)) {
    if (!hostSplit || !path.startsWith('/') || path.startsWith('//')) return path;
    return `${areaUrls[area ?? 'site']}${publicPath(path)}`;
}
function absoluteUrl(path, fallbackOrigin) {
    return hostSplit ? appHref(path) : `${fallbackOrigin.replace(/\/+$/, '')}${path}`;
}
function areaOfHost(host) {
    if (!hostSplit || !host) return null;
    const name = host.toLowerCase().split(':')[0];
    return Object.entries(areaUrls).find(([, url])=>new URL(url).hostname === name)?.[0] ?? null;
}
}),"[project]/src/app/_shared/utils/loginPreference.ts [middleware] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "CONSENT_COOKIE",
    ()=>CONSENT_COOKIE,
    "CONSENT_VERSION",
    ()=>CONSENT_VERSION,
    "LAST_LOGIN_COOKIE",
    ()=>LAST_LOGIN_COOKIE,
    "LAST_LOGIN_TTL",
    ()=>LAST_LOGIN_TTL,
    "allowsPreferences",
    ()=>allowsPreferences,
    "loginMethodLabel",
    ()=>loginMethodLabel
]);
const CONSENT_VERSION = 1;
const CONSENT_COOKIE = 'cg_consent';
const LAST_LOGIN_COOKIE = 'cg_last_login';
const LAST_LOGIN_TTL = 30 * 24 * 60 * 60;
function allowsPreferences(consent) {
    const [version, preferences] = (consent ?? '').split('.');
    return version === String(CONSENT_VERSION) && preferences === '1';
}
function loginMethodLabel(method) {
    if (method === 'google') return 'Google';
    if (method === 'email') return 'E-mail e senha';
    return null;
}
}),"[project]/src/app/_shared/utils/maintenance.ts [middleware] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "MAINTENANCE_PATH",
    ()=>MAINTENANCE_PATH,
    "maintenanceEnabled",
    ()=>maintenanceEnabled
]);
const MAINTENANCE_PATH = '/manutencao';
function maintenanceEnabled(area) {
    const flag = area === 'loja' ? process.env.MAINTENANCE_STORE : process.env.MAINTENANCE_STUDENT;
    return flag === 'true' || flag !== 'false' && ("TURBOPACK compile-time value", "development") === 'production';
}
}),"[project]/src/proxy.ts [middleware] (ecmascript)",((__turbopack_context__) => {


return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "config",
    ()=>config,
    "proxy",
    ()=>proxy
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [middleware] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/mode.ts [middleware] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$server$2f$auth$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/server/auth.ts [middleware] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hostRouting$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/utils/hostRouting.ts [middleware] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/utils/hosts.ts [middleware] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$maintenance$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/utils/maintenance.ts [middleware] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$server$2f$auth$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$server$2f$auth$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
// Primeira barreira das rotas logadas: sem o cookie de sessão do Better Auth (src/app/_shared/services/server/auth.ts)
// nem renderiza a página e vai direto ao login. A validação real da sessão (validade, perfil) é feita no servidor
// em cada rota da API.
const STORE_ROUTES = new Set([
    'loja',
    'carrinho',
    'checkout',
    'pagamento',
    'inscricao'
]);
const SHARED_AUTH_ROUTES = new Set([
    'login',
    'cadastro',
    'recuperar-senha'
]);
function areaForRequest(request, segment) {
    if (STORE_ROUTES.has(segment)) return 'loja';
    if (segment === 'minha-conta' || segment === 'aulas') return 'aluno';
    if (!SHARED_AUTH_ROUTES.has(segment)) return null;
    // O mesmo login também atende ao checkout quando a loja está aberta.
    const destination = request.nextUrl.searchParams.get('returnTo');
    if (destination?.startsWith('/') && !destination.startsWith('//') && !/[\\\r\n\t]/.test(destination)) {
        const path = new URL(destination, request.url).pathname;
        if (STORE_ROUTES.has(path.split('/')[1])) return 'loja';
    }
    return 'aluno';
}
// Redirecionamento para uma rota interna: com os domínios separados, vai ao domínio dono do caminho.
const redirectTo = (request, path, init)=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__["NextResponse"].redirect(new URL((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["appHref"])(path), request.url), init);
async function proxy(request) {
    const { pathname, search } = request.nextUrl;
    // Nunca redirecionar o arquivo do Search Console: o Google precisa receber o
    // conteúdo cru da verificação, sem login, manutenção ou canonicalização.
    if (pathname === '/google0e28cb727b889316.html') return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__["NextResponse"].next();
    // Domínios separados (TASK 07): cada domínio atende o seu ambiente pelo caminho público e reescreve para a rota
    // interna. Host fora da lista (localhost, previews) segue com os caminhos internos, como antes.
    const host = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["areaOfHost"])(request.headers.get('host'));
    let internal = pathname;
    if (host) {
        const route = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hostRouting$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["routeForHost"])(host, pathname, search);
        if ('status' in route) {
            return new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__["NextResponse"]('Página não encontrada.', {
                status: route.status,
                headers: {
                    'Cache-Control': 'no-store',
                    'X-Robots-Tag': 'noindex'
                }
            });
        }
        if ('redirect' in route) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__["NextResponse"].redirect(route.redirect, 308);
        internal = route.internal;
    }
    // noindex e câmera do domínio do painel: next.config.mjs (headers com has: host).
    const pass = ()=>internal === pathname ? __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__["NextResponse"].next() : __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__["NextResponse"].rewrite(new URL(`${internal}${search}`, request.url));
    const segment = internal.split('/')[1];
    const area = areaForRequest(request, segment);
    if (area && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$maintenance$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["maintenanceEnabled"])(area)) {
        const destination = new URL(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$maintenance$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["MAINTENANCE_PATH"], request.url);
        destination.searchParams.set('area', area);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__["NextResponse"].redirect(destination, {
            status: 307,
            headers: {
                'Cache-Control': 'no-store'
            }
        });
    }
    const hasSession = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$server$2f$auth$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["SESSION_COOKIES"].some((name)=>request.cookies.has(name));
    // Painel (modo servidor): as seções exigem sessão; /admin mostra o login e volta para a seção pedida.
    if (segment === 'admin' && __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["serverDataMode"]) {
        if (hasSession || internal === '/admin') return pass();
        return redirectTo(request, `/admin?returnTo=${encodeURIComponent(`${internal}${search}`)}`);
    }
    const requiresSession = segment === 'minha-conta' || segment === 'aulas' || internal === '/checkout';
    if (!requiresSession || __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["browserDataMode"] || hasSession) return pass();
    return redirectTo(request, `/login?returnTo=${encodeURIComponent(`${internal}${search}`)}`);
}
const config = {
    matcher: [
        '/admin/:path*',
        '/((?!api/|_next/|.*\\.[\\w]+$).*)'
    ]
};
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);})]})(),"[externals]/crypto [external] (crypto, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),"[externals]/next/dist/build/adapter/setup-node-env.external.js [external] (next/dist/build/adapter/setup-node-env.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/build/adapter/setup-node-env.external.js", () => require("next/dist/build/adapter/setup-node-env.external.js"));

module.exports = mod;
}),"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/lib/incremental-cache/memory-cache.external.js [external] (next/dist/server/lib/incremental-cache/memory-cache.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/lib/incremental-cache/memory-cache.external.js", () => require("next/dist/server/lib/incremental-cache/memory-cache.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/lib/incremental-cache/shared-cache-controls.external.js [external] (next/dist/server/lib/incremental-cache/shared-cache-controls.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/lib/incremental-cache/shared-cache-controls.external.js", () => require("next/dist/server/lib/incremental-cache/shared-cache-controls.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/lib/incremental-cache/tags-manifest.external.js [external] (next/dist/server/lib/incremental-cache/tags-manifest.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/lib/incremental-cache/tags-manifest.external.js", () => require("next/dist/server/lib/incremental-cache/tags-manifest.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/lib/router-utils/instrumentation-globals.external.js [external] (next/dist/server/lib/router-utils/instrumentation-globals.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/lib/router-utils/instrumentation-globals.external.js", () => require("next/dist/server/lib/router-utils/instrumentation-globals.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/runtime-reacts.external.js [external] (next/dist/server/runtime-reacts.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/runtime-reacts.external.js", () => require("next/dist/server/runtime-reacts.external.js"));

module.exports = mod;
}),"[externals]/node:async_hooks [external] (node:async_hooks, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:async_hooks", () => require("node:async_hooks"));

module.exports = mod;
}),"[externals]/node:path [external] (node:path, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:path", () => require("node:path"));

module.exports = mod;
}),"[externals]/node:stream [external] (node:stream, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:stream", () => require("node:stream"));

module.exports = mod;
}),"[externals]/path [external] (path, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
})];

//# sourceMappingURL=%5Broot-of-the-server%5D__1cnf86sl7jf-e._.js.map