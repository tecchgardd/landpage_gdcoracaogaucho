(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,(()=>{"use strict";return["[project]/src/app/_shared/components/brand/BrushStroke.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "BrushStroke",
    ()=>BrushStroke,
    "brushPolygon",
    ()=>brushPolygon
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/render/components/motion/proxy.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$use$2d$in$2d$view$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/utils/use-in-view.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
// Pincelada da bandeira (identidade do logo do grupo): polígono de bordas irregulares,
// determinístico por seed, que é "pintado" da esquerda para a direita ao aparecer.
function random(seed) {
    let state = (seed * 9973 + 17) % 2147483647;
    return ()=>{
        state = state * 16807 % 2147483647;
        return (state - 1) / 2147483646;
    };
}
// Ruído suavizado (média móvel) para a borda ondular como tinta, sem dentes.
function smoothNoise(next, count, window = 3) {
    const raw = Array.from({
        length: count
    }, ()=>next());
    return raw.map((_, index)=>{
        let sum = 0;
        let total = 0;
        for(let offset = -window; offset <= window; offset += 1){
            const value = raw[index + offset];
            if (value !== undefined) {
                sum += value;
                total += 1;
            }
        }
        return sum / total;
    });
}
function brushPolygon(seed = 1, roughness = 3, steps = 64) {
    const next = random(seed);
    const topNoise = smoothNoise(next, steps + 1);
    const bottomNoise = smoothNoise(next, steps + 1);
    const top = topNoise.map((value, index)=>[
            3 + index / steps * 94,
            value * roughness * 2
        ]);
    const bottom = bottomNoise.map((value, index)=>[
            3 + index / steps * 94,
            100 - value * roughness * 2
        ]);
    // Pontas com "fios" do pincel: faixas finas de comprimentos diferentes.
    const bristles = 11;
    const right = Array.from({
        length: bristles
    }, (_, index)=>[
            99.5 - next() * 2.2,
            (index + 1) / (bristles + 1) * 100
        ]);
    const left = Array.from({
        length: bristles
    }, (_, index)=>[
            0.5 + next() * 2.2,
            100 - (index + 1) / (bristles + 1) * 100
        ]);
    return `polygon(${[
        ...top,
        ...right,
        ...bottom.reverse(),
        ...left
    ].map(([x, y])=>`${x.toFixed(2)}% ${y.toFixed(2)}%`).join(',')})`;
}
const brushColors = {
    green: 'bg-gaucho-brushgreen',
    red: 'bg-gaucho-brushred',
    gold: 'bg-gaucho-brushgold',
    ink: 'bg-gaucho-ink',
    snow: 'bg-gaucho-snow'
};
function BrushStroke({ seed = 1, color, className = '', innerClassName = '', children, delay = 0, duration = 1.1, roughness, trigger = 'view', reverse = false }) {
    _s();
    const ref = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    // Observa o contêiner externo (sem recorte): o elemento recortado em 100% pode não contar como visível.
    const inView = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$use$2d$in$2d$view$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useInView"])(ref, {
        once: true,
        amount: 0.2
    });
    const hidden = {
        clipPath: reverse ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)'
    };
    const shown = {
        clipPath: 'inset(0 0% 0 0%)'
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        ref: ref,
        "aria-hidden": children ? undefined : true,
        className: className,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].div, {
            className: "h-full w-full",
            initial: hidden,
            animate: trigger === 'mount' || inView ? shown : hidden,
            transition: {
                duration,
                delay,
                ease: [
                    0.65,
                    0,
                    0.35,
                    1
                ]
            },
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: `bristles relative h-full w-full overflow-hidden ${color ? brushColors[color] : ''} ${innerClassName}`,
                style: {
                    clipPath: brushPolygon(seed, roughness)
                },
                children: children
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/brand/BrushStroke.tsx",
                lineNumber: 37,
                columnNumber: 7
            }, this)
        }, void 0, false, {
            fileName: "[project]/src/app/_shared/components/brand/BrushStroke.tsx",
            lineNumber: 36,
            columnNumber: 5
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/brand/BrushStroke.tsx",
        lineNumber: 35,
        columnNumber: 10
    }, this);
}
_s(BrushStroke, "O7qYEn3iCrBBWRAefWku+E/MdDM=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$use$2d$in$2d$view$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useInView"]
    ];
});
_c = BrushStroke;
var _c;
__turbopack_context__.k.register(_c, "BrushStroke");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/components/consent/ConsentProvider.tsx [app-client] (ecmascript) <locals>",((__turbopack_context__) => {


