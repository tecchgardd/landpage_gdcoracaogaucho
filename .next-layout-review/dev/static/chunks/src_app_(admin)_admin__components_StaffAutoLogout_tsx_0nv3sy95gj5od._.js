(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,"[project]/src/app/(admin)/admin/_components/StaffAutoLogout.tsx [app-client] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "StaffAutoLogout",
    ()=>StaffAutoLogout
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/mode.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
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
    _s();
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "StaffAutoLogout.useEffect": ()=>{
            if (!__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["serverDataMode"]) return;
            const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('cg-painel-saida');
            let last = 0;
            const stay = {
                "StaffAutoLogout.useEffect.stay": ()=>{
                    last = Date.now();
                    void post('manter');
                }
            }["StaffAutoLogout.useEffect.stay"];
            const leave = {
                "StaffAutoLogout.useEffect.leave": ()=>{
                    if (!navigator.sendBeacon?.('/api/auth/saida')) void post('saida');
                    channel?.postMessage('saiu');
                }
            }["StaffAutoLogout.useEffect.leave"];
            const back = {
                "StaffAutoLogout.useEffect.back": ()=>{
                    if (document.visibilityState === 'visible' && Date.now() - last > 30_000) stay();
                }
            }["StaffAutoLogout.useEffect.back"];
            const shown = {
                "StaffAutoLogout.useEffect.shown": (event)=>{
                    if (event.persisted) stay();
                }
            }["StaffAutoLogout.useEffect.shown"];
            // O beacon da página anterior (recarregar) pode chegar depois: confirma de novo em seguida.
            stay();
            const again = window.setTimeout(stay, 5_000);
            if (channel) channel.onmessage = ({
                "StaffAutoLogout.useEffect": ()=>window.setTimeout(stay, 2_000)
            })["StaffAutoLogout.useEffect"];
            window.addEventListener('pagehide', leave);
            window.addEventListener('pageshow', shown);
            document.addEventListener('visibilitychange', back);
            return ({
                "StaffAutoLogout.useEffect": ()=>{
                    clearTimeout(again);
                    channel?.close();
                    window.removeEventListener('pagehide', leave);
                    window.removeEventListener('pageshow', shown);
                    document.removeEventListener('visibilitychange', back);
                }
            })["StaffAutoLogout.useEffect"];
        }
    }["StaffAutoLogout.useEffect"], []);
    return null;
}
_s(StaffAutoLogout, "OD7bBpZva5O2jO+Puf00hKivP7c=");
_c = StaffAutoLogout;
var _c;
__turbopack_context__.k.register(_c, "StaffAutoLogout");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
})]);

//# sourceMappingURL=src_app_%28admin%29_admin__components_StaffAutoLogout_tsx_0nv3sy95gj5od._.js.map