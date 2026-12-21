module.exports=["[project]/src/app/(admin)/admin/_components/StaffAutoLogout.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "StaffAutoLogout",
    ()=>StaffAutoLogout
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/mode.ts [app-ssr] (ecmascript)");
'use client';
;
;
// Saída automática do painel (modo servidor): fechar a aba, o navegador ou sair da página manda um beacon e a sessão
// expira em 45 s no banco. Recarregar, voltar pelo histórico ou outra aba do painel ainda aberta chamam "manter" e a
// sessão segue. Ver leave() em services/server/authGateway.ts.
const post = (path)=>fetch(`/api/auth/${path}`, {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        keepalive: true
    }).catch(()=>undefined);
function StaffAutoLogout() {
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverDataMode"]) return;
        const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('cg-painel-saida');
        let last = 0;
        const stay = ()=>{
            last = Date.now();
            void post('manter');
        };
        const leave = ()=>{
            if (!navigator.sendBeacon?.('/api/auth/saida')) void post('saida');
            channel?.postMessage('saiu');
        };
        const back = ()=>{
            if (document.visibilityState === 'visible' && Date.now() - last > 30_000) stay();
        };
        const shown = (event)=>{
            if (event.persisted) stay();
        };
        // O beacon da página anterior (recarregar) pode chegar depois: confirma de novo em seguida.
        stay();
        const again = window.setTimeout(stay, 5_000);
        if (channel) channel.onmessage = ()=>window.setTimeout(stay, 2_000);
        window.addEventListener('pagehide', leave);
        window.addEventListener('pageshow', shown);
        document.addEventListener('visibilitychange', back);
        return ()=>{
            clearTimeout(again);
            channel?.close();
            window.removeEventListener('pagehide', leave);
            window.removeEventListener('pageshow', shown);
            document.removeEventListener('visibilitychange', back);
        };
    }, []);
    return null;
}
})];

//# sourceMappingURL=src_app_%28admin%29_admin__components_StaffAutoLogout_tsx_1f0sdrwr-kl4j._.js.map