__turbopack_context__.s([
    "ConsentProvider",
    ()=>ConsentProvider,
    "useConsent",
    ()=>useConsent
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AppPath$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/providers/AppPath.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$AnimatePresence$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/components/AnimatePresence/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/render/components/motion/proxy.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/public/apiClient.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$loginPreference$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/utils/loginPreference.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$cookies$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/utils/cookies.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature(), _s2 = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
;
;
;
const YEAR = 365 * 24 * 60 * 60;
const ConsentContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(null);
const parse = (raw)=>{
    const [version, preferences, media, decidedAt] = (raw ?? '').split('.');
    return Number(version) === __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$loginPreference$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CONSENT_VERSION"] ? {
        preferences: preferences === '1',
        media: media === '1',
        decidedAt: Number(decidedAt) || 0
    } : null;
};
const btn = 'rounded-full px-5 py-3 text-sm font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gaucho-gold';
function ConsentProvider({ children }) {
    _s();
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AppPath$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppPath"])();
    const isAdmin = pathname === '/admin' || pathname?.startsWith('/admin/');
    const [consent, setConsent] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [loaded, setLoaded] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [panel, setPanel] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ConsentProvider.useEffect": ()=>{
            setConsent(parse((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$cookies$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["readCookie"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$loginPreference$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CONSENT_COOKIE"])));
            setLoaded(true);
        }
    }["ConsentProvider.useEffect"], []);
    const save = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "ConsentProvider.useCallback[save]": (choice)=>{
            const next = {
                ...choice,
                decidedAt: Date.now()
            };
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$cookies$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["writeCookie"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$loginPreference$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CONSENT_COOKIE"], [
                __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$loginPreference$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CONSENT_VERSION"],
                Number(next.preferences),
                Number(next.media),
                next.decidedAt
            ].join('.'), YEAR);
            if (!next.preferences) (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$cookies$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["deleteCookie"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$loginPreference$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["LAST_LOGIN_COOKIE"]);
            setConsent(next);
            setPanel(false);
            // Registro do aceite no backend (prova de consentimento, LGPD art. 8º §2º). Falha não bloqueia o site.
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicApiPost"])('/api/consents', {
                version: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$loginPreference$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CONSENT_VERSION"],
                preferences: next.preferences,
                media: next.media
            }).catch({
                "ConsentProvider.useCallback[save]": ()=>undefined
            }["ConsentProvider.useCallback[save]"]);
        }
    }["ConsentProvider.useCallback[save]"], []);
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "ConsentProvider.useMemo[value]": ()=>({
                consent,
                decided: Boolean(consent),
                save,
                openPreferences: ({
                    "ConsentProvider.useMemo[value]": ()=>setPanel(true)
                })["ConsentProvider.useMemo[value]"]
            })
    }["ConsentProvider.useMemo[value]"], [
        consent,
        save
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ConsentContext.Provider, {
        value: value,
        children: [
            children,
            loaded && !isAdmin && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ConsentUi, {
                consent: consent,
                panel: panel,
                setPanel: setPanel,
                save: save
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
                lineNumber: 37,
                columnNumber: 82
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
        lineNumber: 37,
        columnNumber: 10
    }, this);
}
_s(ConsentProvider, "sPZZT9uvypK3TlhMk9rAC7TzFVI=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AppPath$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppPath"]
    ];
});
_c = ConsentProvider;
function ConsentUi({ consent, panel, setPanel, save }) {
    _s1();
    const [preferences, setPreferences] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(consent?.preferences ?? false);
    const [media, setMedia] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(consent?.media ?? false);
    const dialog = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const banner = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const showBanner = !consent && !panel;
    // Enquanto o aviso está aberto, a página ganha espaço no fim para nenhum botão (ex. "Aceitar e assinar termo") ficar embaixo dele.
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ConsentUi.useEffect": ()=>{
            const element = banner.current;
            if (!showBanner || !element) return;
            const body = document.body, previous = body.style.paddingBottom;
            const fit = {
                "ConsentUi.useEffect.fit": ()=>{
                    body.style.paddingBottom = `${Math.ceil(element.getBoundingClientRect().height) + 24}px`;
                }
            }["ConsentUi.useEffect.fit"];
            fit();
            const observer = new ResizeObserver(fit);
            observer.observe(element);
            return ({
                "ConsentUi.useEffect": ()=>{
                    observer.disconnect();
                    body.style.paddingBottom = previous;
                }
            })["ConsentUi.useEffect"];
        }
    }["ConsentUi.useEffect"], [
        showBanner
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ConsentUi.useEffect": ()=>{
            if (!panel) return;
            setPreferences(consent?.preferences ?? false);
            setMedia(consent?.media ?? false);
            const previous = document.activeElement;
            dialog.current?.querySelector('button, input')?.focus();
            const key = {
                "ConsentUi.useEffect.key": (event)=>{
                    if (event.key === 'Escape') setPanel(false);
                }
            }["ConsentUi.useEffect.key"];
            document.addEventListener('keydown', key);
            return ({
                "ConsentUi.useEffect": ()=>{
                    document.removeEventListener('keydown', key);
                    previous?.focus();
                }
            })["ConsentUi.useEffect"];
        }
    }["ConsentUi.useEffect"], [
        panel,
        consent,
        setPanel
    ]);
    const toggle = (label, description, checked, onChange)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
            className: "flex items-start justify-between gap-4 rounded-2xl border border-white/10 p-4",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                            className: "block",
                            children: label
                        }, void 0, false, {
                            fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
                            lineNumber: 58,
                            columnNumber: 216
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "mt-1 block text-sm text-white/60",
                            children: description
                        }, void 0, false, {
                            fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
                            lineNumber: 58,
                            columnNumber: 248
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
                    lineNumber: 58,
                    columnNumber: 210
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                    type: "checkbox",
                    checked: checked,
                    disabled: !onChange,
                    onChange: (event)=>onChange?.(event.target.checked),
                    className: "mt-1 h-5 w-5 shrink-0 accent-gaucho-brushgreen disabled:opacity-60"
                }, void 0, false, {
                    fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
                    lineNumber: 58,
                    columnNumber: 326
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
            lineNumber: 58,
            columnNumber: 113
        }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$AnimatePresence$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AnimatePresence"], {
        children: [
            showBanner && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].section, {
                ref: banner,
                role: "region",
                "aria-label": "Aviso de cookies",
                initial: {
                    y: 40,
                    opacity: 0
                },
                animate: {
                    y: 0,
                    opacity: 1
                },
                exit: {
                    y: 40,
                    opacity: 0
                },
                transition: {
                    duration: 0.35,
                    ease: [
                        0.22,
                        1,
                        0.36,
                        1
                    ]
                },
                className: "fixed inset-x-3 bottom-3 z-[180] mx-auto max-w-4xl rounded-3xl border border-white/10 bg-gaucho-ink/95 p-5 text-white shadow-[0_20px_60px_rgba(0,0,0,.45)] backdrop-blur-xl sm:bottom-5 sm:p-6",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "gap-6 md:flex md:items-center",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex-1",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "font-display text-lg font-black",
                                    children: "Cookies, só os que fazem sentido"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
                                    lineNumber: 61,
                                    columnNumber: 78
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "mt-1 text-sm leading-relaxed text-white/70",
                                    children: [
                                        "Usamos cookies necessários para login, carrinho e compras. Com a sua permissão, também lembramos suas preferências e carregamos o player de músicas do YouTube. Veja a ",
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                            href: "/cookies",
                                            className: "font-bold text-gaucho-brushgold underline-offset-2 hover:underline",
                                            children: "Política de Cookies"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
                                            lineNumber: 61,
                                            columnNumber: 386
                                        }, this),
                                        " e a ",
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                            href: "/privacidade",
                                            className: "font-bold text-gaucho-brushgold underline-offset-2 hover:underline",
                                            children: "Política de Privacidade"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
                                            lineNumber: 61,
                                            columnNumber: 518
                                        }, this),
                                        "."
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
                                    lineNumber: 61,
                                    columnNumber: 161
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
                            lineNumber: 61,
                            columnNumber: 54
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "mt-4 flex flex-wrap gap-2 md:mt-0 md:shrink-0",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: ()=>setPanel(true),
                                    className: `${btn} text-white/80 hover:bg-white/10`,
                                    children: "Personalizar"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
                                    lineNumber: 62,
                                    columnNumber: 72
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: ()=>save({
                                            preferences: false,
                                            media: false
                                        }),
                                    className: `${btn} border border-white/25 hover:border-white`,
                                    children: "Só os necessários"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
                                    lineNumber: 62,
                                    columnNumber: 185
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: ()=>save({
                                            preferences: true,
                                            media: true
                                        }),
                                    className: `${btn} bg-gaucho-brushgold text-gaucho-ink hover:bg-white`,
                                    children: "Aceitar todos"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
                                    lineNumber: 62,
                                    columnNumber: 341
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
                            lineNumber: 62,
                            columnNumber: 9
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
                    lineNumber: 61,
                    columnNumber: 7
                }, this)
            }, "banner", false, {
                fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
                lineNumber: 60,
                columnNumber: 20
            }, this),
            panel && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].div, {
                initial: {
                    opacity: 0
                },
                animate: {
                    opacity: 1
                },
                exit: {
                    opacity: 0
                },
                className: "fixed inset-0 z-[190] flex items-end justify-center bg-black/60 p-3 backdrop-blur-sm sm:items-center",
                onMouseDown: (event)=>{
                    if (event.target === event.currentTarget && consent) setPanel(false);
                },
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].div, {
                    ref: dialog,
                    role: "dialog",
                    "aria-modal": "true",
                    "aria-labelledby": "consent-title",
                    initial: {
                        y: 30,
                        scale: 0.98
                    },
                    animate: {
                        y: 0,
                        scale: 1
                    },
                    exit: {
                        y: 30,
                        scale: 0.98
                    },
                    className: "max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-gaucho-ink p-6 text-white shadow-2xl",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                            id: "consent-title",
                            className: "font-display text-2xl font-black",
                            children: "Preferências de cookies"
                        }, void 0, false, {
                            fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
                            lineNumber: 66,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "mt-2 text-sm text-white/65",
                            children: "Você pode mudar de ideia quando quiser pelo link “Preferências de cookies” no rodapé."
                        }, void 0, false, {
                            fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
                            lineNumber: 67,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "mt-5 grid gap-3",
                            children: [
                                toggle('Necessários', 'Sessão da conta, carrinho, aparelho das aulas e pedido em andamento. Sem eles o site não funciona.', true),
                                toggle('Preferências', 'Lembrar quais avisos e promoções você já viu, para não repetir.', preferences, setPreferences),
                                toggle('Mídia de terceiros', 'Player de músicas do YouTube. O YouTube (Google) pode usar cookies próprios.', media, setMedia)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
                            lineNumber: 68,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "mt-6 flex flex-wrap justify-end gap-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: ()=>save({
                                            preferences: false,
                                            media: false
                                        }),
                                    className: `${btn} border border-white/25 hover:border-white`,
                                    children: "Só os necessários"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
                                    lineNumber: 73,
                                    columnNumber: 64
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: ()=>save({
                                            preferences,
                                            media
                                        }),
                                    className: `${btn} bg-gaucho-brushgold text-gaucho-ink hover:bg-white`,
                                    children: "Salvar escolhas"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
                                    lineNumber: 73,
                                    columnNumber: 220
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
                            lineNumber: 73,
                            columnNumber: 9
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
                    lineNumber: 65,
                    columnNumber: 7
                }, this)
            }, "panel", false, {
                fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
                lineNumber: 64,
                columnNumber: 15
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/_shared/components/consent/ConsentProvider.tsx",
        lineNumber: 59,
        columnNumber: 10
    }, this);
}
_s1(ConsentUi, "5IqMFmWmR6ignbYTM1Ve3PS6LK4=");
_c1 = ConsentUi;
function useConsent() {
    _s2();
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(ConsentContext);
    if (!value) throw new Error('useConsent precisa do ConsentProvider');
    return value;
}
_s2(useConsent, "ksutO2/Ix3UeCrGnhyM+QEP505Y=");
var _c, _c1;
__turbopack_context__.k.register(_c, "ConsentProvider");
__turbopack_context__.k.register(_c1, "ConsentUi");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/components/layout/MobileTabBar.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "MobileTabBar",
    ()=>MobileTabBar
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/react-fontawesome/index.es.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/free-solid-svg-icons/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AppPath$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/providers/AppPath.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$CartProvider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/providers/CartProvider.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/utils/hosts.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
;
// Buscar na própria vitrine: foca o campo em vez de recarregar a página.
const focusSearch = (event)=>{
    const field = document.getElementById('busca');
    if (!field) return;
    event.preventDefault();
    field.scrollIntoView({
        block: 'center'
    });
    field.focus({
        preventScroll: true
    });
};
const hidden = /^\/(admin|termo|acesso|checkout|pagamento|inscricao|login|cadastro|recuperar-senha|manutencao|aulas)(\/|$)/;
const inStore = /^\/(loja|carrinho|minha-conta)(\/|$)/;
function MobileTabBar() {
    _s();
    const path = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AppPath$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppPath"])();
    const { count } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$CartProvider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCart"])();
    if (hidden.test(path)) return null;
    const store = inStore.test(path);
    const account = {
        label: 'Conta',
        href: '/minha-conta',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faUser"],
        active: (p)=>p.startsWith('/minha-conta') && !p.startsWith('/minha-conta/ingressos')
    };
    const tabs = store ? [
        {
            label: 'Início',
            href: '/loja',
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faHouse"],
            active: (p)=>p === '/loja' || p.startsWith('/loja/')
        },
        {
            label: 'Buscar',
            href: '/loja#busca',
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faMagnifyingGlass"],
            active: ()=>false,
            onClick: focusSearch
        },
        {
            label: 'Carrinho',
            href: '/carrinho',
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faBagShopping"],
            active: (p)=>p === '/carrinho',
            badge: count
        },
        {
            label: 'Ingressos',
            href: '/minha-conta/ingressos',
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faTicket"],
            active: (p)=>p.startsWith('/minha-conta/ingressos')
        },
        account
    ] : [
        {
            label: 'Início',
            href: '/',
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faHouse"],
            active: (p)=>p === '/'
        },
        {
            label: 'Eventos',
            href: '/loja?categoria=ingressos',
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faCalendarDays"],
            active: ()=>false
        },
        {
            label: 'Loja',
            href: '/loja',
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faBagShopping"],
            active: ()=>false
        },
        account
    ];
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
        "aria-label": "Navegação principal",
        className: "cg-tabbar fixed inset-x-0 bottom-0 z-[150] border-t border-black/10 bg-gaucho-snow/95 text-gaucho-ink shadow-[0_-8px_24px_rgba(0,0,0,.08)] backdrop-blur sm:hidden",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
            className: "mx-auto flex max-w-xl px-[max(.25rem,env(safe-area-inset-left))] pb-[env(safe-area-inset-bottom)]",
            children: tabs.map((tab)=>{
                const on = tab.active(path);
                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                    className: "min-w-0 flex-1",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                        href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["appHref"])(tab.href),
                        onClick: tab.onClick,
                        "aria-current": on ? 'page' : undefined,
                        className: `relative flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-[11px] font-bold leading-none transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gaucho-green ${on ? 'text-gaucho-green' : 'text-gaucho-ink/60 hover:text-gaucho-ink'}`,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: `flex h-7 w-12 items-center justify-center rounded-full transition-colors ${on ? 'bg-gaucho-green/12' : ''}`,
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                    icon: tab.icon,
                                    className: "text-[17px]",
                                    "aria-hidden": "true"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/_shared/components/layout/MobileTabBar.tsx",
                                    lineNumber: 43,
                                    columnNumber: 138
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/app/_shared/components/layout/MobileTabBar.tsx",
                                lineNumber: 43,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "max-w-full truncate",
                                children: tab.label
                            }, void 0, false, {
                                fileName: "[project]/src/app/_shared/components/layout/MobileTabBar.tsx",
                                lineNumber: 44,
                                columnNumber: 11
                            }, this),
                            tab.badge ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "absolute right-[calc(50%-1.4rem)] top-1.5 min-w-5 rounded-full bg-gaucho-red px-1 text-center text-[10px] leading-5 text-white",
                                "aria-label": `${tab.badge} no carrinho`,
                                children: tab.badge > 99 ? '99+' : tab.badge
                            }, void 0, false, {
                                fileName: "[project]/src/app/_shared/components/layout/MobileTabBar.tsx",
                                lineNumber: 45,
                                columnNumber: 24
                            }, this) : null
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/_shared/components/layout/MobileTabBar.tsx",
                        lineNumber: 42,
                        columnNumber: 9
                    }, this)
                }, tab.label, false, {
                    fileName: "[project]/src/app/_shared/components/layout/MobileTabBar.tsx",
                    lineNumber: 41,
                    columnNumber: 62
                }, this);
            })
        }, void 0, false, {
            fileName: "[project]/src/app/_shared/components/layout/MobileTabBar.tsx",
            lineNumber: 40,
            columnNumber: 5
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/layout/MobileTabBar.tsx",
        lineNumber: 39,
        columnNumber: 10
    }, this);
}
_s(MobileTabBar, "QGxUPfEp4jZfSsqBHUJBOf/PdeQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AppPath$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppPath"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$CartProvider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCart"]
    ];
});
_c = MobileTabBar;
var _c;
__turbopack_context__.k.register(_c, "MobileTabBar");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/components/layout/YoutubePlaylistPlayer.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "YoutubePlaylistPlayer",
    ()=>YoutubePlaylistPlayer
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$AnimatePresence$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/components/AnimatePresence/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/render/components/motion/proxy.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/utils/reduced-motion/use-reduced-motion.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/react-fontawesome/index.es.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/free-solid-svg-icons/index.mjs [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
;
const PLAYLIST_ID = 'PLTRU2u_bXJop_-ypehMMWgKUv1J-edMWI';
const DISMISS_KEY = 'cg-yt-player-dismissed';
function YoutubePlaylistPlayer({ visible }) {
    _s();
    const [ready, setReady] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [playing, setPlaying] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const [muted, setMuted] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const [dismissed, setDismissed] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const [title, setTitle] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('');
    const [revealed, setRevealed] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const mountRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const playerRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const reduceMotion = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useReducedMotion"])();
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "YoutubePlaylistPlayer.useEffect": ()=>{
            try {
                setDismissed(window.sessionStorage.getItem(DISMISS_KEY) === '1');
            } catch  {
                setDismissed(false);
            }
        }
    }["YoutubePlaylistPlayer.useEffect"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "YoutubePlaylistPlayer.useEffect": ()=>{
            if (visible) setRevealed(true);
        }
    }["YoutubePlaylistPlayer.useEffect"], [
        visible
    ]);
    // Mounts outside React's tree: the YouTube API replaces this element with its own
    // <iframe>, and React must never know about or re-diff that child (see insertBefore
    // crashes if a React-rendered node is handed directly to YT.Player).
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "YoutubePlaylistPlayer.useEffect": ()=>{
            if (dismissed || !revealed || !mountRef.current) return;
            let active = true;
            const mount = document.createElement('div');
            mountRef.current.appendChild(mount);
            const create = {
                "YoutubePlaylistPlayer.useEffect.create": ()=>{
                    if (!active || playerRef.current) return;
                    playerRef.current = new window.YT.Player(mount, {
                        height: '1',
                        width: '1',
                        playerVars: {
                            listType: 'playlist',
                            list: PLAYLIST_ID,
                            autoplay: 1,
                            mute: 1,
                            playsinline: 1,
                            controls: 0,
                            modestbranding: 1,
                            rel: 0
                        },
                        events: {
                            onReady: {
                                "YoutubePlaylistPlayer.useEffect.create": (event)=>{
                                    if (active) {
                                        event.target.mute();
                                        event.target.playVideo();
                                        setReady(true);
                                        setTitle(event.target.getVideoData().title ?? '');
                                    }
                                }
                            }["YoutubePlaylistPlayer.useEffect.create"],
                            onStateChange: {
                                "YoutubePlaylistPlayer.useEffect.create": (event)=>{
                                    if (!active) return;
                                    if (event.data === 0 || event.data === 2) setPlaying(false);
                                    if (event.data === window.YT?.PlayerState.PLAYING) setPlaying(true);
                                    setTitle(event.target.getVideoData().title ?? '');
                                }
                            }["YoutubePlaylistPlayer.useEffect.create"]
                        }
                    });
                }
            }["YoutubePlaylistPlayer.useEffect.create"];
            const previous = window.onYouTubeIframeAPIReady;
            const onApiReady = {
                "YoutubePlaylistPlayer.useEffect.onApiReady": ()=>{
                    previous?.();
                    create();
                }
            }["YoutubePlaylistPlayer.useEffect.onApiReady"];
            if (window.YT?.Player) create();
            else {
                window.onYouTubeIframeAPIReady = onApiReady;
                if (!document.getElementById('cg-yt-iframe-api')) {
                    const script = document.createElement('script');
                    script.id = 'cg-yt-iframe-api';
                    script.src = 'https://www.youtube.com/iframe_api';
                    document.head.appendChild(script);
                }
            }
            return ({
                "YoutubePlaylistPlayer.useEffect": ()=>{
                    active = false;
                    if (window.onYouTubeIframeAPIReady === onApiReady) window.onYouTubeIframeAPIReady = previous;
                    playerRef.current?.destroy();
                    playerRef.current = null;
                    mount.remove();
                }
            })["YoutubePlaylistPlayer.useEffect"];
        }
    }["YoutubePlaylistPlayer.useEffect"], [
        dismissed,
        revealed
    ]);
    const togglePlay = ()=>{
        if (!playerRef.current) return;
        playing ? playerRef.current.pauseVideo() : playerRef.current.playVideo();
        setPlaying(!playing);
    };
    const toggleMute = ()=>{
        if (!playerRef.current) return;
        muted ? playerRef.current.unMute() : playerRef.current.mute();
        setMuted(!muted);
    };
    const dismiss = ()=>{
        setDismissed(true);
        try {
            window.sessionStorage.setItem(DISMISS_KEY, '1');
        } catch  {}
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                ref: mountRef,
                className: "pointer-events-none fixed -left-[9999px] -top-[9999px] h-px w-px overflow-hidden"
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/layout/YoutubePlaylistPlayer.tsx",
                lineNumber: 95,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$AnimatePresence$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AnimatePresence"], {
                initial: false,
                children: !dismissed && visible && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].div, {
                    role: "group",
                    "aria-label": "Playlist Coração Gaúcho",
                    initial: reduceMotion ? false : {
                        opacity: 0,
                        y: 10
                    },
                    animate: {
                        opacity: 1,
                        y: 0
                    },
                    exit: {
                        opacity: 0,
                        y: reduceMotion ? 0 : 10
                    },
                    transition: {
                        duration: reduceMotion ? 0 : .2,
                        ease: [
                            .23,
                            1,
                            .32,
                            1
                        ]
                    },
                    className: "cg-float-left fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-[140] flex h-12 w-[min(17.5rem,calc(100vw-5.5rem))] items-center gap-1.5 rounded-full border border-white/15 bg-gaucho-night/95 pl-1 pr-1 text-white shadow-[0_8px_25px_rgba(0,0,0,.3)] backdrop-blur sm:left-6 sm:gap-2",
                    children: [
                        ready ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            onClick: togglePlay,
                            "aria-label": playing ? 'Pausar música' : 'Tocar música',
                            className: "flex size-9 shrink-0 items-center justify-center rounded-full bg-gaucho-gold text-gaucho-ink hover:bg-gaucho-snow",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                icon: playing ? __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faPause"] : __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faPlay"],
                                className: "text-sm"
                            }, void 0, false, {
                                fileName: "[project]/src/app/_shared/components/layout/YoutubePlaylistPlayer.tsx",
                                lineNumber: 107,
                                columnNumber: 15
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/src/app/_shared/components/layout/YoutubePlaylistPlayer.tsx",
                            lineNumber: 106,
                            columnNumber: 22
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                            href: `https://www.youtube.com/playlist?list=${PLAYLIST_ID}`,
                            target: "_blank",
                            rel: "noopener noreferrer",
                            "aria-label": "Abrir playlist no YouTube",
                            className: "flex size-9 shrink-0 items-center justify-center rounded-full bg-gaucho-gold text-gaucho-ink hover:bg-gaucho-snow",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faPlay"],
                                className: "text-sm"
                            }, void 0, false, {
                                fileName: "[project]/src/app/_shared/components/layout/YoutubePlaylistPlayer.tsx",
                                lineNumber: 109,
                                columnNumber: 15
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/src/app/_shared/components/layout/YoutubePlaylistPlayer.tsx",
                            lineNumber: 108,
                            columnNumber: 25
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "min-w-0 flex-1",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "flex items-center gap-1 text-[10px] font-bold text-gaucho-gold",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faMusic"]
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/_shared/components/layout/YoutubePlaylistPlayer.tsx",
                                            lineNumber: 112,
                                            columnNumber: 93
                                        }, this),
                                        ready && playing ? 'Tocando agora' : 'Playlist'
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/_shared/components/layout/YoutubePlaylistPlayer.tsx",
                                    lineNumber: 112,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "truncate text-xs font-bold text-white/90",
                                    children: title || 'Coração Gaúcho'
                                }, void 0, false, {
                                    fileName: "[project]/src/app/_shared/components/layout/YoutubePlaylistPlayer.tsx",
                                    lineNumber: 113,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/_shared/components/layout/YoutubePlaylistPlayer.tsx",
                            lineNumber: 111,
                            columnNumber: 13
                        }, this),
                        ready && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            onClick: toggleMute,
                            "aria-label": muted ? 'Ativar som' : 'Silenciar',
                            className: "flex size-9 shrink-0 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/10 hover:text-gaucho-gold",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                icon: muted ? __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faVolumeXmark"] : __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faVolumeHigh"],
                                className: "text-xs"
                            }, void 0, false, {
                                fileName: "[project]/src/app/_shared/components/layout/YoutubePlaylistPlayer.tsx",
                                lineNumber: 116,
                                columnNumber: 15
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/src/app/_shared/components/layout/YoutubePlaylistPlayer.tsx",
                            lineNumber: 115,
                            columnNumber: 23
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            onClick: dismiss,
                            "aria-label": "Fechar player",
                            className: "flex size-9 shrink-0 items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/10 hover:text-white",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faXmark"],
                                className: "text-xs"
                            }, void 0, false, {
                                fileName: "[project]/src/app/_shared/components/layout/YoutubePlaylistPlayer.tsx",
                                lineNumber: 119,
                                columnNumber: 15
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/src/app/_shared/components/layout/YoutubePlaylistPlayer.tsx",
                            lineNumber: 118,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/_shared/components/layout/YoutubePlaylistPlayer.tsx",
                    lineNumber: 98,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/layout/YoutubePlaylistPlayer.tsx",
                lineNumber: 96,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/_shared/components/layout/YoutubePlaylistPlayer.tsx",
        lineNumber: 94,
        columnNumber: 5
    }, this);
}
_s(YoutubePlaylistPlayer, "6t+H/GLHmrCjHiFCqkdIAAgoljY=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useReducedMotion"]
    ];
});
_c = YoutubePlaylistPlayer;
var _c;
__turbopack_context__.k.register(_c, "YoutubePlaylistPlayer");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "PromotionalCtaModal",
    ()=>PromotionalCtaModal
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/utils/hosts.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$image$2d$component$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__Image__as__default$3e$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/image-component.js [app-client] (ecmascript) <export Image as default>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/render/components/motion/proxy.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/utils/reduced-motion/use-reduced-motion.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/react-fontawesome/index.es.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/free-solid-svg-icons/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$brands$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/free-brands-svg-icons/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$promotional$2d$cta$2f$promotionalCtaDefinitions$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/promotional-cta/promotionalCtaDefinitions.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
;
;
;
;
const socialLinks = [
    {
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$brands$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faWhatsapp"],
        label: 'WhatsApp',
        href: 'https://wa.me/554892210952?text=Ol%C3%A1%21%20Vim%20pelo%20site%20do%20GD%20Cora%C3%A7%C3%A3o%20Ga%C3%BAcho%20e%20gostaria%20de%20mais%20informa%C3%A7%C3%B5es.'
    },
    {
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$brands$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faInstagram"],
        label: 'Instagram',
        href: 'https://www.instagram.com/gdcoracaogaucho/'
    },
    {
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$brands$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faYoutube"],
        label: 'YouTube',
        href: 'https://www.youtube.com/@nossoscaminhos_gdcoracaogaucho'
    }
];
function PromotionalCtaModal({ cta, onClose, onAction }) {
    _s();
    const dialogRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const previousFocus = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const reduceMotion = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useReducedMotion"])();
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "PromotionalCtaModal.useEffect": ()=>{
            previousFocus.current = document.activeElement;
            const body = document.body;
            const scrollY = window.scrollY;
            const padding = window.innerWidth - document.documentElement.clientWidth;
            body.style.overflow = 'hidden';
            body.style.paddingRight = `${padding}px`;
            dialogRef.current?.focus();
            const keydown = {
                "PromotionalCtaModal.useEffect.keydown": (event)=>{
                    if (event.key === 'Escape') onClose();
                    if (event.key !== 'Tab') return;
                    const nodes = dialogRef.current?.querySelectorAll('a[href],button:not([disabled])');
                    if (!nodes?.length) return;
                    const first = nodes[0];
                    const last = nodes[nodes.length - 1];
                    if (event.shiftKey && document.activeElement === first) {
                        event.preventDefault();
                        last.focus();
                    } else if (!event.shiftKey && document.activeElement === last) {
                        event.preventDefault();
                        first.focus();
                    }
                }
            }["PromotionalCtaModal.useEffect.keydown"];
            document.addEventListener('keydown', keydown);
            return ({
                "PromotionalCtaModal.useEffect": ()=>{
                    document.removeEventListener('keydown', keydown);
                    body.style.overflow = '';
                    body.style.paddingRight = '';
                    window.scrollTo(0, scrollY);
                    previousFocus.current?.focus();
                }
            })["PromotionalCtaModal.useEffect"];
        }
    }["PromotionalCtaModal.useEffect"], [
        onClose
    ]);
    const theme = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$promotional$2d$cta$2f$promotionalCtaDefinitions$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ctaThemeClasses"][cta.theme];
    const modalMotion = reduceMotion ? {
        initial: {
            opacity: 0
        },
        animate: {
            opacity: 1
        },
        exit: {
            opacity: 0
        },
        transition: {
            duration: 0.12
        }
    } : {
        initial: {
            opacity: 0,
            scale: 0.94,
            y: 18
        },
        animate: {
            opacity: 1,
            scale: 1,
            y: 0
        },
        exit: {
            opacity: 0,
            scale: 0.96,
            y: 10
        },
        transition: {
            duration: 0.28,
            ease: [
                0.22,
                1,
                0.36,
                1
            ]
        }
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].div, {
        initial: {
            opacity: 0
        },
        animate: {
            opacity: 1
        },
        exit: {
            opacity: 0
        },
        transition: {
            duration: 0.2
        },
        className: "fixed inset-0 z-[300] flex items-center justify-center bg-black/80 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] backdrop-blur-sm",
        onMouseDown: (event)=>event.target === event.currentTarget && onClose(),
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].div, {
            ...modalMotion,
            ref: dialogRef,
            tabIndex: -1,
            role: "dialog",
            "aria-modal": "true",
            "aria-labelledby": `cta-title-${cta.id}`,
            "aria-describedby": `cta-description-${cta.id}`,
            className: "relative grid max-h-[92vh] w-[92vw] max-w-[860px] overflow-y-auto rounded-3xl border border-white/15 bg-[#0b100d] text-white shadow-[0_30px_100px_rgba(0,0,0,.8)] outline-none md:grid-cols-[1.08fr_.92fr] md:overflow-hidden",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    onClick: onClose,
                    "aria-label": "Fechar promoção",
                    className: "sticky right-4 top-4 z-20 ml-auto mr-4 mt-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/80 text-xl transition-colors hover:border-gaucho-gold md:absolute",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faXmark"]
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx",
                        lineNumber: 31,
                        columnNumber: 272
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx",
                    lineNumber: 31,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "order-2 flex flex-col justify-center p-6 pt-3 md:order-1 md:p-10",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: `w-fit rounded-full px-4 py-2 text-[11px] font-black tracking-[.18em] ${theme.badge}`,
                            children: cta.badge
                        }, void 0, false, {
                            fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx",
                            lineNumber: 32,
                            columnNumber: 89
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                            id: `cta-title-${cta.id}`,
                            className: "mt-5 font-display text-4xl font-black leading-[1.04] md:text-5xl",
                            children: [
                                cta.title,
                                " ",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "text-gaucho-gold",
                                    children: cta.highlight
                                }, void 0, false, {
                                    fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx",
                                    lineNumber: 32,
                                    columnNumber: 331
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx",
                            lineNumber: 32,
                            columnNumber: 211
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            id: `cta-description-${cta.id}`,
                            className: "mt-4 max-w-xl leading-7 text-white/70",
                            children: cta.description
                        }, void 0, false, {
                            fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx",
                            lineNumber: 32,
                            columnNumber: 393
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "mt-7 grid gap-3 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(CtaAction, {
                                    action: cta.primaryAction,
                                    primary: true,
                                    className: theme.accent,
                                    onClick: onAction
                                }, void 0, false, {
                                    fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx",
                                    lineNumber: 32,
                                    columnNumber: 578
                                }, this),
                                cta.secondaryAction && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(CtaAction, {
                                    action: cta.secondaryAction,
                                    onClick: onAction
                                }, void 0, false, {
                                    fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx",
                                    lineNumber: 32,
                                    columnNumber: 693
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx",
                            lineNumber: 32,
                            columnNumber: 500
                        }, this),
                        cta.socialRow && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "mt-5 flex items-center gap-3",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "text-xs font-bold uppercase tracking-wide text-white/45",
                                    children: "Siga em todas as redes"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx",
                                    lineNumber: 33,
                                    columnNumber: 73
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex gap-2",
                                    children: socialLinks.map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                            href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["appHref"])(item.href),
                                            target: "_blank",
                                            rel: "noopener noreferrer",
                                            "aria-label": item.label,
                                            onClick: onAction,
                                            className: "flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-gaucho-gold hover:text-gaucho-gold",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                                icon: item.icon,
                                                className: "text-sm"
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx",
                                                lineNumber: 33,
                                                columnNumber: 531
                                            }, this)
                                        }, item.label, false, {
                                            fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx",
                                            lineNumber: 33,
                                            columnNumber: 231
                                        }, this))
                                }, void 0, false, {
                                    fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx",
                                    lineNumber: 33,
                                    columnNumber: 176
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx",
                            lineNumber: 33,
                            columnNumber: 27
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            onClick: onClose,
                            className: "mt-4 min-h-11 text-sm font-bold text-white/55 transition-colors hover:text-white",
                            children: "Agora não"
                        }, void 0, false, {
                            fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx",
                            lineNumber: 34,
                            columnNumber: 9
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx",
                    lineNumber: 32,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "relative order-1 h-52 overflow-hidden md:order-2 md:h-auto md:min-h-[480px]",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$image$2d$component$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__Image__as__default$3e$__["default"], {
                            src: cta.image,
                            alt: "",
                            fill: true,
                            sizes: "(max-width: 768px) 92vw, 390px",
                            className: "object-cover"
                        }, void 0, false, {
                            fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx",
                            lineNumber: 35,
                            columnNumber: 100
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: `absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r ${theme.glow}`
                        }, void 0, false, {
                            fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx",
                            lineNumber: 35,
                            columnNumber: 200
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx",
                    lineNumber: 35,
                    columnNumber: 7
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx",
            lineNumber: 30,
            columnNumber: 5
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx",
        lineNumber: 29,
        columnNumber: 10
    }, this);
}
_s(PromotionalCtaModal, "ZQcW4vCJPFWSaXm+y99en6etitA=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useReducedMotion"]
    ];
});
_c = PromotionalCtaModal;
function CtaAction({ action, primary = false, className = '', onClick }) {
    const classes = `btn-premium flex min-h-12 items-center justify-center rounded-xl px-5 py-3 text-center text-sm font-black transition-colors ${primary ? className : 'border border-white/25 bg-white/5 hover:bg-white/10'}`;
    return action.external ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
        href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["appHref"])(action.href),
        target: "_blank",
        rel: "noopener noreferrer",
        "aria-label": action.ariaLabel,
        onClick: onClick,
        className: classes,
        children: action.label
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx",
        lineNumber: 39,
        columnNumber: 417
    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
        href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["appHref"])(action.href),
        onClick: onClick,
        className: classes,
        children: action.label
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx",
        lineNumber: 39,
        columnNumber: 579
    }, this);
}
_c1 = CtaAction;
var _c, _c1;
__turbopack_context__.k.register(_c, "PromotionalCtaModal");
__turbopack_context__.k.register(_c1, "CtaAction");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/components/promotional-cta/PromotionalCtaProvider.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "PromotionalCtaProvider",
    ()=>PromotionalCtaProvider
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AppPath$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/providers/AppPath.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$AnimatePresence$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/components/AnimatePresence/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$promotional$2d$cta$2f$PromotionalCtaModal$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/promotional-cta/PromotionalCtaModal.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$promotional$2d$cta$2f$promotionalCtaDefinitions$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/promotional-cta/promotionalCtaDefinitions.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$promotional$2d$cta$2f$usePromotionalCta$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/promotional-cta/usePromotionalCta.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$consent$2f$ConsentProvider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/app/_shared/components/consent/ConsentProvider.tsx [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$cookies$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/utils/cookies.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
;
;
;
const STORAGE_KEY = 'gd-coracao-gaucho-promotional-ctas-v1';
const SESSION_KEY = `${STORAGE_KEY}-session`;
const DAY = 24 * 60 * 60 * 1000;
const INTERVAL = 90 * 1000;
const emptyLocal = ()=>({
        items: {}
    });
const emptySession = ()=>({
        count: 0,
        lastShownAt: 0,
        seen: []
    });
// Histórico de exibição: cookie de 30 dias só com consentimento de "Preferências"; sem ele, dura a sessão.
const CTA_COOKIE = 'cg_cta';
let persistent = false;
function read(key, fallback) {
    try {
        const value = persistent ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$cookies$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["readCookie"])(CTA_COOKIE) : window.sessionStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    } catch  {
        return fallback;
    }
}
function readSession() {
    try {
        const value = window.sessionStorage.getItem(SESSION_KEY);
        return value ? JSON.parse(value) : emptySession();
    } catch  {
        return emptySession();
    }
}
function write(key, value, session = false) {
    try {
        if (!session && persistent) (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$cookies$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["writeCookie"])(CTA_COOKIE, JSON.stringify(value), 30 * 24 * 60 * 60);
        else window.sessionStorage.setItem(key, JSON.stringify(value));
    } catch  {}
}
// A home tem seus próprios CTAs. Navegação de compra, acesso e pagamento não abre promoções.
function routeBlocksAll(pathname) {
    return pathname === '/' || /^\/(loja|carrinho|checkout|pagamento|login|cadastro|recuperar-senha|inscricao|admin|minha-conta|aulas|pedido|termo)(\/|$)/.test(pathname);
}
function allowedOnRoute(cta, pathname) {
    if (cta.id === 'new-events-classes' && pathname === '/curso') return false;
    if (cta.id === 'graduation-albums' && pathname.startsWith('/blog')) return false;
    return true;
}
function interactionBlocksModal() {
    if (document.visibilityState !== 'visible' || document.fullscreenElement) return true;
    const active = document.activeElement;
    if (active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement || active instanceof HTMLSelectElement || active?.getAttribute('contenteditable') === 'true') return true;
    return Boolean(document.querySelector('dialog[open], [role="dialog"], [role="menu"], [aria-modal="true"], [class*="fixed"][class*="inset-0"]'));
}
function PromotionalCtaProvider({ children }) {
    _s();
    const { consent, decided } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$consent$2f$ConsentProvider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["useConsent"])();
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "PromotionalCtaProvider.useEffect": ()=>{
            persistent = Boolean(consent?.preferences);
        }
    }["PromotionalCtaProvider.useEffect"], [
        consent
    ]);
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AppPath$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppPath"])();
    const [active, setActive] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [armed, setArmed] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const closeReason = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])('dismissedAt');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "PromotionalCtaProvider.useEffect": ()=>{
            if (routeBlocksAll(pathname)) {
                setActive(null);
                return;
            }
            const timer = window.setTimeout({
                "PromotionalCtaProvider.useEffect.timer": ()=>setArmed(true)
            }["PromotionalCtaProvider.useEffect.timer"], 25_000);
            const scroll = {
                "PromotionalCtaProvider.useEffect.scroll": ()=>{
                    const available = document.documentElement.scrollHeight - window.innerHeight;
                    if (available > 0 && window.scrollY / available >= .35) setArmed(true);
                }
            }["PromotionalCtaProvider.useEffect.scroll"];
            window.addEventListener('scroll', scroll, {
                passive: true
            });
            scroll();
            return ({
                "PromotionalCtaProvider.useEffect": ()=>{
                    clearTimeout(timer);
                    window.removeEventListener('scroll', scroll);
                }
            })["PromotionalCtaProvider.useEffect"];
        }
    }["PromotionalCtaProvider.useEffect"], [
        pathname
    ]);
    const choose = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "PromotionalCtaProvider.useCallback[choose]": ()=>{
            if (!decided || !armed || active || routeBlocksAll(pathname) || interactionBlocksModal()) return;
            const session = readSession();
            const now = Date.now();
            if (session.count >= 2 || now - session.lastShownAt < INTERVAL) return;
            const local = read(STORAGE_KEY, emptyLocal());
            const next = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$promotional$2d$cta$2f$promotionalCtaDefinitions$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["promotionalCtaDefinitions"].filter({
                "PromotionalCtaProvider.useCallback[choose]": (cta)=>allowedOnRoute(cta, pathname) && !session.seen.includes(cta.id) && now - (local.items[cta.id]?.lastShownAt ?? 0) >= DAY
            }["PromotionalCtaProvider.useCallback[choose]"]).sort({
                "PromotionalCtaProvider.useCallback[choose]": (a, b)=>b.priority - a.priority
            }["PromotionalCtaProvider.useCallback[choose]"])[0];
            if (!next) return;
            const updatedSession = {
                count: session.count + 1,
                lastShownAt: now,
                seen: [
                    ...session.seen,
                    next.id
                ]
            };
            const updatedLocal = {
                items: {
                    ...local.items,
                    [next.id]: {
                        ...local.items[next.id],
                        lastShownAt: now
                    }
                }
            };
            write(SESSION_KEY, updatedSession, true);
            write(STORAGE_KEY, updatedLocal);
            closeReason.current = 'dismissedAt';
            setActive(next);
        }
    }["PromotionalCtaProvider.useCallback[choose]"], [
        active,
        armed,
        pathname,
        decided
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "PromotionalCtaProvider.useEffect": ()=>{
            if (!armed || active) return;
            choose();
            const timer = window.setInterval(choose, 2_000);
            return ({
                "PromotionalCtaProvider.useEffect": ()=>clearInterval(timer)
            })["PromotionalCtaProvider.useEffect"];
        }
    }["PromotionalCtaProvider.useEffect"], [
        active,
        armed,
        choose
    ]);
    const close = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "PromotionalCtaProvider.useCallback[close]": (clicked = false)=>{
            setActive({
                "PromotionalCtaProvider.useCallback[close]": (current)=>{
                    if (!current) return null;
                    const local = read(STORAGE_KEY, emptyLocal());
                    const field = clicked ? 'clickedAt' : closeReason.current;
                    write(STORAGE_KEY, {
                        items: {
                            ...local.items,
                            [current.id]: {
                                ...local.items[current.id],
                                [field]: Date.now()
                            }
                        }
                    });
                    return null;
                }
            }["PromotionalCtaProvider.useCallback[close]"]);
        }
    }["PromotionalCtaProvider.useCallback[close]"], []);
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "PromotionalCtaProvider.useMemo[context]": ()=>({
                active,
                close
            })
    }["PromotionalCtaProvider.useMemo[context]"], [
        active,
        close
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$promotional$2d$cta$2f$usePromotionalCta$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PromotionalCtaContext"].Provider, {
        value: context,
        children: [
            children,
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$AnimatePresence$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AnimatePresence"], {
                children: active && !routeBlocksAll(pathname) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$promotional$2d$cta$2f$PromotionalCtaModal$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PromotionalCtaModal"], {
                    cta: active,
                    onClose: ()=>close(false),
                    onAction: ()=>{
                        closeReason.current = 'clickedAt';
                        close(true);
                    }
                }, active.id, false, {
                    fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaProvider.tsx",
                    lineNumber: 53,
                    columnNumber: 125
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaProvider.tsx",
                lineNumber: 53,
                columnNumber: 68
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/_shared/components/promotional-cta/PromotionalCtaProvider.tsx",
        lineNumber: 53,
        columnNumber: 10
    }, this);
}
_s(PromotionalCtaProvider, "0tWRcES+wl0PUUkcQThBhHxJruY=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$consent$2f$ConsentProvider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["useConsent"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AppPath$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppPath"]
    ];
});
_c = PromotionalCtaProvider;
var _c;
__turbopack_context__.k.register(_c, "PromotionalCtaProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/components/promotional-cta/promotionalCtaDefinitions.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "ctaThemeClasses",
    ()=>ctaThemeClasses,
    "promotionalCtaDefinitions",
    ()=>promotionalCtaDefinitions
]);
const promotionalCtaDefinitions = [
    {
        id: 'bilheteria-social',
        badge: 'NOVIDADE',
        title: 'Ingressos, cursos e pilcha',
        highlight: 'na loja oficial',
        description: 'Compre ingressos dos bailes, inscrições e produtos do grupo com Pix, boleto ou cartão, e siga nossas redes para não perder nenhuma novidade.',
        image: '/assets/bg-hero.png',
        theme: 'ticketing',
        priority: 100,
        primaryAction: {
            label: 'Entrar na loja',
            href: '/loja'
        },
        secondaryAction: {
            label: 'Seguir no Instagram',
            href: 'https://www.instagram.com/gdcoracaogaucho/',
            external: true,
            ariaLabel: 'Seguir o GD Coração Gaúcho no Instagram'
        },
        socialRow: true
    },
    {
        id: 'youtube-channel',
        badge: 'NO YOUTUBE',
        title: 'Bailes, ensaios e bastidores',
        highlight: 'direto no YouTube',
        description: 'Inscreva-se no nosso canal e acompanhe vídeos completos de bailes, apresentações e bastidores do Coração Gaúcho.',
        image: '/assets/Foto_sobre_1.jpg',
        theme: 'youtube',
        priority: 90,
        primaryAction: {
            label: 'Inscrever-se no canal',
            href: 'https://www.youtube.com/@nossoscaminhos_gdcoracaogaucho',
            external: true,
            ariaLabel: 'Inscrever-se no canal do YouTube do Coração Gaúcho'
        }
    },
    {
        id: 'new-events-classes',
        badge: 'FIQUE POR DENTRO',
        title: 'Novos bailes, eventos e',
        highlight: 'turmas toda semana',
        description: 'Cada novo baile, evento ou turma de curso aparece primeiro por aqui. Confira o que está disponível agora.',
        image: '/assets/bg-hero.png',
        theme: 'events',
        priority: 80,
        primaryAction: {
            label: 'Ver a agenda',
            href: '/loja?categoria=ingressos'
        },
        secondaryAction: {
            label: 'Conhecer o curso',
            href: '/curso'
        }
    },
    {
        id: 'online-courses',
        badge: 'NOVO',
        title: 'Aprenda a dançar',
        highlight: 'em casa, no seu ritmo',
        description: 'Aulas online gravadas pelos professores do Coração Gaúcho. Assista no celular, computador ou TV.',
        image: '/assets/Foto_sobre_1.jpg',
        theme: 'events',
        priority: 95,
        primaryAction: {
            label: 'Ver cursos online',
            href: '/loja?categoria=cursos-online'
        }
    },
    {
        id: 'graduation-albums',
        badge: 'MOMENTOS ESPECIAIS',
        title: 'Confira nossos',
        highlight: 'álbuns de formatura',
        description: 'Reviva apresentações, formaturas e celebrações registradas ao longo da nossa história.',
        image: '/assets/ChatGPT Image 10 de jul. de 2026, 19_19_18.png',
        theme: 'albums',
        priority: 40,
        primaryAction: {
            label: 'Ver álbuns de formatura',
            href: '/blog'
        }
    }
];
const ctaThemeClasses = {
    ticketing: {
        accent: 'bg-gaucho-red hover:bg-red-700',
        glow: 'from-red-950/20 via-black/80 to-red-950/70',
        badge: 'bg-gaucho-red'
    },
    events: {
        accent: 'bg-gaucho-gold text-black hover:bg-yellow-400',
        glow: 'from-yellow-950/20 via-black/80 to-yellow-950/70',
        badge: 'bg-gaucho-gold text-black'
    },
    albums: {
        accent: 'bg-purple-700 hover:bg-purple-600',
        glow: 'from-purple-950/20 via-black/80 to-purple-950/70',
        badge: 'bg-purple-700'
    },
    youtube: {
        accent: 'bg-red-600 hover:bg-red-500',
        glow: 'from-red-950/30 via-black/80 to-black/90',
        badge: 'bg-red-600'
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/components/promotional-cta/usePromotionalCta.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "PromotionalCtaContext",
    ()=>PromotionalCtaContext,
    "usePromotionalCta",
    ()=>usePromotionalCta
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
'use client';
;
const PromotionalCtaContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(null);
function usePromotionalCta() {
    _s();
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(PromotionalCtaContext);
    if (!value) throw new Error('usePromotionalCta deve ser usado dentro do provider');
    return value;
}
_s(usePromotionalCta, "ksutO2/Ix3UeCrGnhyM+QEP505Y=");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/components/providers/AppPath.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "AppPathProvider",
    ()=>AppPathProvider,
    "useAppPath",
    ()=>useAppPath
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
'use client';
;
;
// Caminho da rota interna (/loja/eventos/x, /admin/alunos), igual em qualquer domínio. No domínio da loja ou do
// painel, usePathname() devolve o caminho público (/eventos/x, /alunos), sem o prefixo que as regras de tela esperam.
const AppPathContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(null);
function routePath(segments) {
    const parts = segments.filter((segment)=>segment && !segment.startsWith('(') && !segment.startsWith('__'));
    return `/${parts.join('/')}`;
}
function AppPathProvider({ children }) {
    _s();
    const segments = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useSelectedLayoutSegments"])();
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AppPathContext.Provider, {
        value: routePath(segments),
        children: children
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/providers/AppPath.tsx",
        lineNumber: 17,
        columnNumber: 10
    }, this);
}
_s(AppPathProvider, "rM3kjfgqLVRUm9rJ6/1ejWavzak=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useSelectedLayoutSegments"]
    ];
});
_c = AppPathProvider;
function useAppPath() {
    _s1();
    const fromRoot = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(AppPathContext);
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"])() ?? '/';
    return fromRoot ?? pathname;
}
_s1(useAppPath, "ccvmSO1A10H+WefpAXgjwySJb9w=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"]
    ];
});
var _c;
__turbopack_context__.k.register(_c, "AppPathProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/components/providers/AuthProvider.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "AuthProvider",
    ()=>AuthProvider,
    "useAuth",
    ()=>useAuth
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$account$2f$authService$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/account/authService.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
'use client';
;
;
const AuthContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(null);
function AuthProvider({ children }) {
    _s();
    const [user, setUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const refresh = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "AuthProvider.useCallback[refresh]": async ()=>{
            try {
                const result = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$account$2f$authService$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["authService"].getSession();
                setUser(result?.user ?? null);
            } catch  {
                setUser(null);
            } finally{
                setLoading(false);
            }
        }
    }["AuthProvider.useCallback[refresh]"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "AuthProvider.useEffect": ()=>{
            refresh();
        }
    }["AuthProvider.useEffect"], [
        refresh
    ]);
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "AuthProvider.useMemo[value]": ()=>({
                user,
                loading,
                refresh,
                signIn: ({
                    "AuthProvider.useMemo[value]": async (email, password)=>{
                        const result = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$account$2f$authService$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["authService"].signIn(email, password);
                        setUser(result?.user ?? null);
                    }
                })["AuthProvider.useMemo[value]"],
                signUp: ({
                    "AuthProvider.useMemo[value]": async (data)=>{
                        const result = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$account$2f$authService$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["authService"].signUp(data);
                        setUser(result?.user ?? null);
                    }
                })["AuthProvider.useMemo[value]"],
                signOut: ({
                    "AuthProvider.useMemo[value]": async ()=>{
                        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$account$2f$authService$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["authService"].signOut();
                        setUser(null);
                    }
                })["AuthProvider.useMemo[value]"]
            })
    }["AuthProvider.useMemo[value]"], [
        user,
        loading,
        refresh
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AuthContext.Provider, {
        value: value,
        children: children
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/providers/AuthProvider.tsx",
        lineNumber: 32,
        columnNumber: 10
    }, this);
}
_s(AuthProvider, "yijIflUpvk4R5h89odLpAGUIlA4=");
_c = AuthProvider;
function useAuth() {
    _s1();
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(AuthContext);
    if (!value) throw new Error('useAuth precisa do AuthProvider');
    return value;
}
_s1(useAuth, "ksutO2/Ix3UeCrGnhyM+QEP505Y=");
var _c;
__turbopack_context__.k.register(_c, "AuthProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/components/providers/CartProvider.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "CartProvider",
    ()=>CartProvider,
    "cartKey",
    ()=>cartKey,
    "singleUnit",
    ()=>singleUnit,
    "toCheckoutLines",
    ()=>toCheckoutLines,
    "useCart",
    ()=>useCart
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$store$2f$cartService$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/store/cartService.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AuthProvider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/providers/AuthProvider.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$store$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/store/types.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
'use client';
;
;
;
;
const CartContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(null);
const cartKey = {
    event: (id)=>`EVENT:${id}`,
    product: (id, variantId)=>`PRODUCT:${id}:${variantId ?? 'u'}`,
    course: (id)=>`COURSE:${id}`
};
const singleUnit = (item)=>item.kind === 'COURSE' || item.snapshot.type === 'CURSO';
const clamp = (item, quantity)=>singleUnit(item) ? 1 : Math.max(1, Math.min(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$store$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MAX_CART_QUANTITY"], Math.trunc(quantity)));
const blankHolders = (quantity, holders)=>Array.from({
        length: quantity
    }, (_, index)=>({
            name: holders?.[index]?.name ?? '',
            cpf: holders?.[index]?.cpf ?? ''
        }));
const toLine = (item)=>item.kind === 'PRODUCT' ? {
        productId: item.refId,
        variantId: item.variantId,
        quantity: item.quantity
    } : item.kind === 'COURSE' ? {
        courseId: item.refId,
        quantity: 1
    } : {
        eventId: Number(item.refId),
        quantity: item.quantity,
        holders: blankHolders(item.quantity, item.holders)
    };
function toCheckoutLines(items) {
    return items.map(toLine);
}
function CartProvider({ children }) {
    _s();
    const { user, loading: authLoading } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AuthProvider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"])();
    const [items, setItems] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [ready, setReady] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('');
    const queue = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(Promise.resolve());
    const pending = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(0);
    const sync = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "CartProvider.useCallback[sync]": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$store$2f$cartService$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["cartService"].get().then({
                "CartProvider.useCallback[sync]": (server)=>{
                    setItems(server);
                    setError('');
                }
            }["CartProvider.useCallback[sync]"]).catch({
                "CartProvider.useCallback[sync]": ()=>setError('Não foi possível carregar seu carrinho agora.')
            }["CartProvider.useCallback[sync]"])
    }["CartProvider.useCallback[sync]"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "CartProvider.useEffect": ()=>{
            if (authLoading) return;
            pending.current = 0;
            sync().finally({
                "CartProvider.useEffect": ()=>setReady(true)
            }["CartProvider.useEffect"]);
        }
    }["CartProvider.useEffect"], [
        authLoading,
        user?.id,
        sync
    ]);
    const run = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "CartProvider.useCallback[run]": (optimistic, request)=>{
            setItems(optimistic);
            setError('');
            pending.current += 1;
            const update = queue.current.then(request).then({
                "CartProvider.useCallback[run].update": (server)=>{
                    pending.current -= 1;
                    if (pending.current === 0) setItems(server);
                    return true;
                }
            }["CartProvider.useCallback[run].update"], {
                "CartProvider.useCallback[run].update": async ()=>{
                    pending.current -= 1;
                    if (pending.current === 0) await sync();
                    setError('Não foi possível atualizar o carrinho. Mostrando a versão salva.');
                    return false;
                }
            }["CartProvider.useCallback[run].update"]);
            queue.current = update;
            return update;
        }
    }["CartProvider.useCallback[run]"], [
        sync
    ]);
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "CartProvider.useMemo[value]": ()=>{
            const upsert = {
                "CartProvider.useMemo[value].upsert": (next)=>{
                    const line = {
                        ...next,
                        quantity: clamp(next, next.quantity),
                        holders: next.kind === 'EVENT' ? blankHolders(clamp(next, next.quantity), next.holders) : undefined
                    };
                    return run({
                        "CartProvider.useMemo[value].upsert": (current)=>current.some({
                                "CartProvider.useMemo[value].upsert": (item)=>item.key === line.key
                            }["CartProvider.useMemo[value].upsert"]) ? current.map({
                                "CartProvider.useMemo[value].upsert": (item)=>item.key === line.key ? {
                                        ...item,
                                        ...line
                                    } : item
                            }["CartProvider.useMemo[value].upsert"]) : [
                                ...current,
                                line
                            ]
                    }["CartProvider.useMemo[value].upsert"], {
                        "CartProvider.useMemo[value].upsert": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$store$2f$cartService$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["cartService"].add(toLine(line))
                    }["CartProvider.useMemo[value].upsert"]);
                }
            }["CartProvider.useMemo[value].upsert"];
            return {
                items,
                ready,
                error,
                count: items.reduce({
                    "CartProvider.useMemo[value]": (sum, item)=>sum + item.quantity
                }["CartProvider.useMemo[value]"], 0),
                subtotal: items.reduce({
                    "CartProvider.useMemo[value]": (sum, item)=>sum + Number(item.snapshot.startingPrice ?? 0) * item.quantity
                }["CartProvider.useMemo[value]"], 0),
                add: ({
                    "CartProvider.useMemo[value]": (event, quantity = 1, holders)=>upsert({
                            key: cartKey.event(event.id),
                            kind: 'EVENT',
                            refId: String(event.id),
                            quantity,
                            holders,
                            snapshot: {
                                title: event.title,
                                type: event.type,
                                image: event.image,
                                startingPrice: event.startingPrice,
                                date: event.date,
                                city: event.city,
                                place: event.place,
                                href: `/loja/eventos/${encodeURIComponent(event.slug ?? event.id)}`
                            }
                        })
                })["CartProvider.useMemo[value]"],
                addProduct: ({
                    "CartProvider.useMemo[value]": (product, variant, quantity = 1)=>upsert({
                            key: cartKey.product(product.id, variant?.id),
                            kind: 'PRODUCT',
                            refId: product.id,
                            variantId: variant?.id,
                            variantLabel: variant && variant.label !== 'Único' ? variant.label : undefined,
                            quantity,
                            snapshot: {
                                title: product.title,
                                type: 'PRODUTO',
                                image: product.images[0],
                                startingPrice: variant?.price ?? product.price,
                                href: `/loja/produtos/${encodeURIComponent(product.slug)}`
                            }
                        })
                })["CartProvider.useMemo[value]"],
                addCourse: ({
                    "CartProvider.useMemo[value]": (course)=>upsert({
                            key: cartKey.course(course.id),
                            kind: 'COURSE',
                            refId: course.id,
                            quantity: 1,
                            snapshot: {
                                title: course.title,
                                type: 'CURSO ONLINE',
                                image: course.image,
                                startingPrice: course.price,
                                href: `/loja/cursos/${encodeURIComponent(course.slug)}`
                            }
                        })
                })["CartProvider.useMemo[value]"],
                setQuantity: ({
                    "CartProvider.useMemo[value]": (key, quantity)=>{
                        const item = items.find({
                            "CartProvider.useMemo[value].item": (entry)=>entry.key === key
                        }["CartProvider.useMemo[value].item"]);
                        if (!item) return;
                        const next = clamp(item, quantity);
                        if (next !== item.quantity) {
                            const holders = item.kind === 'EVENT' ? blankHolders(next, item.holders) : undefined;
                            run({
                                "CartProvider.useMemo[value]": (current)=>current.map({
                                        "CartProvider.useMemo[value]": (entry)=>entry.key === key ? {
                                                ...entry,
                                                quantity: next,
                                                holders
                                            } : entry
                                    }["CartProvider.useMemo[value]"])
                            }["CartProvider.useMemo[value]"], {
                                "CartProvider.useMemo[value]": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$store$2f$cartService$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["cartService"].setQuantity(key, next)
                            }["CartProvider.useMemo[value]"]);
                        }
                    }
                })["CartProvider.useMemo[value]"],
                setHolders: ({
                    "CartProvider.useMemo[value]": (key, holders)=>{
                        const item = items.find({
                            "CartProvider.useMemo[value].item": (entry)=>entry.key === key
                        }["CartProvider.useMemo[value].item"]);
                        if (!item || item.kind !== 'EVENT') return;
                        const next = blankHolders(item.quantity, holders);
                        run({
                            "CartProvider.useMemo[value]": (current)=>current.map({
                                    "CartProvider.useMemo[value]": (entry)=>entry.key === key ? {
                                            ...entry,
                                            holders: next
                                        } : entry
                                }["CartProvider.useMemo[value]"])
                        }["CartProvider.useMemo[value]"], {
                            "CartProvider.useMemo[value]": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$store$2f$cartService$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["cartService"].setHolders(key, next)
                        }["CartProvider.useMemo[value]"]);
                    }
                })["CartProvider.useMemo[value]"],
                remove: ({
                    "CartProvider.useMemo[value]": (key)=>run({
                            "CartProvider.useMemo[value]": (current)=>current.filter({
                                    "CartProvider.useMemo[value]": (item)=>item.key !== key
                                }["CartProvider.useMemo[value]"])
                        }["CartProvider.useMemo[value]"], {
                            "CartProvider.useMemo[value]": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$store$2f$cartService$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["cartService"].remove(key)
                        }["CartProvider.useMemo[value]"])
                })["CartProvider.useMemo[value]"],
                clear: ({
                    "CartProvider.useMemo[value]": ()=>run({
                            "CartProvider.useMemo[value]": ()=>[]
                        }["CartProvider.useMemo[value]"], {
                            "CartProvider.useMemo[value]": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$store$2f$cartService$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["cartService"].clear()
                        }["CartProvider.useMemo[value]"])
                })["CartProvider.useMemo[value]"],
                has: ({
                    "CartProvider.useMemo[value]": (key)=>items.some({
                            "CartProvider.useMemo[value]": (item)=>item.key === key
                        }["CartProvider.useMemo[value]"])
                })["CartProvider.useMemo[value]"]
            };
        }
    }["CartProvider.useMemo[value]"], [
        items,
        ready,
        error,
        run
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(CartContext.Provider, {
        value: value,
        children: children
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/providers/CartProvider.tsx",
        lineNumber: 78,
        columnNumber: 10
    }, this);
}
_s(CartProvider, "F1xqPmlSlbJBJKjxInE2ha5ZR1A=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AuthProvider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"]
    ];
});
_c = CartProvider;
function useCart() {
    _s1();
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(CartContext);
    if (!value) throw new Error('useCart precisa do CartProvider');
    return value;
}
_s1(useCart, "ksutO2/Ix3UeCrGnhyM+QEP505Y=");
var _c;
__turbopack_context__.k.register(_c, "CartProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/components/providers/Providers.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "Providers",
    ()=>Providers
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AppPath$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/providers/AppPath.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AuthProvider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/providers/AuthProvider.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$layout$2f$MobileTabBar$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/layout/MobileTabBar.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$CartProvider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/providers/CartProvider.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$consent$2f$ConsentProvider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/app/_shared/components/consent/ConsentProvider.tsx [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$promotional$2d$cta$2f$PromotionalCtaProvider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/promotional-cta/PromotionalCtaProvider.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$layout$2f$YoutubePlaylistPlayer$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/layout/YoutubePlaylistPlayer.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$SiteModals$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/site/SiteModals.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$WhatsAppButton$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/site/WhatsAppButton.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$maintenance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/utils/maintenance.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
;
;
;
;
;
;
function FloatingTools() {
    _s();
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AppPath$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppPath"])();
    const onHome = pathname === '/';
    const { consent } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$consent$2f$ConsentProvider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["useConsent"])();
    const [passedHero, setPassedHero] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "FloatingTools.useEffect": ()=>{
            setPassedHero(false);
            if (!onHome) return;
            let hero = null;
            let frame = 0;
            const sync = {
                "FloatingTools.useEffect.sync": ()=>{
                    frame = 0;
                    const section = document.getElementById('inicio');
                    if (section !== hero) {
                        if (hero) resizeObserver.unobserve(hero);
                        hero = section;
                        if (hero) resizeObserver.observe(hero);
                    }
                    const bounds = hero?.getBoundingClientRect();
                    setPassedHero(Boolean(bounds && bounds.height > 0 && bounds.bottom <= 72));
                }
            }["FloatingTools.useEffect.sync"];
            const schedule = {
                "FloatingTools.useEffect.schedule": ()=>{
                    if (!frame) frame = requestAnimationFrame(sync);
                }
            }["FloatingTools.useEffect.schedule"];
            const resizeObserver = new ResizeObserver(schedule);
            const mutations = new MutationObserver({
                "FloatingTools.useEffect": ()=>{
                    if (!hero?.isConnected) schedule();
                }
            }["FloatingTools.useEffect"]);
            mutations.observe(document.body, {
                childList: true,
                subtree: true
            });
            schedule();
            window.addEventListener('scroll', schedule, {
                passive: true
            });
            window.addEventListener('resize', schedule);
            return ({
                "FloatingTools.useEffect": ()=>{
                    mutations.disconnect();
                    resizeObserver.disconnect();
                    cancelAnimationFrame(frame);
                    window.removeEventListener('scroll', schedule);
                    window.removeEventListener('resize', schedule);
                }
            })["FloatingTools.useEffect"];
        }
    }["FloatingTools.useEffect"], [
        onHome
    ]);
    const visible = pathname !== '/login' && pathname !== '/cadastro' && (!onHome || passedHero);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$WhatsAppButton$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["WhatsAppButton"], {
                visible: visible
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/providers/Providers.tsx",
                lineNumber: 54,
                columnNumber: 5
            }, this),
            consent?.media && !pathname.startsWith('/admin') && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$layout$2f$YoutubePlaylistPlayer$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["YoutubePlaylistPlayer"], {
                visible: visible
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/providers/Providers.tsx",
                lineNumber: 55,
                columnNumber: 58
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/_shared/components/providers/Providers.tsx",
        lineNumber: 53,
        columnNumber: 10
    }, this);
}
_s(FloatingTools, "+Weeboa1/qFSLX8O+nAaiKR0q94=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AppPath$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppPath"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$consent$2f$ConsentProvider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["useConsent"]
    ];
});
_c = FloatingTools;
function Providers({ children, storeInMaintenance }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AppPath$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AppPathProvider"], {
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AppShell, {
            storeInMaintenance: storeInMaintenance,
            children: children
        }, void 0, false, {
            fileName: "[project]/src/app/_shared/components/providers/Providers.tsx",
            lineNumber: 60,
            columnNumber: 27
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/providers/Providers.tsx",
        lineNumber: 60,
        columnNumber: 10
    }, this);
}
_c1 = Providers;
function AppShell({ children, storeInMaintenance }) {
    _s1();
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AppPath$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppPath"])();
    if (pathname === __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$maintenance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MAINTENANCE_PATH"]) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: children
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/providers/Providers.tsx",
        lineNumber: 65,
        columnNumber: 45
    }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$consent$2f$ConsentProvider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["ConsentProvider"], {
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AuthProvider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AuthProvider"], {
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$CartProvider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CartProvider"], {
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$SiteModals$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SiteModalsProvider"], {
                    storeInMaintenance: storeInMaintenance,
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$promotional$2d$cta$2f$PromotionalCtaProvider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PromotionalCtaProvider"], {
                        children: [
                            children,
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(FloatingTools, {}, void 0, false, {
                                fileName: "[project]/src/app/_shared/components/providers/Providers.tsx",
                                lineNumber: 68,
                                columnNumber: 15
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$layout$2f$MobileTabBar$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MobileTabBar"], {}, void 0, false, {
                                fileName: "[project]/src/app/_shared/components/providers/Providers.tsx",
                                lineNumber: 68,
                                columnNumber: 32
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/_shared/components/providers/Providers.tsx",
                        lineNumber: 67,
                        columnNumber: 115
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/src/app/_shared/components/providers/Providers.tsx",
                    lineNumber: 67,
                    columnNumber: 55
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/providers/Providers.tsx",
                lineNumber: 67,
                columnNumber: 41
            }, this)
        }, void 0, false, {
            fileName: "[project]/src/app/_shared/components/providers/Providers.tsx",
            lineNumber: 67,
            columnNumber: 27
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/providers/Providers.tsx",
        lineNumber: 67,
        columnNumber: 10
    }, this);
}
_s1(AppShell, "VmLe7oNY1rnlf5fiuHndbL2D+Lk=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AppPath$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppPath"]
    ];
});
_c2 = AppShell;
var _c, _c1, _c2;
__turbopack_context__.k.register(_c, "FloatingTools");
__turbopack_context__.k.register(_c1, "Providers");
__turbopack_context__.k.register(_c2, "AppShell");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/components/site/CatalogDialogs.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "CourseCatalog",
    ()=>CourseCatalog,
    "CourseDetails",
    ()=>CourseDetails,
    "EventPreview",
    ()=>EventPreview
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/utils/hosts.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$image$2d$component$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__Image__as__default$3e$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/image-component.js [app-client] (ecmascript) <export Image as default>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/react-fontawesome/index.es.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/free-solid-svg-icons/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$brands$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/free-brands-svg-icons/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$publicClassService$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/public/publicClassService.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$eventSales$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/public/eventSales.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$ticketService$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/public/ticketService.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$store$2f$storeService$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/store/storeService.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/mode.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$CartProvider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/providers/CartProvider.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$store$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/store/types.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$publicFormatters$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/utils/publicFormatters.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$whatsapp$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/site/whatsapp.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$CatalogPreview$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/site/CatalogPreview.module.css [app-client] (css module)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature(), _s2 = __turbopack_context__.k.signature(), _s3 = __turbopack_context__.k.signature(), _s4 = __turbopack_context__.k.signature(), _s5 = __turbopack_context__.k.signature(), _s6 = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
const secondaryClass = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-gaucho-ink/25 px-4 py-2 text-sm font-bold text-gaucho-green hover:bg-gaucho-paper focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-gaucho-green';
function classDate(item) {
    return item.startsAt ? `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$publicFormatters$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatEventDate"])(item.startsAt, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$eventSales$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventTimeZone"])} às ${item.time ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$publicFormatters$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatEventTime"])(item.startsAt, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$eventSales$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventTimeZone"])}` : item.time ?? 'Data e horário a confirmar';
}
function classPrice(item) {
    return item.signupFee == null ? 'Valor a confirmar' : item.signupFee === 0 ? 'Gratuita' : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$publicFormatters$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatCurrency"])(item.signupFee);
}
function canEnroll(item) {
    return (!item.status || [
        'ATIVO',
        'PUBLICADO'
    ].includes(item.status)) && (item.availableSpots == null || item.availableSpots > 0);
}
function seatsLabel(item) {
    if (!canEnroll(item)) return item.availableSpots != null && item.availableSpots <= 0 ? 'Sem vagas' : 'Inscrições encerradas';
    if (item.availableSpots == null) return 'Vagas a confirmar';
    return `${item.availableSpots} ${item.availableSpots === 1 ? 'vaga disponível' : 'vagas disponíveis'}`;
}
function useResource(load) {
    _s();
    const [result, setResult] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])();
    const [attempt, setAttempt] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(0);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useResource.useEffect": ()=>{
            let live = true;
            load().then({
                "useResource.useEffect": (data)=>{
                    if (live) setResult({
                        data
                    });
                }
            }["useResource.useEffect"], {
                "useResource.useEffect": ()=>{
                    if (live) setResult({
                        failed: true
                    });
                }
            }["useResource.useEffect"]);
            return ({
                "useResource.useEffect": ()=>{
                    live = false;
                }
            })["useResource.useEffect"];
        }
    }["useResource.useEffect"], [
        load,
        attempt
    ]);
    const retry = ()=>{
        setResult(undefined);
        setAttempt((current)=>current + 1);
    };
    return {
        result,
        retry
    };
}
_s(useResource, "Xgp6gHaObtMG5tF/n1R5fuEKPzk=");
function CourseCatalog({ initialOnline = false, storeInMaintenance, onSelect, onClose }) {
    _s1();
    const [online, setOnline] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(initialOnline);
    const hideDemo = storeInMaintenance && __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["browserDataMode"];
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "space-y-5",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                role: "group",
                "aria-label": "Modalidade",
                className: "inline-flex flex-wrap gap-1 rounded-xl border border-gaucho-ink/15 bg-white p-1",
                children: [
                    false,
                    true
                ].map((value)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        "aria-pressed": online === value,
                        onClick: ()=>setOnline(value),
                        className: `min-h-11 rounded-lg px-3.5 text-sm font-bold ${online === value ? 'bg-gaucho-ink text-white' : 'text-gaucho-ink hover:bg-gaucho-paper'}`,
                        children: value ? 'Cursos online' : 'Turmas presenciais'
                    }, String(value), false, {
                        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                        lineNumber: 65,
                        columnNumber: 35
                    }, this))
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 64,
                columnNumber: 5
            }, this),
            hideDemo ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ContactNotice, {
                title: online ? 'Cursos online em preparação' : 'Inscrições online em manutenção',
                text: online ? 'Fale com o grupo para saber sobre as aulas online.' : 'Fale com o grupo para consultar as próximas turmas e receber orientações sobre a inscrição.'
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 69,
                columnNumber: 17
            }, this) : online ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(OnlineCourses, {
                storeInMaintenance: storeInMaintenance,
                onClose: onClose
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 70,
                columnNumber: 18
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ClassList, {
                onSelect: onSelect
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 70,
                columnNumber: 96
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 63,
        columnNumber: 10
    }, this);
}
_s1(CourseCatalog, "L8uNyn/YyCiaodUX9ZoR3auCTDk=");
_c = CourseCatalog;
function ClassList({ onSelect }) {
    _s2();
    const { result, retry } = useResource(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$publicClassService$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicClassService"].listAvailable);
    if (!result) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
        role: "status",
        className: "rounded-xl border border-gaucho-ink/15 bg-white p-4",
        children: "Carregando turmas…"
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 76,
        columnNumber: 23
    }, this);
    if ('failed' in result) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(LoadError, {
        text: "Não foi possível carregar as turmas.",
        onRetry: retry
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 77,
        columnNumber: 34
    }, this);
    if (!result.data.length) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ContactNotice, {
        title: "Novas turmas em breve",
        text: "Fale com o grupo para saber quando abrem as próximas inscrições."
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 78,
        columnNumber: 35
    }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "text-sm text-gaucho-ink/75",
                children: "Compare datas, locais e valores. Selecione uma turma para ver como se inscrever."
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 81,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                className: "grid gap-3",
                children: result.data.map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                        className: "grid gap-3 rounded-xl border border-gaucho-ink/15 bg-white p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "min-w-0",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                        className: "font-display text-lg font-extrabold",
                                        children: item.title
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                        lineNumber: 85,
                                        columnNumber: 11
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "mt-1 flex items-baseline gap-2 text-sm text-gaucho-ink/80",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faCalendarDays"],
                                                "aria-hidden": "true",
                                                className: "w-4 shrink-0 text-gaucho-green"
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                                lineNumber: 86,
                                                columnNumber: 84
                                            }, this),
                                            classDate(item)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                        lineNumber: 86,
                                        columnNumber: 11
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "mt-1 flex items-baseline gap-2 text-sm text-gaucho-ink/80",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faLocationDot"],
                                                "aria-hidden": "true",
                                                className: "w-4 shrink-0 text-gaucho-green"
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                                lineNumber: 87,
                                                columnNumber: 84
                                            }, this),
                                            [
                                                item.place,
                                                item.city
                                            ].filter(Boolean).join(' · ') || 'Local a confirmar'
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                        lineNumber: 87,
                                        columnNumber: 11
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "mt-2 text-sm",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                children: classPrice(item)
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                                lineNumber: 88,
                                                columnNumber: 39
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "ml-2 text-gaucho-ink/75",
                                                children: seatsLabel(item)
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                                lineNumber: 88,
                                                columnNumber: 64
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                        lineNumber: 88,
                                        columnNumber: 11
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                lineNumber: 84,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                "aria-label": `Ver turma ${item.title}`,
                                onClick: ()=>onSelect(item),
                                className: `${secondaryClass} justify-self-start`,
                                children: [
                                    "Ver turma",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faArrowRight"],
                                        "aria-hidden": "true"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                        lineNumber: 90,
                                        columnNumber: 161
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                lineNumber: 90,
                                columnNumber: 9
                            }, this)
                        ]
                    }, item.id, true, {
                        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                        lineNumber: 83,
                        columnNumber: 32
                    }, this))
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 82,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 80,
        columnNumber: 10
    }, this);
}
_s2(ClassList, "KaTFb+pPDWy0PURdzzwazuH2yeg=", false, function() {
    return [
        useResource
    ];
});
_c1 = ClassList;
function OnlineCourses({ storeInMaintenance, onClose }) {
    _s3();
    const { result, retry } = useResource(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$store$2f$storeService$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["storeService"].courses);
    if (!result) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
        role: "status",
        className: "rounded-xl border border-gaucho-ink/15 bg-white p-4",
        children: "Carregando cursos online…"
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 98,
        columnNumber: 23
    }, this);
    if ('failed' in result) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(LoadError, {
        text: "Não foi possível carregar os cursos online.",
        onRetry: retry
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 99,
        columnNumber: 34
    }, this);
    if (!result.data.length) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ContactNotice, {
        title: "Cursos online em breve",
        text: "Fale com o grupo para saber sobre as próximas aulas."
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 100,
        columnNumber: 35
    }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
        className: "grid gap-3",
        children: result.data.map((course)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                className: "grid items-start gap-3 rounded-xl border border-gaucho-ink/15 bg-white p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                className: "font-display text-lg font-extrabold",
                                children: course.title
                            }, void 0, false, {
                                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                lineNumber: 105,
                                columnNumber: 9
                            }, this),
                            course.subtitle && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "mt-1 text-sm text-gaucho-ink/75",
                                children: course.subtitle
                            }, void 0, false, {
                                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                lineNumber: 106,
                                columnNumber: 29
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "mt-2 text-sm font-bold",
                                children: [
                                    course.lessonsCount,
                                    " ",
                                    course.lessonsCount === 1 ? 'aula' : 'aulas',
                                    " · ",
                                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$publicFormatters$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatCurrency"])(course.price)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                lineNumber: 107,
                                columnNumber: 9
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                        lineNumber: 104,
                        columnNumber: 7
                    }, this),
                    storeInMaintenance ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(WhatsAppCourse, {
                        message: `Olá! Gostaria de informações sobre o curso online ${course.title}.`
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                        lineNumber: 109,
                        columnNumber: 29
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                        href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["appHref"])(`/loja/cursos/${encodeURIComponent(course.slug)}`),
                        onClick: onClose,
                        className: `${secondaryClass} justify-self-start`,
                        children: [
                            "Ver curso",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faArrowRight"],
                                "aria-hidden": "true"
                            }, void 0, false, {
                                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                lineNumber: 109,
                                columnNumber: 279
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                        lineNumber: 109,
                        columnNumber: 129
                    }, this)
                ]
            }, course.id, true, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 103,
                columnNumber: 32
            }, this))
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 102,
        columnNumber: 10
    }, this);
}
_s3(OnlineCourses, "KaTFb+pPDWy0PURdzzwazuH2yeg=", false, function() {
    return [
        useResource
    ];
});
_c2 = OnlineCourses;
function CourseDetails({ slug, storeInMaintenance, onClose }) {
    if (storeInMaintenance && __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["browserDataMode"]) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ContactNotice, {
        title: "Inscrições online em manutenção",
        text: "Fale com o grupo para consultar as próximas turmas."
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 115,
        columnNumber: 53
    }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ClassBySlug, {
        slug: slug,
        storeInMaintenance: storeInMaintenance,
        onClose: onClose
    }, slug, false, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 116,
        columnNumber: 10
    }, this);
}
_c3 = CourseDetails;
function ClassBySlug({ slug, storeInMaintenance, onClose }) {
    _s4();
    const load = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "ClassBySlug.useCallback[load]": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$publicClassService$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicClassService"].getBySlug(slug)
    }["ClassBySlug.useCallback[load]"], [
        slug
    ]);
    const { result, retry } = useResource(load);
    if (!result) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
        role: "status",
        children: "Carregando informações da turma…"
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 122,
        columnNumber: 23
    }, this);
    if ('failed' in result) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(LoadError, {
        text: "Não foi possível carregar as informações da turma.",
        onRetry: retry
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 123,
        columnNumber: 34
    }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ClassDetails, {
        item: result.data,
        storeInMaintenance: storeInMaintenance,
        onClose: onClose
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 124,
        columnNumber: 10
    }, this);
}
_s4(ClassBySlug, "tC/UypxBgtEsEo83nGSWc5AoVKk=", false, function() {
    return [
        useResource
    ];
});
_c4 = ClassBySlug;
function ClassDetails({ item, storeInMaintenance, onClose }) {
    const detailsHref = `/loja/eventos/${encodeURIComponent(item.slug ?? item.id)}`;
    const quickAdd = !storeInMaintenance && !__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["localDataMode"] && canEnroll(item) && item.signupFee != null;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(FlyerLayout, {
        image: item.image,
        title: item.title,
        priceLabel: "Inscrição por pessoa",
        price: classPrice(item),
        detailsHref: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["localDataMode"] ? undefined : detailsHref,
        onClose: onClose,
        booking: quickAdd ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(QuickAdd, {
            event: classAsEvent(item),
            priceLabel: "Inscrição por pessoa",
            onClose: onClose
        }, void 0, false, {
            fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
            lineNumber: 132,
            columnNumber: 25
        }, this) : undefined,
        sections: [
            {
                title: 'Sobre o curso',
                text: item.description
            },
            {
                title: 'O que você vai aprender',
                text: item.program
            },
            {
                title: 'Como se inscrever',
                text: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["localDataMode"] && canEnroll(item) ? 'Você pode se inscrever ou incluir outras pessoas no mesmo pedido. Separe o CPF de cada participante. Depois da confirmação, cada pessoa recebe a própria matrícula.' : undefined
            }
        ],
        action: storeInMaintenance ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(WhatsAppCourse, {
            message: `Olá! Gostaria de saber como me inscrever na turma ${item.title}.`
        }, void 0, false, {
            fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
            lineNumber: 138,
            columnNumber: 34
        }, this) : canEnroll(item) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
            href: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["localDataMode"] ? `/inscricao?turma=${encodeURIComponent(item.id)}` : detailsHref,
            onClick: onClose,
            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$CatalogPreview$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].action,
            children: [
                "Continuar inscrição",
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                    icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faArrowRight"],
                    "aria-hidden": "true"
                }, void 0, false, {
                    fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                    lineNumber: 139,
                    columnNumber: 163
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
            lineNumber: 139,
            columnNumber: 7
        }, this),
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Detail, {
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faCalendarDays"],
                label: "Primeira aula",
                value: classDate(item)
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 140,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Detail, {
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faLocationDot"],
                label: "Local",
                value: [
                    item.place,
                    item.city
                ].filter(Boolean).join(' · ') || 'Local a confirmar'
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 141,
                columnNumber: 5
            }, this),
            item.lessons != null && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Detail, {
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faClock"],
                label: "Duração",
                value: `${item.lessons} ${item.lessons === 1 ? 'aula' : 'aulas'}`
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 142,
                columnNumber: 30
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Detail, {
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faUserGroup"],
                label: "Inscrições",
                value: storeInMaintenance ? 'Inscrições online em manutenção' : seatsLabel(item)
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 143,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 130,
        columnNumber: 10
    }, this);
}
_c5 = ClassDetails;
function EventPreview({ slug, storeInMaintenance, onClose }) {
    if (storeInMaintenance && __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["browserDataMode"]) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ContactNotice, {
        title: "Venda online em manutenção",
        text: "Fale com o grupo para consultar os próximos bailes.",
        message: "Olá! Gostaria de informações sobre os próximos bailes do Coração Gaúcho."
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 148,
        columnNumber: 53
    }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(EventBySlug, {
        slug: slug,
        storeInMaintenance: storeInMaintenance,
        onClose: onClose
    }, slug, false, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 149,
        columnNumber: 10
    }, this);
}
_c6 = EventPreview;
function EventBySlug({ slug, storeInMaintenance, onClose }) {
    _s5();
    const load = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "EventBySlug.useCallback[load]": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$ticketService$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ticketService"].getEvent(slug)
    }["EventBySlug.useCallback[load]"], [
        slug
    ]);
    const { result, retry } = useResource(load);
    if (!result) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
        role: "status",
        children: "Carregando informações do evento…"
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 155,
        columnNumber: 23
    }, this);
    if ('failed' in result) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(LoadError, {
        text: "Não foi possível carregar o evento.",
        onRetry: retry
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 156,
        columnNumber: 34
    }, this);
    const event = result.data;
    const state = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$eventSales$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventSaleState"])(event);
    const price = event.startingPrice == null ? event.free ? 'Gratuita' : 'Valor a confirmar' : event.startingPrice === 0 ? 'Gratuita' : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$publicFormatters$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatCurrency"])(event.startingPrice);
    const detailsHref = `/loja/eventos/${encodeURIComponent(event.slug ?? event.id)}`;
    const priceLabel = event.startingPrice != null && event.startingPrice > 0 ? 'Ingressos a partir de' : 'Entrada';
    const quickAdd = !storeInMaintenance && state === 'open' && (event.startingPrice != null || Boolean(event.free));
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(FlyerLayout, {
        image: event.image,
        title: event.title,
        detailsHref: detailsHref,
        onClose: onClose,
        booking: quickAdd ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(QuickAdd, {
            event: event,
            priceLabel: event.type === 'CURSO' ? 'Inscrição por pessoa' : 'Ingresso individual',
            onClose: onClose
        }, void 0, false, {
            fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
            lineNumber: 165,
            columnNumber: 25
        }, this) : undefined,
        sections: [
            {
                title: event.type === 'BAILE' ? 'Sobre o baile' : 'Sobre o evento',
                text: event.description
            },
            {
                title: 'Programação',
                text: event.program
            },
            {
                title: 'Como entrar no evento',
                text: 'Cada ingresso tem um QR code individual. Depois da confirmação do pedido, abra Meus ingressos na Minha Conta e apresente o código na portaria.'
            }
        ],
        priceLabel: priceLabel,
        price: price,
        action: storeInMaintenance ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(WhatsAppCourse, {
            message: `Olá! Gostaria de informações sobre o evento ${event.title}.`
        }, void 0, false, {
            fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
            lineNumber: 171,
            columnNumber: 34
        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
            href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["appHref"])(detailsHref),
            onClick: onClose,
            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$CatalogPreview$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].action,
            children: [
                state === 'open' ? 'Continuar para os ingressos' : 'Ver detalhes do evento',
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                    icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faArrowRight"],
                    "aria-hidden": "true"
                }, void 0, false, {
                    fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                    lineNumber: 172,
                    columnNumber: 162
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
            lineNumber: 172,
            columnNumber: 7
        }, this),
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Detail, {
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faCalendarDays"],
                label: "Data",
                value: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$publicFormatters$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatEventDate"])(event.date, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$eventSales$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventTimeZone"])
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 173,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Detail, {
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faClock"],
                label: "Horário",
                value: event.time ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$publicFormatters$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatEventTime"])(event.date, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$eventSales$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventTimeZone"])
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 174,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Detail, {
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faLocationDot"],
                label: "Local",
                value: [
                    event.place,
                    event.city
                ].filter(Boolean).join(' · ') || 'Local a confirmar'
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 175,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Detail, {
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faUserGroup"],
                label: "Ingressos",
                value: storeInMaintenance ? 'Venda online em manutenção' : state === 'sold-out' ? 'Ingressos esgotados' : state === 'closed' ? 'Venda de ingressos indisponível' : event.available == null ? 'À venda' : `${event.available} ${event.available === 1 ? 'ingresso disponível' : 'ingressos disponíveis'}`
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 176,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 164,
        columnNumber: 10
    }, this);
}
_s5(EventBySlug, "tC/UypxBgtEsEo83nGSWc5AoVKk=", false, function() {
    return [
        useResource
    ];
});
_c7 = EventBySlug;
function FlyerLayout({ image, title, sections, children, priceLabel, price, action, booking, detailsHref, onClose }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        "data-catalog-preview": true,
        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$CatalogPreview$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].preview,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$CatalogPreview$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].scroll,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: image ? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$CatalogPreview$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].columns : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$CatalogPreview$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].single,
                        children: [
                            image && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$image$2d$component$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__Image__as__default$3e$__["default"], {
                                src: image,
                                alt: `Flyer de ${title}`,
                                width: 900,
                                height: 900,
                                sizes: "(max-width: 719px) 95vw, 460px",
                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$CatalogPreview$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].flyer
                            }, void 0, false, {
                                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                lineNumber: 187,
                                columnNumber: 19
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("dl", {
                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$CatalogPreview$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].facts,
                                children: children
                            }, void 0, false, {
                                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                lineNumber: 188,
                                columnNumber: 9
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                        lineNumber: 186,
                        columnNumber: 7
                    }, this),
                    sections.map((section)=>section.text?.trim() && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$CatalogPreview$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].reading,
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                    children: section.title
                                }, void 0, false, {
                                    fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                    lineNumber: 191,
                                    columnNumber: 9
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$CatalogPreview$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].description,
                                    children: section.text
                                }, void 0, false, {
                                    fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                    lineNumber: 191,
                                    columnNumber: 33
                                }, this)
                            ]
                        }, section.title, true, {
                            fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                            lineNumber: 190,
                            columnNumber: 56
                        }, this)),
                    detailsHref && booking && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$CatalogPreview$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].reading,
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                            href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["appHref"])(detailsHref),
                            onClick: onClose,
                            className: "inline-flex min-h-11 items-center gap-2 text-sm font-bold text-gaucho-green underline underline-offset-4",
                            children: [
                                "Ver página completa",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                    icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faArrowRight"],
                                    "aria-hidden": "true"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                    lineNumber: 193,
                                    columnNumber: 252
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                            lineNumber: 193,
                            columnNumber: 64
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                        lineNumber: 193,
                        columnNumber: 34
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 185,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("footer", {
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$CatalogPreview$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].booking,
                children: booking ?? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$CatalogPreview$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].price,
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    children: priceLabel
                                }, void 0, false, {
                                    fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                    lineNumber: 196,
                                    columnNumber: 49
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                    children: price
                                }, void 0, false, {
                                    fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                    lineNumber: 196,
                                    columnNumber: 74
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                            lineNumber: 196,
                            columnNumber: 21
                        }, this),
                        action
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                    lineNumber: 196,
                    columnNumber: 19
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 195,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 184,
        columnNumber: 10
    }, this);
}
_c8 = FlyerLayout;
function classAsEvent(item) {
    return {
        id: item.id,
        slug: item.slug,
        title: item.title,
        type: 'CURSO',
        image: item.image,
        date: item.startsAt,
        time: item.time,
        place: item.place,
        city: item.city,
        startingPrice: item.signupFee,
        free: item.signupFee === 0,
        available: item.availableSpots ?? null,
        status: 'ATIVO'
    };
}
function QuickAdd({ event, priceLabel, onClose }) {
    _s6();
    const cart = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$CartProvider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCart"])();
    const course = event.type === 'CURSO';
    const saved = cart.items.find((item)=>item.key === __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$CartProvider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["cartKey"].event(event.id));
    const max = Math.max(1, Math.min(event.available ?? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$store$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MAX_CART_QUANTITY"], course ? 1 : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$store$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MAX_CART_QUANTITY"]));
    const [quantity, setQuantity] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        "QuickAdd.useState": ()=>Math.min(saved?.quantity ?? 1, max)
    }["QuickAdd.useState"]);
    const [status, setStatus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('idle');
    const unit = event.startingPrice ?? 0;
    const unchanged = saved?.quantity === quantity;
    const label = (count)=>course ? 'inscrição' : count === 1 ? 'ingresso' : 'ingressos';
    const add = async ()=>{
        if (status === 'saving' || !cart.ready) return;
        setStatus('saving');
        setStatus(await cart.add(event, quantity, saved?.holders) ? 'done' : 'error');
    };
    const change = (value)=>{
        setQuantity(Math.max(1, Math.min(max, value)));
        setStatus('idle');
    };
    if (status === 'done') return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        role: "status",
        className: "flex w-full flex-wrap items-center justify-between gap-3",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "flex items-center gap-3 font-bold text-gaucho-green",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "flex size-9 shrink-0 items-center justify-center rounded-full bg-gaucho-green text-white",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faCheck"],
                            "aria-hidden": "true"
                        }, void 0, false, {
                            fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                            lineNumber: 223,
                            columnNumber: 179
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                        lineNumber: 223,
                        columnNumber: 72
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: [
                            course ? 'Inscrição no carrinho' : `${quantity} ${label(quantity)} no carrinho`,
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "block text-xs font-normal text-gaucho-ink/70",
                                children: course ? 'Finalize para garantir a vaga.' : 'Nome e CPF de cada portador são pedidos no checkout.'
                            }, void 0, false, {
                                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                lineNumber: 223,
                                columnNumber: 326
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                        lineNumber: 223,
                        columnNumber: 239
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 223,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-1 flex-wrap justify-end gap-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        onClick: onClose,
                        className: secondaryClass,
                        children: "Continuar comprando"
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                        lineNumber: 224,
                        columnNumber: 62
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                        href: "/carrinho",
                        onClick: onClose,
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$CatalogPreview$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].action,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faCartShopping"],
                                "aria-hidden": "true"
                            }, void 0, false, {
                                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                lineNumber: 224,
                                columnNumber: 224
                            }, this),
                            "Ver carrinho"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                        lineNumber: 224,
                        columnNumber: 157
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 224,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 222,
        columnNumber: 33
    }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "flex w-full flex-wrap items-center justify-between gap-3",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$CatalogPreview$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].price,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: [
                            priceLabel,
                            !course && quantity > 1 && ` · ${quantity} × ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$publicFormatters$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatCurrency"])(unit)}`
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                        lineNumber: 228,
                        columnNumber: 33
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                        "aria-live": "polite",
                        children: unit > 0 ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$publicFormatters$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatCurrency"])(unit * quantity) : 'Gratuito'
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                        lineNumber: 228,
                        columnNumber: 129
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 228,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-1 flex-wrap items-center justify-end gap-2",
                children: [
                    !course && max > 1 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex h-[46px] items-center rounded-lg border border-gaucho-ink/20 bg-white",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                "aria-label": "Diminuir quantidade",
                                disabled: quantity <= 1 || status === 'saving',
                                onClick: ()=>change(quantity - 1),
                                className: "h-full w-11 rounded-l-lg hover:bg-gaucho-paper disabled:opacity-30",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                    icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faMinus"],
                                    "aria-hidden": "true"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                    lineNumber: 231,
                                    columnNumber: 228
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                lineNumber: 231,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("output", {
                                "aria-label": "Quantidade de ingressos",
                                className: "w-8 text-center font-display text-lg font-extrabold",
                                children: quantity
                            }, void 0, false, {
                                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                lineNumber: 232,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                "aria-label": "Aumentar quantidade",
                                disabled: quantity >= max || status === 'saving',
                                onClick: ()=>change(quantity + 1),
                                className: "h-full w-11 rounded-r-lg hover:bg-gaucho-paper disabled:opacity-30",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                    icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faPlus"],
                                    "aria-hidden": "true"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                    lineNumber: 233,
                                    columnNumber: 230
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                lineNumber: 233,
                                columnNumber: 9
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                        lineNumber: 230,
                        columnNumber: 30
                    }, this),
                    saved && unchanged ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                        href: "/carrinho",
                        onClick: onClose,
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$CatalogPreview$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].action,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faCartShopping"],
                                "aria-hidden": "true"
                            }, void 0, false, {
                                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                lineNumber: 235,
                                columnNumber: 96
                            }, this),
                            "Já está no carrinho"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                        lineNumber: 235,
                        columnNumber: 29
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        disabled: !cart.ready || status === 'saving',
                        onClick: ()=>void add(),
                        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$CatalogPreview$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].action} disabled:opacity-50`,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faCartShopping"],
                                "aria-hidden": "true"
                            }, void 0, false, {
                                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                                lineNumber: 236,
                                columnNumber: 157
                            }, this),
                            status === 'saving' ? 'Adicionando…' : saved ? 'Atualizar carrinho' : course ? 'Garantir minha vaga' : 'Adicionar ao carrinho'
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                        lineNumber: 236,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 229,
                columnNumber: 5
            }, this),
            status === 'error' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                role: "alert",
                className: "basis-full text-sm font-bold text-gaucho-red",
                children: "Não foi possível adicionar agora. Tente novamente."
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 238,
                columnNumber: 28
            }, this),
            !course && max <= 3 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "basis-full text-xs font-bold text-gaucho-red",
                children: max === 1 ? 'Último ingresso disponível!' : `Restam apenas ${max} ingressos.`
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 239,
                columnNumber: 29
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 227,
        columnNumber: 10
    }, this);
}
_s6(QuickAdd, "vPjRYhlYj/vZ4/vKIbtFFcOuMwc=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$CartProvider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCart"]
    ];
});
_c9 = QuickAdd;
function Detail({ icon, label, value }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$CatalogPreview$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].fact,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                        icon: icon,
                        "aria-hidden": "true",
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$CatalogPreview$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].factIcon
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                        lineNumber: 245,
                        columnNumber: 9
                    }, this),
                    label
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 245,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                children: value
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 246,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 244,
        columnNumber: 10
    }, this);
}
_c10 = Detail;
function LoadError({ text, onRetry }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        role: "alert",
        className: "rounded-xl border border-red-200 bg-red-50 p-4 text-red-900",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                children: text
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 251,
                columnNumber: 100
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                type: "button",
                onClick: onRetry,
                className: "min-h-11 font-bold underline underline-offset-4",
                children: "Tentar novamente"
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 251,
                columnNumber: 113
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 251,
        columnNumber: 10
    }, this);
}
_c11 = LoadError;
function ContactNotice({ title, text, message }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "space-y-2 rounded-xl border border-gaucho-ink/15 bg-white p-4",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                className: "font-display text-lg font-extrabold",
                children: title
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 256,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "text-sm text-gaucho-ink/80",
                children: text
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 256,
                columnNumber: 69
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(WhatsAppCourse, {
                message: message ?? 'Olá! Gostaria de saber mais sobre os cursos de dança do Coração Gaúcho.'
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 257,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 255,
        columnNumber: 10
    }, this);
}
_c12 = ContactNotice;
function WhatsAppCourse({ message }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
        href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$whatsapp$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["whatsappLink"])(message),
        target: "_blank",
        rel: "noopener noreferrer",
        className: `${secondaryClass} justify-self-start`,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$brands$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faWhatsapp"],
                "aria-hidden": "true"
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
                lineNumber: 262,
                columnNumber: 135
            }, this),
            "Falar pelo WhatsApp"
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/_shared/components/site/CatalogDialogs.tsx",
        lineNumber: 262,
        columnNumber: 10
    }, this);
}
_c13 = WhatsAppCourse;
var _c, _c1, _c2, _c3, _c4, _c5, _c6, _c7, _c8, _c9, _c10, _c11, _c12, _c13;
__turbopack_context__.k.register(_c, "CourseCatalog");
__turbopack_context__.k.register(_c1, "ClassList");
__turbopack_context__.k.register(_c2, "OnlineCourses");
__turbopack_context__.k.register(_c3, "CourseDetails");
__turbopack_context__.k.register(_c4, "ClassBySlug");
__turbopack_context__.k.register(_c5, "ClassDetails");
__turbopack_context__.k.register(_c6, "EventPreview");
__turbopack_context__.k.register(_c7, "EventBySlug");
__turbopack_context__.k.register(_c8, "FlyerLayout");
__turbopack_context__.k.register(_c9, "QuickAdd");
__turbopack_context__.k.register(_c10, "Detail");
__turbopack_context__.k.register(_c11, "LoadError");
__turbopack_context__.k.register(_c12, "ContactNotice");
__turbopack_context__.k.register(_c13, "WhatsAppCourse");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/components/site/SiteModals.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "SiteModalsProvider",
    ()=>SiteModalsProvider,
    "useSiteModals",
    ()=>useSiteModals
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$image$2d$component$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__Image__as__default$3e$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/image-component.js [app-client] (ecmascript) <export Image as default>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AppPath$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/providers/AppPath.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/render/components/motion/proxy.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/react-fontawesome/index.es.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$brands$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/free-brands-svg-icons/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/free-solid-svg-icons/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$brand$2f$BrushStroke$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/brand/BrushStroke.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$publicAlbumService$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/public/publicAlbumService.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$ui$2f$SiteDialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/ui/SiteDialog.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$CatalogDialogs$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/site/CatalogDialogs.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$whatsapp$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/site/whatsapp.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature(), _s2 = __turbopack_context__.k.signature(), _s3 = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
;
;
;
;
;
;
;
;
const ModalContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(null);
function SiteModalsProvider({ children, storeInMaintenance }) {
    _s();
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AppPath$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppPath"])();
    const [modal, setModal] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const close = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SiteModalsProvider.useCallback[close]": ()=>setModal(null)
    }["SiteModalsProvider.useCallback[close]"], []);
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "SiteModalsProvider.useMemo[value]": ()=>({
                open: setModal,
                close,
                storeInMaintenance
            })
    }["SiteModalsProvider.useMemo[value]"], [
        close,
        storeInMaintenance
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])(close, [
        pathname,
        close
    ]);
    const title = modal?.type === 'historia' ? 'Nossa trajetória' : modal?.type === 'cursos' ? 'Cursos de dança gaúcha' : modal?.type === 'whatsapp' ? 'Fale com a gente' : modal?.title ?? '';
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ModalContext.Provider, {
        value: value,
        children: [
            children,
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$ui$2f$SiteDialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SiteDialog"], {
                open: Boolean(modal),
                title: title,
                onClose: close,
                onBack: modal?.type === 'turma' && modal.fromCatalog ? ()=>setModal({
                        type: 'cursos'
                    }) : undefined,
                children: [
                    modal?.type === 'historia' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(History, {}, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                        lineNumber: 32,
                        columnNumber: 38
                    }, this),
                    modal?.type === 'cursos' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$CatalogDialogs$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CourseCatalog"], {
                        initialOnline: modal.online,
                        storeInMaintenance: storeInMaintenance,
                        onClose: close,
                        onSelect: (item)=>setModal({
                                type: 'turma',
                                slug: item.slug ?? item.id,
                                title: item.title,
                                fromCatalog: true
                            })
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                        lineNumber: 33,
                        columnNumber: 36
                    }, this),
                    modal?.type === 'turma' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$CatalogDialogs$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CourseDetails"], {
                        slug: modal.slug,
                        storeInMaintenance: storeInMaintenance,
                        onClose: close
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                        lineNumber: 34,
                        columnNumber: 35
                    }, this),
                    modal?.type === 'baile' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$CatalogDialogs$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["EventPreview"], {
                        slug: modal.slug,
                        storeInMaintenance: storeInMaintenance,
                        onClose: close
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                        lineNumber: 35,
                        columnNumber: 35
                    }, this),
                    modal?.type === 'whatsapp' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(WhatsApp, {}, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                        lineNumber: 36,
                        columnNumber: 38
                    }, this),
                    modal?.type === 'album' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Album, {
                        slug: modal.slug
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                        lineNumber: 37,
                        columnNumber: 35
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                lineNumber: 31,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
        lineNumber: 29,
        columnNumber: 10
    }, this);
}
_s(SiteModalsProvider, "SvvHGLmdNwbUoLm98f9JiCoF+dc=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AppPath$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppPath"]
    ];
});
_c = SiteModalsProvider;
function useSiteModals() {
    _s1();
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(ModalContext);
    if (!value) throw new Error('useSiteModals precisa do SiteModalsProvider');
    return value;
}
_s1(useSiteModals, "ksutO2/Ix3UeCrGnhyM+QEP505Y=");
const timeline = [
    {
        mark: '2012',
        title: 'Nasce o Coração Gaúcho',
        text: 'O grupo é fundado pela paixão pela cultura e pela tradição do Rio Grande do Sul.'
    },
    {
        mark: 'Alan & Eliane',
        title: 'Quem conduz a roda',
        text: 'O professor Alan de Abreu conduz cada turma no tempo de cada aluno; Eliane transforma cada encontro num ambiente acolhedor e familiar.'
    },
    {
        mark: 'Turma a turma',
        title: 'Centenas de alunos formados',
        text: 'Cada curso termina num Baile de Formatura, com apresentação para familiares e amigos.'
    },
    {
        mark: 'Pelo Sul',
        title: 'Festivais e apresentações',
        text: 'Participações em festivais, eventos culturais e apresentações comunitárias, sempre levando o orgulho da tradição.'
    },
    {
        mark: 'Hoje',
        title: 'Do salão para a sua casa',
        text: 'Bailes, turmas presenciais, loja oficial e aulas online para quem quer começar de onde estiver.'
    }
];
function History() {
    _s2();
    const { open } = useSiteModals();
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "grid gap-10 md:grid-cols-[1fr_1.2fr]",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "relative aspect-[4/5]",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$brand$2f$BrushStroke$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["BrushStroke"], {
                            trigger: "mount",
                            seed: 21,
                            className: "absolute inset-0",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$image$2d$component$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__Image__as__default$3e$__["default"], {
                                src: "/assets/Foto_sobre_1.jpg",
                                alt: "Professor Alan de Abreu e Eliane",
                                fill: true,
                                sizes: "400px",
                                className: "object-cover"
                            }, void 0, false, {
                                fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                                lineNumber: 55,
                                columnNumber: 117
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                            lineNumber: 55,
                            columnNumber: 49
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                        lineNumber: 55,
                        columnNumber: 10
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "mt-4 font-display text-lg font-bold leading-snug",
                        children: "“Mais do que professores, referência para centenas de alunos que encontraram no grupo um lugar para aprender e criar memórias.”"
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                        lineNumber: 55,
                        columnNumber: 260
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                lineNumber: 55,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                        className: "font-display text-4xl font-extrabold leading-none tracking-tight",
                        children: "Mais de 13 anos mantendo viva a tradição gaúcha."
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                        lineNumber: 57,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "mt-4 leading-7 text-black/80",
                        children: "Cada ensaio, apresentação e evento é mais do que uma coreografia: é a chance de manter viva uma cultura que atravessa gerações, unindo técnica, emoção e identidade em cada passo."
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                        lineNumber: 58,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("ol", {
                        className: "relative mt-8 space-y-6 border-l-4 border-dashed border-gaucho-brushred/30 pl-6",
                        children: timeline.map((item, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].li, {
                                initial: {
                                    opacity: 0,
                                    x: 20
                                },
                                animate: {
                                    opacity: 1,
                                    x: 0
                                },
                                transition: {
                                    delay: 0.15 + index * 0.08
                                },
                                className: "relative",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: `absolute -left-[34px] top-1 h-4 w-4 rounded-full ring-4 ring-gaucho-snow ${[
                                            'bg-gaucho-brushgreen',
                                            'bg-gaucho-brushred',
                                            'bg-gaucho-brushgold'
                                        ][index % 3]}`
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                                        lineNumber: 59,
                                        columnNumber: 289
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "font-label text-sm font-bold uppercase tracking-widest text-gaucho-brushred",
                                        children: item.mark
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                                        lineNumber: 59,
                                        columnNumber: 468
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                        className: "block text-lg",
                                        children: item.title
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                                        lineNumber: 59,
                                        columnNumber: 574
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-black/80",
                                        children: item.text
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                                        lineNumber: 59,
                                        columnNumber: 619
                                    }, this)
                                ]
                            }, item.mark, true, {
                                fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                                lineNumber: 59,
                                columnNumber: 134
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                        lineNumber: 59,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        "aria-haspopup": "dialog",
                        onClick: ()=>open({
                                type: 'cursos'
                            }),
                        className: "btn-premium mt-8 inline-flex items-center gap-3 rounded-full bg-gaucho-ink px-6 py-4 font-bold text-white",
                        children: [
                            "Quero fazer parte",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faArrowRight"]
                            }, void 0, false, {
                                fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                                lineNumber: 60,
                                columnNumber: 228
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                        lineNumber: 60,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                lineNumber: 56,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
        lineNumber: 54,
        columnNumber: 10
    }, this);
}
_s2(History, "6sJiWzGA6P4TNL/Zi0vhm3bHGt8=", false, function() {
    return [
        useSiteModals
    ];
});
_c1 = History;
function WhatsApp() {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "grid gap-8 md:grid-cols-[1fr_1.1fr] md:items-center",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "flex h-16 w-16 items-center justify-center rounded-2xl bg-[#25d366] text-3xl text-white",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$brands$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faWhatsapp"]
                        }, void 0, false, {
                            fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                            lineNumber: 67,
                            columnNumber: 116
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                        lineNumber: 67,
                        columnNumber: 10
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                        className: "mt-5 font-display text-4xl font-extrabold leading-none",
                        children: "Dúvida? Chama no WhatsApp."
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                        lineNumber: 67,
                        columnNumber: 160
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "mt-4 leading-7 text-black/80",
                        children: "Nosso assistente responde na hora, a qualquer hora, e encaminha você para a pessoa certa do grupo. Escolha o assunto para começar a conversa."
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                        lineNumber: 67,
                        columnNumber: 262
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                lineNumber: 67,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                className: "grid gap-2",
                children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$whatsapp$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["whatsappTopics"].map((topic)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                            href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$whatsapp$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["whatsappLink"])(topic.text),
                            target: "_blank",
                            rel: "noopener noreferrer",
                            className: "group flex items-center gap-3 rounded-2xl bg-white p-4 font-bold ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:ring-[#25d366]",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "text-2xl",
                                    children: topic.emoji
                                }, void 0, false, {
                                    fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                                    lineNumber: 68,
                                    columnNumber: 311
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "flex-1",
                                    children: topic.label
                                }, void 0, false, {
                                    fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                                    lineNumber: 68,
                                    columnNumber: 358
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                    icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faArrowRight"],
                                    className: "text-black/30 transition group-hover:translate-x-1 group-hover:text-[#25d366]"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                                    lineNumber: 68,
                                    columnNumber: 403
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                            lineNumber: 68,
                            columnNumber: 82
                        }, this)
                    }, topic.id, false, {
                        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                        lineNumber: 68,
                        columnNumber: 63
                    }, this))
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                lineNumber: 68,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
        lineNumber: 66,
        columnNumber: 10
    }, this);
}
_c2 = WhatsApp;
function Album({ slug }) {
    _s3();
    const [photos, setPhotos] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "Album.useEffect": ()=>{
            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$publicAlbumService$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicAlbumService"].getPhotos(slug, undefined, 24).then({
                "Album.useEffect": (page)=>setPhotos(page.data)
            }["Album.useEffect"]).catch({
                "Album.useEffect": ()=>setPhotos([])
            }["Album.useEffect"]);
        }
    }["Album.useEffect"], [
        slug
    ]);
    if (!photos) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "grid grid-cols-2 gap-3 md:grid-cols-3",
        children: Array.from({
            length: 6
        }, (_, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "aspect-square animate-pulse rounded-2xl bg-black/5"
            }, index, false, {
                fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                lineNumber: 75,
                columnNumber: 119
            }, this))
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
        lineNumber: 75,
        columnNumber: 23
    }, this);
    if (!photos.length) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
        className: "text-black/80",
        children: "As fotos deste álbum ainda não foram publicadas."
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
        lineNumber: 76,
        columnNumber: 30
    }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "columns-2 gap-3 md:columns-3",
                children: photos.map((photo, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].div, {
                        initial: {
                            opacity: 0,
                            y: 16
                        },
                        animate: {
                            opacity: 1,
                            y: 0
                        },
                        transition: {
                            delay: Math.min(index, 12) * 0.04
                        },
                        className: "relative mb-3 overflow-hidden rounded-2xl",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$image$2d$component$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__Image__as__default$3e$__["default"], {
                            src: photo.thumbnailUrl ?? photo.url,
                            alt: photo.alt ?? '',
                            width: photo.width ?? 600,
                            height: photo.height ?? 600,
                            sizes: "(max-width:768px) 45vw, 280px",
                            className: "h-auto w-full"
                        }, void 0, false, {
                            fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                            lineNumber: 77,
                            columnNumber: 286
                        }, this)
                    }, photo.id, false, {
                        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                        lineNumber: 77,
                        columnNumber: 91
                    }, this))
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                lineNumber: 77,
                columnNumber: 15
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                href: `/blog/${encodeURIComponent(slug)}`,
                className: "mt-4 inline-flex items-center gap-2 font-bold text-gaucho-green",
                children: [
                    "Abrir galeria completa",
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faArrowRight"]
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                        lineNumber: 77,
                        columnNumber: 643
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
                lineNumber: 77,
                columnNumber: 496
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/_shared/components/site/SiteModals.tsx",
        lineNumber: 77,
        columnNumber: 10
    }, this);
}
_s3(Album, "cGmcXnBlr5x3f23sa6X+EWHd/Eg=");
_c3 = Album;
var _c, _c1, _c2, _c3;
__turbopack_context__.k.register(_c, "SiteModalsProvider");
__turbopack_context__.k.register(_c1, "History");
__turbopack_context__.k.register(_c2, "WhatsApp");
__turbopack_context__.k.register(_c3, "Album");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/components/site/WhatsAppButton.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "WhatsAppButton",
    ()=>WhatsAppButton
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AppPath$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/providers/AppPath.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$AnimatePresence$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/components/AnimatePresence/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/render/components/motion/proxy.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/utils/reduced-motion/use-reduced-motion.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/react-fontawesome/index.es.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$brands$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/free-brands-svg-icons/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$SiteModals$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/site/SiteModals.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
const hiddenOn = [
    '/admin',
    '/aulas',
    '/checkout',
    '/inscricao'
];
function WhatsAppButton({ visible }) {
    _s();
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AppPath$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppPath"])();
    const { open } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$SiteModals$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useSiteModals"])();
    const reduceMotion = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useReducedMotion"])();
    const show = visible && !hiddenOn.some((route)=>pathname.startsWith(route));
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$AnimatePresence$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AnimatePresence"], {
        initial: false,
        children: show && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].div, {
            initial: reduceMotion ? false : {
                opacity: 0,
                y: 10
            },
            animate: {
                opacity: 1,
                y: 0
            },
            exit: {
                opacity: 0,
                y: reduceMotion ? 0 : 10
            },
            transition: {
                duration: reduceMotion ? 0 : .2,
                ease: [
                    .23,
                    1,
                    .32,
                    1
                ]
            },
            className: "cg-whatsapp-float fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-[140] sm:right-6",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                type: "button",
                onClick: ()=>open({
                        type: 'whatsapp'
                    }),
                "aria-haspopup": "dialog",
                "aria-label": "Falar com o Coração Gaúcho no WhatsApp",
                className: "site-whatsapp flex size-12 items-center justify-center gap-2 rounded-full border border-white/25 shadow-[0_8px_25px_rgba(0,0,0,.24)] sm:w-auto sm:px-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$brands$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faWhatsapp"],
                        className: "text-2xl"
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/site/WhatsAppButton.tsx",
                        lineNumber: 26,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "hidden text-sm font-bold sm:inline",
                        children: "WhatsApp"
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/site/WhatsAppButton.tsx",
                        lineNumber: 27,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/_shared/components/site/WhatsAppButton.tsx",
                lineNumber: 24,
                columnNumber: 7
            }, this)
        }, void 0, false, {
            fileName: "[project]/src/app/_shared/components/site/WhatsAppButton.tsx",
            lineNumber: 17,
            columnNumber: 14
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/app/_shared/components/site/WhatsAppButton.tsx",
        lineNumber: 16,
        columnNumber: 10
    }, this);
}
_s(WhatsAppButton, "xRzxlDvLCDqS6mwSZJnx1Hg30sU=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$providers$2f$AppPath$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppPath"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$SiteModals$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useSiteModals"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useReducedMotion"]
    ];
});
_c = WhatsAppButton;
var _c;
__turbopack_context__.k.register(_c, "WhatsAppButton");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/components/site/whatsapp.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "INSTAGRAM_URL",
    ()=>INSTAGRAM_URL,
    "WHATSAPP_NUMBER",
    ()=>WHATSAPP_NUMBER,
    "YOUTUBE_URL",
    ()=>YOUTUBE_URL,
    "setWhatsappNumber",
    ()=>setWhatsappNumber,
    "whatsappLink",
    ()=>whatsappLink,
    "whatsappTopics",
    ()=>whatsappTopics
]);
const WHATSAPP_NUMBER = '554892210952';
const INSTAGRAM_URL = 'https://www.instagram.com/gdcoracaogaucho/';
const YOUTUBE_URL = 'https://www.youtube.com/@nossoscaminhos_gdcoracaogaucho';
// O número pode vir do perfil da empresa (Configurações); sem ele, vale o oficial acima.
let currentNumber = WHATSAPP_NUMBER;
const setWhatsappNumber = (digits)=>{
    const clean = digits.replace(/\D/g, '');
    currentNumber = clean.length >= 12 ? clean : WHATSAPP_NUMBER;
};
const whatsappLink = (text = 'Olá! Vim pelo site do GD Coração Gaúcho.')=>`https://wa.me/${currentNumber}?text=${encodeURIComponent(text)}`;
const whatsappTopics = [
    {
        id: 'curso',
        emoji: '💃',
        label: 'Quero aprender a dançar',
        text: 'Olá! Quero saber das próximas turmas do curso de dança.'
    },
    {
        id: 'ingresso',
        emoji: '🎟️',
        label: 'Ingressos e bailes',
        text: 'Olá! Tenho uma dúvida sobre ingressos/bailes.'
    },
    {
        id: 'online',
        emoji: '📱',
        label: 'Aulas online / acesso',
        text: 'Olá! Preciso de ajuda com o curso online ou com meu acesso.'
    },
    {
        id: 'formatura',
        emoji: '🎓',
        label: 'Formaturas e apresentações',
        text: 'Olá! Quero falar sobre formatura ou contratar uma apresentação.'
    },
    {
        id: 'pedido',
        emoji: '🛍️',
        label: 'Loja e pedidos',
        text: 'Olá! Tenho uma dúvida sobre um pedido da loja.'
    },
    {
        id: 'outro',
        emoji: '💬',
        label: 'Outro assunto',
        text: 'Olá! Vim pelo site do GD Coração Gaúcho.'
    }
];
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/components/ui/SiteDialog.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "SiteDialog",
    ()=>SiteDialog
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/react-fontawesome/index.es.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/free-solid-svg-icons/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$ui$2f$SiteDialog$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/ui/SiteDialog.module.css [app-client] (css module)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
;
function SiteDialog({ open, title, onClose, onBack, busy = false, children, footer }) {
    _s();
    const dialog = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const heading = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const body = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const titleId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useId"])();
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "SiteDialog.useEffect": ()=>{
            const element = dialog.current;
            if (!element) return;
            if (!open) {
                if (element.open) element.close();
                return;
            }
            if (!element.open) element.showModal();
            if (body.current) body.current.scrollTop = 0;
            heading.current?.focus({
                preventScroll: true
            });
        }
    }["SiteDialog.useEffect"], [
        open,
        title
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("dialog", {
        ref: dialog,
        "aria-labelledby": titleId,
        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$ui$2f$SiteDialog$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].dialog} paper text-gaucho-ink`,
        onCancel: (event)=>{
            event.preventDefault();
            if (!busy) onClose();
        },
        onClick: (event)=>{
            if (busy || event.target !== event.currentTarget) return;
            const bounds = event.currentTarget.getBoundingClientRect();
            if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
        },
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$ui$2f$SiteDialog$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].header,
                children: [
                    onBack && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        onClick: onBack,
                        disabled: busy,
                        "aria-label": "Voltar às turmas",
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$ui$2f$SiteDialog$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].iconButton,
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faArrowLeft"],
                            "aria-hidden": "true"
                        }, void 0, false, {
                            fileName: "[project]/src/app/_shared/components/ui/SiteDialog.tsx",
                            lineNumber: 43,
                            columnNumber: 133
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/ui/SiteDialog.tsx",
                        lineNumber: 43,
                        columnNumber: 18
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                        id: titleId,
                        ref: heading,
                        tabIndex: -1,
                        className: "min-w-0 flex-1 font-display text-xl font-extrabold leading-tight outline-none sm:text-2xl",
                        children: title
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/ui/SiteDialog.tsx",
                        lineNumber: 44,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        onClick: onClose,
                        disabled: busy,
                        "aria-label": "Fechar",
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$ui$2f$SiteDialog$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].iconButton,
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["faXmark"],
                            "aria-hidden": "true"
                        }, void 0, false, {
                            fileName: "[project]/src/app/_shared/components/ui/SiteDialog.tsx",
                            lineNumber: 45,
                            columnNumber: 113
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/app/_shared/components/ui/SiteDialog.tsx",
                        lineNumber: 45,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/_shared/components/ui/SiteDialog.tsx",
                lineNumber: 42,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                ref: body,
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$ui$2f$SiteDialog$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].body,
                children: children
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/ui/SiteDialog.tsx",
                lineNumber: 47,
                columnNumber: 5
            }, this),
            footer && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("footer", {
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$ui$2f$SiteDialog$2e$module$2e$css__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].footer,
                children: footer
            }, void 0, false, {
                fileName: "[project]/src/app/_shared/components/ui/SiteDialog.tsx",
                lineNumber: 48,
                columnNumber: 16
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/_shared/components/ui/SiteDialog.tsx",
        lineNumber: 34,
        columnNumber: 10
    }, this);
}
_s(SiteDialog, "rCyZeMSWfJ9qZjHa+Bo0J8u2o70=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useId"]
    ];
});
_c = SiteDialog;
var _c;
__turbopack_context__.k.register(_c, "SiteDialog");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/services/account/authService.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "authService",
    ()=>authService
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/public/apiClient.ts [app-client] (ecmascript)");
;
const authService = {
    getSession: ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicApiGet"])('/api/auth/get-session'),
    signIn: (email, password)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicApiPost"])('/api/auth/sign-in/email', {
            email,
            password
        }),
    signUp: (data)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicApiPost"])('/api/customer-auth/sign-up', data),
    signOut: ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicApiPost"])('/api/auth/sign-out', {}),
    signInGoogle: async (callbackURL)=>{
        const response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicApiPost"])('/api/auth/sign-in/social', {
            provider: 'google',
            callbackURL
        });
        if (!response.url) throw new Error('O login com o Google não está disponível.');
        window.location.assign(response.url);
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/services/local/mode.ts [app-client] (ecmascript)",((__turbopack_context__) => {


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
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/services/public/apiClient.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "ApiError",
    ()=>ApiError,
    "newIdempotencyKey",
    ()=>newIdempotencyKey,
    "publicApiDelete",
    ()=>publicApiDelete,
    "publicApiGet",
    ()=>publicApiGet,
    "publicApiPatch",
    ()=>publicApiPatch,
    "publicApiPost",
    ()=>publicApiPost,
    "publicApiPut",
    ()=>publicApiPut
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/mode.ts [app-client] (ecmascript)");
;
// Em modo API, as chamadas usam a própria origem do site e mantêm os
// cookies de sessão first-party. /api/public/** passa antes pelo cache do servidor (src/app/api/public).
const API_BASE_URL = '';
const TIMEOUT_MS = 15_000;
const RETRYABLE = new Set([
    408,
    429,
    500,
    502,
    503,
    504
]);
const MAX_GET_RETRIES = 2;
class ApiError extends Error {
    status;
    details;
    code;
    constructor(status, message, details, code){
        super(message), this.status = status, this.details = details, this.code = code;
        this.name = 'ApiError';
    }
}
async function requestInBrowser(method, path, body, options) {
    options.signal?.throwIfAborted();
    try {
        const { localRequest } = await __turbopack_context__.A("[project]/src/app/_shared/services/local/transport.ts [app-client] (ecmascript, async loader)");
        options.signal?.throwIfAborted();
        return await localRequest(method, path, body, options.idempotencyKey);
    } catch (caught) {
        if (caught instanceof __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["LocalError"]) throw new ApiError(caught.status, caught.message, caught.details, caught.code);
        throw caught;
    }
}
async function errorFrom(response) {
    const payload = await response.json().catch(()=>({}));
    const safe = {
        401: 'Sua sessão expirou. Entre novamente para continuar.',
        404: 'Pedido não encontrado ou não pertence a esta conta.',
        409: 'Este pedido já foi pago ou possui uma tentativa ativa.',
        422: 'Complete os dados obrigatórios do seu perfil antes de continuar.',
        429: 'Muitas pessoas comprando agora. Aguarde alguns segundos e tente novamente.',
        503: 'O serviço está temporariamente indisponível. Tente novamente em instantes.'
    };
    const message = payload.code && payload.message || safe[response.status] || payload.message || payload.error || 'Não foi possível concluir a solicitação.';
    return new ApiError(response.status, message, payload.details, payload.code);
}
const normalize = (path)=>path.startsWith('/') ? path : `/${path}`;
const sleep = (ms)=>new Promise((resolve)=>setTimeout(resolve, ms));
// Espera exponencial com jitter (evita que milhares de clientes repitam no mesmo instante); respeita Retry-After.
const backoff = (attempt, retryAfter)=>{
    const seconds = Number(retryAfter);
    return Number.isFinite(seconds) && seconds > 0 ? Math.min(seconds, 10) * 1000 : Math.min(4000, 400 * 2 ** attempt) * (0.5 + Math.random());
};
async function send(path, init, signal) {
    const controller = new AbortController();
    const timer = setTimeout(()=>controller.abort(), TIMEOUT_MS);
    const abort = ()=>controller.abort();
    signal?.addEventListener('abort', abort);
    try {
        return await fetch(`${API_BASE_URL}${path}`, {
            credentials: 'include',
            ...init,
            signal: controller.signal
        });
    } catch (caught) {
        if (signal?.aborted) throw caught;
        throw new ApiError(0, controller.signal.aborted ? 'O servidor demorou para responder. Tente novamente.' : 'Sem conexão com o servidor. Verifique sua internet.');
    } finally{
        clearTimeout(timer);
        signal?.removeEventListener('abort', abort);
    }
}
// GETs idênticos simultâneos (vários componentes pedindo o mesmo catálogo) viram uma única requisição.
const inflight = new Map();
function publicApiGet(path, options = {}) {
    const url = normalize(path);
    if (__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["localDataMode"] && !__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["serverDataMode"] && ("TURBOPACK compile-time value", "object") !== 'undefined') return requestInBrowser('GET', url, undefined, options);
    const shared = !options.signal && inflight.get(url);
    if (shared) return shared;
    const request = (async ()=>{
        for(let attempt = 0;; attempt++){
            // Catálogo público usa o cache HTTP (Cache-Control vindo do servidor); dados da conta nunca.
            const response = await send(url, {
                headers: {
                    Accept: 'application/json'
                },
                cache: url.startsWith('/api/public/') ? 'default' : 'no-store'
            }, options.signal).catch((caught)=>{
                if (caught instanceof ApiError && caught.status === 0 && attempt < MAX_GET_RETRIES) return null;
                throw caught;
            });
            if (response?.ok) return response.json();
            if (attempt < MAX_GET_RETRIES && (!response || RETRYABLE.has(response.status))) {
                await sleep(backoff(attempt, response?.headers.get('Retry-After') ?? null));
                continue;
            }
            throw await errorFrom(response);
        }
    })();
    if (!options.signal) {
        inflight.set(url, request);
        request.then(()=>inflight.delete(url), ()=>inflight.delete(url));
    }
    return request;
}
// Escritas não são repetidas automaticamente. Com idempotencyKey, o backend devolve o mesmo resultado
// se a mesma operação chegar duas vezes (duplo clique, rede instável, retry manual).
async function write(method, path, body, options = {}) {
    if (__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["localDataMode"] && !__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["serverDataMode"] && ("TURBOPACK compile-time value", "object") !== 'undefined') return requestInBrowser(method, normalize(path), body, options);
    const headers = {
        Accept: 'application/json'
    };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (options.idempotencyKey) headers['Idempotency-Key'] = options.idempotencyKey;
    const response = await send(normalize(path), {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        cache: 'no-store'
    }, options.signal);
    if (!response.ok) throw await errorFrom(response);
    return response.json().catch(()=>({}));
}
const publicApiPost = (path, body, options)=>write('POST', path, body, options);
const publicApiPatch = (path, body, options)=>write('PATCH', path, body, options);
const publicApiPut = (path, body, options)=>write('PUT', path, body, options);
const publicApiDelete = (path, options)=>write('DELETE', path, undefined, options);
const newIdempotencyKey = ()=>crypto.randomUUID();
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/services/public/eventSales.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "eventSaleState",
    ()=>eventSaleState,
    "eventTimeZone",
    ()=>eventTimeZone
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/mode.ts [app-client] (ecmascript)");
;
const eventTimeZone = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["localDataMode"] ? 'America/Sao_Paulo' : 'UTC';
function eventSaleState(event) {
    if (event.soldOut || event.available != null && event.available <= 0) return 'sold-out';
    if (event.status !== 'ATIVO' || event.ticketAvailable === false || event.type !== 'CURSO' && event.salesEndAt && Date.parse(event.salesEndAt) <= Date.now()) {
        return 'closed';
    }
    return 'open';
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/services/public/mappers.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "asRecord",
    ()=>asRecord,
    "mapAlbumDetailFromApi",
    ()=>mapAlbumDetailFromApi,
    "mapAlbumFromApi",
    ()=>mapAlbumFromApi,
    "mapAlbumImageFromApi",
    ()=>mapAlbumImageFromApi,
    "mapClassFromApi",
    ()=>mapClassFromApi,
    "mapEventFromApi",
    ()=>mapEventFromApi,
    "optionalBoolean",
    ()=>optionalBoolean,
    "optionalNullableNumber",
    ()=>optionalNullableNumber,
    "optionalNumber",
    ()=>optionalNumber,
    "optionalString",
    ()=>optionalString,
    "stringValue",
    ()=>stringValue,
    "unwrapList",
    ()=>unwrapList
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$imageFocus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/utils/imageFocus.ts [app-client] (ecmascript)");
;
function unwrapList(response) {
    if (Array.isArray(response)) return response;
    return response.data ?? response.items ?? response.results ?? [];
}
function mapAlbumFromApi(item) {
    return {
        id: stringValue(item.id),
        title: stringValue(item.title ?? item.titulo ?? item.name ?? item.nome, 'Álbum'),
        slug: stringValue(item.slug ?? item.id),
        description: optionalString(item.description ?? item.descricao),
        city: optionalString(item.city ?? item.cidade),
        date: optionalString(item.date ?? item.data ?? item.eventDate),
        coverImage: optionalString(item.coverImage ?? item.coverUrl ?? item.cover ?? item.image ?? item.imageUrl ?? item.secure_url),
        cloudinaryFolder: optionalString(item.cloudinaryFolder ?? item.folder ?? item.pastaCloudinary),
        photoCount: optionalNumber(item.photoCount ?? item.photosCount ?? item.quantidadeFotos ?? item._count),
        status: optionalString(item.status),
        displayOrder: optionalNumber(item.displayOrder ?? item.order ?? item.ordem)
    };
}
function mapAlbumDetailFromApi(item) {
    const album = mapAlbumFromApi(item);
    const rawImages = Array.isArray(item.images) ? item.images : Array.isArray(item.photos) ? item.photos : Array.isArray(item.fotos) ? item.fotos : [];
    return {
        ...album,
        images: rawImages.map((image, index)=>mapAlbumImageFromApi(asRecord(image), index))
    };
}
function mapAlbumImageFromApi(item, index = 0) {
    const url = stringValue(item.url ?? item.secure_url ?? item.secureUrl ?? item.imageUrl);
    return {
        id: stringValue(item.id ?? item.publicId ?? item.public_id ?? index),
        url,
        thumbnailUrl: optionalString(item.thumbnailUrl ?? item.thumbnail_url) ?? url,
        alt: optionalString(item.alt ?? item.title ?? item.caption),
        width: optionalNumber(item.width),
        height: optionalNumber(item.height)
    };
}
function mapEventFromApi(item) {
    return {
        id: stringValue(item.id),
        title: stringValue(item.title ?? item.titulo ?? item.name ?? item.nome, 'Evento'),
        slug: optionalString(item.slug),
        type: optionalString(item.type ?? item.tipo ?? item.category ?? item.eventType),
        description: optionalString(item.description ?? item.descricao),
        program: optionalString(item.program ?? item.programacao),
        image: optionalString(item.banner ?? item.bannerUrl ?? item.image ?? item.imageUrl ?? item.coverImage),
        imageFocus: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$imageFocus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["imageFocus"])(item.imageFocus ?? item.enquadramento),
        date: optionalString(item.date ?? item.data ?? item.startsAt ?? item.startDate),
        time: optionalString(item.time ?? item.horario),
        place: optionalString(item.place ?? item.local ?? item.venue),
        city: optionalString(item.city ?? item.cidade),
        startingPrice: optionalNumber(item.startingPrice ?? item.price ?? item.valorInicial ?? item.valor),
        status: optionalString(item.status),
        detailHref: optionalString(item.detailHref ?? item.link ?? item.url),
        ticketAvailable: optionalBoolean(item.ticketAvailable ?? item.hasTickets ?? item.disponibilidadeIngresso),
        available: optionalNullableNumber(item.available ?? item.vagasDisponiveis),
        soldOut: optionalBoolean(item.soldOut ?? item.esgotado),
        free: optionalBoolean(item.free ?? item.gratuito),
        capacity: optionalNullableNumber(item.capacity ?? item.capacidade),
        salesEndAt: optionalString(item.salesEndAt ?? item.dataLimiteInscricao)
    };
}
function mapClassFromApi(item) {
    return {
        id: stringValue(item.id),
        title: stringValue(item.title ?? item.titulo ?? item.name ?? item.nome, 'Turma'),
        slug: optionalString(item.slug),
        description: optionalString(item.description ?? item.descricao),
        program: optionalString(item.program ?? item.programacao),
        city: optionalString(item.city ?? item.cidade),
        place: optionalString(item.place ?? item.local ?? item.venue),
        startsAt: optionalString(item.startsAt ?? item.startDate ?? item.dataInicio),
        weekday: optionalString(item.weekday ?? item.diaSemana),
        time: optionalString(item.time ?? item.horario),
        lessons: optionalNumber(item.lessons ?? item.aulas ?? item.quantidadeAulas),
        signupFee: optionalNumber(item.signupFee ?? item.taxaInscricao ?? item.price ?? item.preco),
        capacity: optionalNumber(item.capacity ?? item.capacidade),
        occupied: optionalNumber(item.occupied ?? item.vagasOcupadas),
        availableSpots: optionalNumber(item.availableSpots ?? item.vagasDisponiveis ?? item.available),
        image: optionalString(item.image ?? item.imageUrl ?? item.banner ?? item.bannerUrl ?? item.coverImage),
        imageFocus: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$imageFocus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["imageFocus"])(item.imageFocus ?? item.enquadramento),
        status: optionalString(item.status),
        signupHref: optionalString(item.signupHref ?? item.registrationUrl ?? item.linkInscricao)
    };
}
function asRecord(value) {
    return value && typeof value === 'object' ? value : {};
}
function stringValue(value, fallback = '') {
    if (typeof value === 'string') return value;
    if (typeof value === 'number') return String(value);
    return fallback;
}
function optionalString(value) {
    const parsed = stringValue(value);
    return parsed || undefined;
}
function optionalNumber(value) {
    if (typeof value === 'number') return value;
    if (typeof value === 'string' && value.trim()) {
        const parsed = Number(value.replace(',', '.'));
        return Number.isFinite(parsed) ? parsed : undefined;
    }
    if (value && typeof value === 'object' && 'photos' in value) {
        const photos = value.photos;
        return optionalNumber(photos);
    }
    return undefined;
}
function optionalNullableNumber(value) {
    if (value === null) return null;
    return optionalNumber(value);
}
function optionalBoolean(value) {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'string') return [
        'true',
        '1',
        'yes',
        'sim'
    ].includes(value.toLowerCase());
    return undefined;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/services/public/publicAlbumService.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "publicAlbumService",
    ()=>publicAlbumService
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/public/apiClient.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/public/mappers.ts [app-client] (ecmascript)");
;
;
const publicAlbumService = {
    async list () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["unwrapList"])(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicApiGet"])('/api/public/albums')).map(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mapAlbumFromApi"]);
    },
    async getBySlug (slug) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mapAlbumDetailFromApi"])(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicApiGet"])(`/api/public/albums/${encodeURIComponent(slug)}`));
    },
    async getPhotos (slug, cursor, limit = 40) {
        const params = new URLSearchParams({
            limit: String(limit)
        });
        if (cursor) params.set('cursor', cursor);
        const response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicApiGet"])(`/api/public/albums/${encodeURIComponent(slug)}/photos?${params}`);
        return {
            data: (response.data ?? []).map((item, index)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mapAlbumImageFromApi"])(item, index)),
            nextCursor: response.nextCursor ?? null,
            total: response.total ?? response.data?.length ?? 0
        };
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/services/public/publicClassService.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "publicClassService",
    ()=>publicClassService
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/public/apiClient.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/public/mappers.ts [app-client] (ecmascript)");
;
;
const publicClassService = {
    async listAvailable () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["unwrapList"])(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicApiGet"])('/api/public/events?type=CURSO&upcoming=false&limit=100')).map(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mapClassFromApi"]);
    },
    async getBySlug (slug) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mapClassFromApi"])(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicApiGet"])(`/api/public/events/${encodeURIComponent(slug)}`));
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/services/public/ticketService.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "ticketService",
    ()=>ticketService
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/public/apiClient.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/public/mappers.ts [app-client] (ecmascript)");
;
;
const ticketService = {
    async listEvents () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["unwrapList"])(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicApiGet"])('/api/public/events?upcoming=false&limit=100')).map(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mapEventFromApi"]);
    },
    async listAvailableEvents () {
        return (await ticketService.listEvents()).filter((event)=>!event.soldOut);
    },
    async getEvent (id) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mapEventFromApi"])(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicApiGet"])(`/api/public/events/${encodeURIComponent(String(id))}`));
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/services/store/cartService.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "cartService",
    ()=>cartService
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/public/apiClient.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/public/mappers.ts [app-client] (ecmascript)");
;
;
const KINDS = [
    'EVENT',
    'PRODUCT',
    'COURSE'
];
function mapLine(raw) {
    const kind = KINDS.includes(String(raw.kind ?? raw.tipo)) ? String(raw.kind ?? raw.tipo) : raw.productId ? 'PRODUCT' : raw.courseId ? 'COURSE' : 'EVENT';
    const refId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["stringValue"])(raw.refId ?? raw.eventId ?? raw.productId ?? raw.courseId);
    const variantId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalString"])(raw.variantId ?? raw.varianteId);
    const snapshot = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["asRecord"])(raw.snapshot ?? raw);
    return {
        key: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["stringValue"])(raw.key, kind === 'PRODUCT' ? `PRODUCT:${refId}:${variantId ?? 'u'}` : `${kind}:${refId}`),
        kind,
        refId,
        variantId,
        variantLabel: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalString"])(raw.variantLabel ?? raw.tamanho),
        quantity: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalNumber"])(raw.quantity ?? raw.quantidade) ?? 1,
        holders: Array.isArray(raw.holders) ? raw.holders.map((holder)=>{
            const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["asRecord"])(holder);
            return {
                name: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["stringValue"])(value.name ?? value.nome),
                cpf: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["stringValue"])(value.cpf)
            };
        }) : undefined,
        snapshot: {
            title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["stringValue"])(snapshot.title ?? snapshot.name ?? snapshot.nome, 'Item'),
            type: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalString"])(snapshot.type ?? snapshot.tipo),
            image: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalString"])(snapshot.image ?? snapshot.imagem ?? snapshot.banner),
            startingPrice: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalNumber"])(snapshot.unitPrice ?? snapshot.startingPrice ?? snapshot.preco),
            date: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalString"])(snapshot.date ?? snapshot.startsAt ?? snapshot.data),
            city: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalString"])(snapshot.city ?? snapshot.cidade),
            place: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalString"])(snapshot.place ?? snapshot.venue ?? snapshot.local),
            href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalString"])(snapshot.href)
        }
    };
}
const toItems = (payload)=>{
    const record = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["asRecord"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["asRecord"])(payload).data ?? payload);
    return (Array.isArray(record.items) ? record.items : []).map((item)=>mapLine((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["asRecord"])(item)));
};
const path = (key)=>`/api/cart/items/${encodeURIComponent(key)}`;
// Resposta sem a lista completa (só a linha alterada, 204...) não pode zerar o carrinho: busca de novo.
const hasItems = (payload)=>Array.isArray((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["asRecord"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["asRecord"])(payload).data ?? payload).items);
const settle = async (payload)=>hasItems(payload) ? toItems(payload) : toItems(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicApiGet"])('/api/cart'));
const cartService = {
    get: async ()=>toItems(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicApiGet"])('/api/cart')),
    add: async (line)=>settle(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicApiPost"])('/api/cart/items', line)),
    setQuantity: async (key, quantity)=>settle(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicApiPatch"])(path(key), {
            quantity
        })),
    setHolders: async (key, holders)=>settle(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicApiPatch"])(path(key), {
            holders
        })),
    remove: async (key)=>settle(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicApiDelete"])(path(key))),
    clear: async ()=>toItems(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicApiDelete"])('/api/cart'))
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/services/store/storeService.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "mapCourseFromApi",
    ()=>mapCourseFromApi,
    "mapProductFromApi",
    ()=>mapProductFromApi,
    "storeService",
    ()=>storeService
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/public/apiClient.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/public/mappers.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$ticketService$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/public/ticketService.ts [app-client] (ecmascript)");
;
;
;
const list = (value)=>(Array.isArray(value) ? value : []).map(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["asRecord"]);
const strings = (value)=>(Array.isArray(value) ? value : []).map((item)=>typeof item === 'string' ? item : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["stringValue"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["asRecord"])(item).url ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["asRecord"])(item).secure_url ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["asRecord"])(item).name ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["asRecord"])(item).nome)).filter(Boolean);
function mapProductFromApi(item) {
    const variants = list(item.variants ?? item.variantes).map((variant)=>({
            id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["stringValue"])(variant.id),
            label: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["stringValue"])(variant.label ?? variant.name ?? variant.nome ?? variant.tamanho, 'Único'),
            available: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalNullableNumber"])(variant.available ?? variant.estoque) ?? null,
            price: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalNumber"])(variant.price ?? variant.preco)
        }));
    const available = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalNullableNumber"])(item.available ?? item.estoque) ?? null;
    return {
        id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["stringValue"])(item.id),
        slug: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["stringValue"])(item.slug ?? item.id),
        title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["stringValue"])(item.title ?? item.name ?? item.nome, 'Produto'),
        description: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalString"])(item.description ?? item.descricao),
        category: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalString"])(item.category ?? item.categoria),
        images: strings(item.images ?? item.imagens).concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalString"])(item.image ?? item.imagem) ?? []).filter((url, index, all)=>all.indexOf(url) === index),
        price: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalNumber"])(item.price ?? item.preco) ?? 0,
        compareAtPrice: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalNumber"])(item.compareAtPrice ?? item.precoDe),
        variants,
        available,
        soldOut: Boolean(item.soldOut ?? item.esgotado) || available === 0
    };
}
function mapCourseFromApi(item) {
    const modules = list(item.modules ?? item.modulos).map((module)=>({
            id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["stringValue"])(module.id),
            title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["stringValue"])(module.title ?? module.titulo, 'Módulo'),
            lessons: list(module.lessons ?? module.aulas).map((lesson)=>({
                    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["stringValue"])(lesson.id),
                    title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["stringValue"])(lesson.title ?? lesson.titulo, 'Aula'),
                    durationMinutes: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalNumber"])(lesson.durationMinutes ?? lesson.duracaoMinutos),
                    preview: Boolean(lesson.preview ?? lesson.gratuita)
                }))
        }));
    return {
        id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["stringValue"])(item.id),
        slug: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["stringValue"])(item.slug ?? item.id),
        title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["stringValue"])(item.title ?? item.titulo ?? item.nome, 'Curso online'),
        subtitle: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalString"])(item.subtitle ?? item.subtitulo),
        description: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalString"])(item.description ?? item.descricao),
        image: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalString"])(item.image ?? item.imagem ?? item.banner ?? item.coverImage),
        trailerUrl: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalString"])(item.trailerUrl ?? item.trailer),
        level: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalString"])(item.level ?? item.nivel),
        price: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalNumber"])(item.price ?? item.preco) ?? 0,
        compareAtPrice: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalNumber"])(item.compareAtPrice ?? item.precoDe),
        lessonsCount: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalNumber"])(item.lessonsCount ?? item.totalAulas) ?? modules.reduce((sum, module)=>sum + module.lessons.length, 0),
        durationMinutes: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalNumber"])(item.durationMinutes ?? item.duracaoMinutos) ?? 0,
        accessDays: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalNullableNumber"])(item.accessDays ?? item.diasAcesso) ?? null,
        maxDevices: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["optionalNumber"])(item.maxDevices ?? item.limiteDispositivos) ?? 2,
        teachers: strings(item.teachers ?? item.professores),
        highlights: strings(item.highlights ?? item.destaques),
        modules
    };
}
const eventItem = (event)=>{
    const course = event.type === 'CURSO';
    return {
        key: `EVENT:${event.id}`,
        kind: 'EVENT',
        category: course ? 'cursos-presenciais' : 'ingressos',
        refId: event.id,
        slug: event.slug ?? event.id,
        title: event.title,
        image: event.image,
        imageFocus: event.imageFocus,
        price: event.startingPrice ?? 0,
        date: event.date,
        city: event.city,
        place: event.place,
        href: `/loja/eventos/${encodeURIComponent(event.slug ?? event.id)}`,
        badge: course ? 'Turma presencial' : event.type === 'BAILE' ? 'Baile' : 'Evento',
        soldOut: Boolean(event.soldOut),
        event
    };
};
const productItem = (product)=>({
        key: `PRODUCT:${product.id}`,
        kind: 'PRODUCT',
        category: 'produtos',
        refId: product.id,
        slug: product.slug,
        title: product.title,
        subtitle: product.category,
        image: product.images[0],
        price: product.price,
        compareAtPrice: product.compareAtPrice,
        href: `/loja/produtos/${encodeURIComponent(product.slug)}`,
        badge: product.category ?? 'Produto',
        soldOut: product.soldOut,
        product
    });
const courseItem = (course)=>({
        key: `COURSE:${course.id}`,
        kind: 'COURSE',
        category: 'cursos-online',
        refId: course.id,
        slug: course.slug,
        title: course.title,
        subtitle: course.subtitle,
        image: course.image,
        price: course.price,
        compareAtPrice: course.compareAtPrice,
        href: `/loja/cursos/${encodeURIComponent(course.slug)}`,
        badge: 'Curso online',
        soldOut: false,
        course
    });
const storeService = {
    events: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$ticketService$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ticketService"].listAvailableEvents(),
    products: async ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["unwrapList"])(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicApiGet"])('/api/public/products')).map(mapProductFromApi),
    product: async (slug)=>mapProductFromApi(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicApiGet"])(`/api/public/products/${encodeURIComponent(slug)}`)),
    courses: async ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$mappers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["unwrapList"])(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicApiGet"])('/api/public/courses')).map(mapCourseFromApi),
    course: async (slug)=>mapCourseFromApi(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["publicApiGet"])(`/api/public/courses/${encodeURIComponent(slug)}`)),
    async catalog (collection) {
        if (collection === 'produtos') return (await storeService.products()).map(productItem);
        if (collection === 'cursos-online') return (await storeService.courses()).map(courseItem);
        return (await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$public$2f$ticketService$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ticketService"].listEvents()).map(eventItem);
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/services/store/types.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "MAX_CART_QUANTITY",
    ()=>MAX_CART_QUANTITY
]);
const MAX_CART_QUANTITY = 20;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/utils/cookies.ts [app-client] (ecmascript)",((__turbopack_context__) => {


// Cookies first-party lidos pelo navegador (consentimento, pedido em andamento, preferências).
// Sessão, carrinho e aparelho são cookies httpOnly do backend e nunca passam por aqui.
__turbopack_context__.s([
    "deleteCookie",
    ()=>deleteCookie,
    "readCookie",
    ()=>readCookie,
    "writeCookie",
    ()=>writeCookie
]);
function readCookie(name) {
    if (typeof document === 'undefined') return null;
    const match = document.cookie.split('; ').find((part)=>part.startsWith(`${name}=`));
    return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}
function writeCookie(name, value, maxAgeSeconds) {
    if (typeof document === 'undefined') return;
    const secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${maxAgeSeconds}; Path=/; SameSite=Lax${secure}`;
}
const deleteCookie = (name)=>writeCookie(name, '', 0);
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/utils/hosts.ts [app-client] (ecmascript)",((__turbopack_context__) => {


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
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/utils/imageFocus.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "focusDefault",
    ()=>focusDefault,
    "focusPosition",
    ()=>focusPosition,
    "focusZoom",
    ()=>focusZoom,
    "imageFocus",
    ()=>imageFocus
]);
const focusDefault = {
    x: 50,
    y: 50,
    zoom: 1
};
const clamp = (value, min, max, fallback)=>{
    const n = Number(value);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n * 100) / 100)) : fallback;
};
function imageFocus(value) {
    if (!value || typeof value !== 'object') return undefined;
    const raw = value;
    const focus = {
        x: clamp(raw.x, 0, 100, focusDefault.x),
        y: clamp(raw.y, 0, 100, focusDefault.y),
        zoom: clamp(raw.zoom ?? raw.escala, 1, 3, 1)
    };
    return focus.x === focusDefault.x && focus.y === focusDefault.y && focus.zoom === 1 ? undefined : focus;
}
const focusPosition = (focus)=>focus ? {
        objectPosition: `${focus.x}% ${focus.y}%`
    } : undefined;
const focusZoom = (focus)=>focus && focus.zoom > 1 ? {
        transform: `scale(${focus.zoom})`,
        transformOrigin: `${focus.x}% ${focus.y}%`
    } : undefined;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/utils/loginPreference.ts [app-client] (ecmascript)",((__turbopack_context__) => {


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
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/utils/maintenance.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "MAINTENANCE_PATH",
    ()=>MAINTENANCE_PATH,
    "maintenanceEnabled",
    ()=>maintenanceEnabled
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
const MAINTENANCE_PATH = '/manutencao';
function maintenanceEnabled(area) {
    const flag = area === 'loja' ? __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.MAINTENANCE_STORE : __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.MAINTENANCE_STUDENT;
    return flag === 'true' || flag !== 'false' && ("TURBOPACK compile-time value", "development") === 'production';
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/utils/publicFormatters.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "formatCurrency",
    ()=>formatCurrency,
    "formatEventDate",
    ()=>formatEventDate,
    "formatEventTime",
    ()=>formatEventTime,
    "formatPrice",
    ()=>formatPrice,
    "formatShortDate",
    ()=>formatShortDate
]);
const DATE_LOCALE = 'pt-BR';
const dateParts = (value)=>{
    if (!value) return null;
    const date = value instanceof Date ? value : new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
};
function formatEventDate(value, timeZone = 'UTC') {
    const date = dateParts(value);
    return date ? new Intl.DateTimeFormat(DATE_LOCALE, {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        timeZone
    }).format(date) : 'Data a confirmar';
}
function formatEventTime(value, timeZone = 'UTC') {
    const date = dateParts(value);
    return date ? new Intl.DateTimeFormat(DATE_LOCALE, {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone
    }).format(date) : 'Horário a confirmar';
}
function formatShortDate(value, timeZone = 'UTC') {
    const date = dateParts(value);
    return date ? {
        day: new Intl.DateTimeFormat(DATE_LOCALE, {
            day: '2-digit',
            timeZone
        }).format(date),
        month: new Intl.DateTimeFormat(DATE_LOCALE, {
            month: 'short',
            timeZone
        }).format(date).replace('.', '').toUpperCase(),
        weekday: new Intl.DateTimeFormat(DATE_LOCALE, {
            weekday: 'short',
            timeZone
        }).format(date).replace('.', '').toUpperCase()
    } : {
        day: '--',
        month: '',
        weekday: ''
    };
}
function formatCurrency(value) {
    return new Intl.NumberFormat(DATE_LOCALE, {
        style: 'currency',
        currency: 'BRL'
    }).format(value ?? 0);
}
function formatPrice(value, context = 'Entrada') {
    return !value || value <= 0 ? `${context}: Gratuita` : `${context}: ${formatCurrency(value)}`;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
})]})(),"[project]/src/app/_shared/components/site/CatalogPreview.module.css [app-client] (css module)",((__turbopack_context__) => {

__turbopack_context__.v({
  "action": "CatalogPreview-module__mHmUXG__action",
  "booking": "CatalogPreview-module__mHmUXG__booking",
  "columns": "CatalogPreview-module__mHmUXG__columns",
  "description": "CatalogPreview-module__mHmUXG__description",
  "fact": "CatalogPreview-module__mHmUXG__fact",
  "factIcon": "CatalogPreview-module__mHmUXG__factIcon",
  "facts": "CatalogPreview-module__mHmUXG__facts",
  "flyer": "CatalogPreview-module__mHmUXG__flyer",
  "preview": "CatalogPreview-module__mHmUXG__preview",
  "price": "CatalogPreview-module__mHmUXG__price",
  "reading": "CatalogPreview-module__mHmUXG__reading",
  "scroll": "CatalogPreview-module__mHmUXG__scroll",
  "single": "CatalogPreview-module__mHmUXG__single",
});
}),"[project]/src/app/_shared/components/ui/SiteDialog.module.css [app-client] (css module)",((__turbopack_context__) => {

__turbopack_context__.v({
  "appear": "SiteDialog-module__N1G-_W__appear",
  "body": "SiteDialog-module__N1G-_W__body",
  "dialog": "SiteDialog-module__N1G-_W__dialog",
  "footer": "SiteDialog-module__N1G-_W__footer",
  "header": "SiteDialog-module__N1G-_W__header",
  "iconButton": "SiteDialog-module__N1G-_W__iconButton",
});
})]);

//# sourceMappingURL=src_app__shared_204_i1wvv2qmc._.js.map