module.exports=["[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "EventTablesPanel",
    ()=>EventTablesPanel
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/free-solid-svg-icons/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/react-fontawesome/index.es.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/local/LocalUi.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/eventTables.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$finance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/finance.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$types$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/types.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$AdminDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/AdminDialog.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$ImageField$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/ImageField.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$printEventDocument$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/printEventDocument.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$useWideAdminLayout$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/useWideAdminLayout.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$PaymentChoice$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/PaymentChoice.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$PaymentLinkButton$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/PaymentLinkButton.tsx [app-ssr] (ecmascript)");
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
const people = (count)=>`${count} ${count === 1 ? 'pessoa' : 'pessoas'}`;
const seats = (count)=>`${count} ${count === 1 ? 'lugar' : 'lugares'}`;
const muted = 'text-xs text-[var(--muted)]';
// Verde: livre · laranja: aguardando pagamento · cinza: reservada e paga.
const stateStyle = {
    LIVRE: 'border-green-800 bg-green-600 text-white',
    RESERVADA: 'border-orange-700 bg-orange-500 text-white',
    VENDIDA: 'border-gray-600 bg-gray-400 text-white'
};
const stateText = {
    LIVRE: 'text-green-700',
    RESERVADA: 'text-orange-700',
    VENDIDA: 'text-gray-600'
};
const mapTypes = [
    'image/jpeg',
    'image/png'
];
function EventTablesPanel({ data, event, events, onEvent }) {
    const [selected, select] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [mode, setMode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('vender');
    const [focus, setFocus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [jump, setJump] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [drafts, setDrafts] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({});
    const [creating, setCreating] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [editingAll, setEditingAll] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [mobileView, setMobileView] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('lista');
    const [limit, setLimit] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(24);
    const wide = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$useWideAdminLayout$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useWideAdminLayout"])();
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    const map = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const dragging = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])('');
    const dragPointer = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const tables = (data.eventTables ?? []).filter((item)=>item.eventId === event.id).sort((a, b)=>a.number - b.number);
    const summary = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tableSummary"])(tables);
    const table = tables.find((item)=>item.id === selected);
    const enrollments = data.enrollments.filter((item)=>item.status === 'ATIVA' && data.groups.some((group)=>group.id === item.groupId && group.rules.eventId === event.id));
    const changed = Object.keys(drafts).length;
    const overdue = tables.filter((item)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tableOverdue"])(item, event));
    const listed = tables.filter((item)=>!focus || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tableState"])(item) === focus);
    const spotOf = (item)=>drafts[item.id] ?? {
            x: item.x ?? 50,
            y: item.y ?? 50
        };
    const move = (id, spot)=>setDrafts((list)=>({
                ...list,
                [id]: {
                    x: Math.min(100, Math.max(0, Math.round(spot.x * 10) / 10)),
                    y: Math.min(100, Math.max(0, Math.round(spot.y * 10) / 10))
                }
            }));
    const pointer = (change)=>{
        const box = map.current?.getBoundingClientRect();
        return box ? {
            x: (change.clientX - box.left) / box.width * 100,
            y: (change.clientY - box.top) / box.height * 100
        } : undefined;
    };
    const keyMove = (item, key)=>{
        const step = key.shiftKey ? 5 : 1, spot = spotOf(item);
        const delta = {
            ArrowLeft: [
                -step,
                0
            ],
            ArrowRight: [
                step,
                0
            ],
            ArrowUp: [
                0,
                -step
            ],
            ArrowDown: [
                0,
                step
            ]
        }[key.key];
        if (!delta || mode !== 'organizar') return;
        key.preventDefault();
        move(item.id, {
            x: spot.x + delta[0],
            y: spot.y + delta[1]
        });
    };
    const savePositions = ()=>void action.run(async ()=>{
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["placeEventTables"])(event.id, Object.entries(drafts).map(([id, spot])=>({
                    id,
                    ...spot
                })));
            setDrafts({});
        }, 'Posições salvas.');
    const choose = (id)=>select(id);
    const newSale = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
        type: "button",
        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"]} min-h-11 gap-2`,
        onClick: ()=>setCreating(true),
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faPlus"],
                "aria-hidden": "true"
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 63,
                columnNumber: 115
            }, this),
            "Adicionar mesas"
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
        lineNumber: 63,
        columnNumber: 19
    }, this);
    const dialog = creating && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(NewSaleDialog, {
        data: data,
        event: event,
        events: events,
        onEvent: onEvent,
        onClose: ()=>{
            setCreating(false);
            select('');
        }
    }, void 0, false, {
        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
        lineNumber: 64,
        columnNumber: 30
    }, this);
    if (!tables.length) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "grid gap-4",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: "grid justify-items-center gap-4 rounded-xl border border-dashed border-[var(--line)] bg-white px-4 py-14 text-center",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "grid size-14 place-items-center rounded-full bg-[var(--soft)] text-2xl text-[var(--accent)]",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faChair"],
                            "aria-hidden": "true"
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                            lineNumber: 68,
                            columnNumber: 117
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 68,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "grid max-w-md gap-1",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                className: "font-display text-xl font-bold",
                                children: "Nenhuma mesa neste evento"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 69,
                                columnNumber: 44
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-sm text-[var(--muted)]",
                                children: "Adicione as mesas e, se tiver, a planta do salão. Depois, escolha uma mesa no mapa para vender ou reservar."
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 70,
                                columnNumber: 9
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 69,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex flex-wrap justify-center gap-2",
                        children: newSale
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 71,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 67,
                columnNumber: 5
            }, this),
            dialog
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
        lineNumber: 66,
        columnNumber: 30
    }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "grid gap-4",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dl", {
                className: "cg-table-metrics grid grid-cols-2 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] sm:grid-cols-3 2xl:grid-cols-6",
                children: [
                    {
                        label: 'Total de mesas',
                        value: summary.total
                    },
                    {
                        label: 'Livres',
                        value: summary.free,
                        color: 'text-green-700'
                    },
                    {
                        label: 'Aguardando pagamento',
                        value: summary.reserved,
                        color: 'text-orange-700'
                    },
                    {
                        label: 'Pagas',
                        value: summary.sold
                    },
                    {
                        label: 'Recebido',
                        value: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["brl"])(summary.received),
                        color: 'text-green-700'
                    },
                    {
                        label: 'A receber',
                        value: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["brl"])(summary.pending)
                    }
                ].map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "min-w-0 border-b border-r border-[var(--line)] px-4 py-3 last:border-r-0 lg:border-b-0",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                className: "text-xs text-[var(--muted)]",
                                children: item.label
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 78,
                                columnNumber: 518
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                className: `mt-1 font-display text-2xl font-bold tabular-nums ${item.color ?? ''}`,
                                children: item.value
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 78,
                                columnNumber: 579
                            }, this)
                        ]
                    }, item.label, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 78,
                        columnNumber: 397
                    }, this))
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 77,
                columnNumber: 5
            }, this),
            overdue.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                role: "status",
                className: "flex flex-wrap items-center gap-2 rounded-xl border border-orange-300 bg-orange-50 p-3 text-sm",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "mr-auto",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                children: [
                                    overdue.length,
                                    " mesa(s) sem pagamento"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 80,
                                columnNumber: 180
                            }, this),
                            " no dia do evento. Retire a reserva para vender de novo, antes do baile ou na hora."
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 80,
                        columnNumber: 154
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"],
                        disabled: action.busy,
                        onClick: ()=>void action.run(async ()=>{
                                const count = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["releaseOverdueTables"])(event.id);
                                select('');
                                return count;
                            }, 'Reservas retiradas. As mesas estão livres para vender.'),
                        children: "Liberar todas para venda"
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 81,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 80,
                columnNumber: 28
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px] 2xl:grid-cols-[minmax(0,1fr)_380px]",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                        "aria-labelledby": "table-map-title",
                        className: "cg-panel min-w-0 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)]",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                                className: "flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] p-4 sm:px-5",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                                id: "table-map-title",
                                                className: "font-display text-xl font-bold",
                                                children: "Mapa do salão"
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                                lineNumber: 85,
                                                columnNumber: 16
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "mt-1 text-xs text-[var(--muted)]",
                                                children: mode === 'vender' ? 'Selecione uma mesa para vender ou reservar.' : 'Arraste as mesas para organizar o salão.'
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                                lineNumber: 85,
                                                columnNumber: 102
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                        lineNumber: 85,
                                        columnNumber: 11
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"]} min-h-12 gap-2`,
                                                onClick: ()=>setEditingAll(true),
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faPen"],
                                                        "aria-hidden": "true"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                                        lineNumber: 86,
                                                        columnNumber: 176
                                                    }, this),
                                                    "Editar mesas"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                                lineNumber: 86,
                                                columnNumber: 76
                                            }, this),
                                            newSale
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                        lineNumber: 86,
                                        columnNumber: 11
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 84,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        role: "group",
                                        "aria-label": "Modo do mapa",
                                        className: "inline-flex w-full rounded-lg border border-[var(--line)] p-0.5 sm:w-auto",
                                        children: [
                                            'vender',
                                            'organizar'
                                        ].map((key)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                "aria-pressed": mode === key,
                                                onClick: ()=>{
                                                    setMode(key);
                                                    select('');
                                                    if (key === 'organizar') setMobileView('mapa');
                                                },
                                                className: `min-h-12 flex-1 rounded-md px-3 text-sm font-bold sm:flex-none ${mode === key ? 'bg-gaucho-green text-white' : ''}`,
                                                children: key === 'vender' ? 'Vender' : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faArrowsUpDownLeftRight"],
                                                            className: "mr-1.5",
                                                            "aria-hidden": "true"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                                            lineNumber: 90,
                                                            columnNumber: 376
                                                        }, this),
                                                        "Organizar mapa"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                                    lineNumber: 90,
                                                    columnNumber: 374
                                                }, this)
                                            }, key, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                                lineNumber: 90,
                                                columnNumber: 60
                                            }, this))
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                        lineNumber: 89,
                                        columnNumber: 11
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                                        className: "flex w-full items-center gap-2 sm:ml-auto sm:w-auto",
                                        onSubmit: (submit)=>{
                                            submit.preventDefault();
                                            const found = tables.find((item)=>item.number === Number(jump));
                                            if (found) {
                                                choose(found.id);
                                                setJump('');
                                            }
                                        },
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                className: "sr-only",
                                                htmlFor: "ir-mesa",
                                                children: "Ir para a mesa nº"
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                                lineNumber: 93,
                                                columnNumber: 13
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                id: "ir-mesa",
                                                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"]} min-h-12 w-0 flex-1 py-1 sm:w-28 sm:flex-none`,
                                                type: "number",
                                                min: 1,
                                                inputMode: "numeric",
                                                placeholder: "Número da mesa",
                                                value: jump,
                                                onChange: (change)=>setJump(change.target.value)
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                                lineNumber: 93,
                                                columnNumber: 83
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"]} min-h-11`,
                                                disabled: !tables.some((item)=>item.number === Number(jump)),
                                                children: "Localizar"
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                                lineNumber: 94,
                                                columnNumber: 13
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                        lineNumber: 92,
                                        columnNumber: 11
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 88,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex flex-wrap items-center gap-2 border-t border-[var(--line)] px-4 py-3 sm:px-5",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    role: "group",
                                    "aria-label": "Destacar mesas por situação",
                                    className: "flex flex-wrap gap-1.5 text-xs",
                                    children: [
                                        [
                                            'LIVRE',
                                            'RESERVADA',
                                            'VENDIDA'
                                        ].map((key)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                "aria-pressed": focus === key,
                                                onClick: ()=>setFocus(focus === key ? '' : key),
                                                className: `inline-flex min-h-12 items-center gap-1.5 rounded-full border px-3 font-semibold ${focus === key ? 'border-gaucho-ink bg-gaucho-ink text-white' : 'border-[var(--line)] hover:bg-[var(--soft)]'}`,
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: `size-3 rounded-sm border ${stateStyle[key]}`
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                                        lineNumber: 98,
                                                        columnNumber: 220
                                                    }, this),
                                                    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tableStateLabels"][key],
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                        className: "tabular-nums",
                                                        children: key === 'LIVRE' ? summary.free : key === 'RESERVADA' ? summary.reserved : summary.sold
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                                        lineNumber: 98,
                                                        columnNumber: 309
                                                    }, this)
                                                ]
                                            }, key, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                                lineNumber: 97,
                                                columnNumber: 170
                                            }, this)),
                                        overdue.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "inline-flex min-h-9 items-center gap-1.5 px-1 text-gaucho-red",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "grid size-3.5 place-items-center rounded-full bg-gaucho-red text-[9px] font-bold text-white",
                                                    children: "!"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                                    lineNumber: 99,
                                                    columnNumber: 116
                                                }, this),
                                                overdue.length,
                                                " sem pagamento no dia"
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                            lineNumber: 99,
                                            columnNumber: 36
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                    lineNumber: 97,
                                    columnNumber: 11
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 96,
                                columnNumber: 9
                            }, this),
                            mode === 'organizar' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: `${muted} px-4 pb-3 sm:px-5`,
                                children: "Arraste ou use Tab e as setas (Shift move mais rápido). Salve as posições ao terminar."
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 101,
                                columnNumber: 34
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                role: "group",
                                "aria-label": "Visualização das mesas",
                                className: "grid grid-cols-2 gap-2 border-t border-[var(--line)] px-4 py-3 xl:hidden",
                                children: [
                                    'lista',
                                    'mapa'
                                ].map((view)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        "aria-pressed": mobileView === view,
                                        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"]} min-h-12 ${mobileView === view ? 'border-gaucho-green bg-gaucho-green/10 text-[var(--accent)]' : ''}`,
                                        onClick: ()=>{
                                            setMobileView(view);
                                            if (view === 'lista') setMode('vender');
                                        },
                                        children: view === 'lista' ? 'Lista de mesas' : 'Planta do salão'
                                    }, view, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                        lineNumber: 102,
                                        columnNumber: 190
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 102,
                                columnNumber: 9
                            }, this),
                            !wide && mobileView === 'lista' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "grid gap-3 border-t border-[var(--line)] p-4",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        role: "status",
                                        className: muted,
                                        children: [
                                            Math.min(limit, listed.length),
                                            " de ",
                                            listed.length,
                                            " mesas",
                                            focus ? ` · ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tableStateLabels"][focus]}` : ''
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                        lineNumber: 103,
                                        columnNumber: 107
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                                        className: "grid grid-cols-[repeat(auto-fill,minmax(76px,1fr))] gap-2",
                                        children: listed.slice(0, limit).map((item)=>{
                                            const state = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tableState"])(item);
                                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    "aria-label": `Selecionar mesa ${item.number}, ${seats(item.seats)}, ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tableStateLabels"][state]}`,
                                                    onClick: ()=>choose(item.id),
                                                    className: `grid min-h-24 w-full content-center gap-1 rounded-xl border-2 px-1 py-2 text-center focus-visible:outline focus-visible:outline-4 focus-visible:outline-gaucho-gold ${stateStyle[state]}`,
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-xs",
                                                            children: "Mesa"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                                            lineNumber: 103,
                                                            columnNumber: 767
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                            className: "font-display text-xl leading-none",
                                                            children: item.number
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                                            lineNumber: 103,
                                                            columnNumber: 804
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-xs",
                                                            children: seats(item.seats)
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                                            lineNumber: 103,
                                                            columnNumber: 870
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-[10px] leading-tight",
                                                            children: state === 'LIVRE' ? 'Livre' : state === 'VENDIDA' ? 'Paga' : 'A pagar'
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                                            lineNumber: 103,
                                                            columnNumber: 922
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                                    lineNumber: 103,
                                                    columnNumber: 418
                                                }, this)
                                            }, item.id, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                                lineNumber: 103,
                                                columnNumber: 400
                                            }, this);
                                        })
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                        lineNumber: 103,
                                        columnNumber: 249
                                    }, this),
                                    !listed.length && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "py-5 text-center text-sm text-[var(--muted)]",
                                        children: "Nenhuma mesa nesta situação. Toque no filtro novamente para ver todas."
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                        lineNumber: 103,
                                        columnNumber: 1088
                                    }, this),
                                    listed.length > limit && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"]} min-h-12 w-full`,
                                        onClick: ()=>setLimit(limit + 24),
                                        children: [
                                            "Mostrar mais mesas (",
                                            listed.length - limit,
                                            ")"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                        lineNumber: 103,
                                        columnNumber: 1249
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 103,
                                columnNumber: 45
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                role: "region",
                                "aria-label": "Mapa interativo das mesas, role para os lados para ver todas",
                                tabIndex: 0,
                                className: `${wide || mobileView === 'mapa' ? '' : 'hidden'} overflow-x-auto border-y border-[var(--line)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-gaucho-green`,
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    ref: map,
                                    style: {
                                        minWidth: Math.max(800, Math.ceil(Math.sqrt(tables.length * 1.6)) * 56)
                                    },
                                    className: `relative select-none overflow-hidden ${event.tableMap ? '' : 'aspect-[16/10] bg-[var(--soft)] bg-[radial-gradient(circle,rgba(0,0,0,.08)_1px,transparent_1px)] [background-size:24px_24px]'}`,
                                    children: [
                                        event.tableMap && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                                            src: event.tableMap,
                                            alt: `Planta do salão de ${event.title}`,
                                            className: "block w-full",
                                            draggable: false
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                            lineNumber: 107,
                                            columnNumber: 32
                                        }, this),
                                        tables.map((item)=>{
                                            const spot = spotOf(item), state = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tableState"])(item), late = overdue.includes(item);
                                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                "aria-pressed": item.id === selected,
                                                "aria-label": `Mesa ${item.number}, ${seats(item.seats)}, ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tableStateLabels"][state]}${late ? ', sem pagamento no dia do evento' : ''}${item.price ? `, ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["brl"])(item.price)}` : ''}`,
                                                title: `Mesa ${item.number} · ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tableStateLabels"][state]}${item.reservation ? ` · ${item.reservation.name}` : ''}`,
                                                style: {
                                                    left: `${spot.x}%`,
                                                    top: `${spot.y}%`,
                                                    touchAction: mode === 'organizar' ? 'none' : undefined
                                                },
                                                className: `cg-table-pin absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center border-2 font-black leading-none shadow-sm transition-opacity size-11 text-xs focus-visible:z-10 focus-visible:outline focus-visible:outline-4 focus-visible:outline-gaucho-gold ${focus && focus !== state ? 'opacity-25' : ''} ${item.shape === 'REDONDA' ? 'rounded-full' : 'rounded-md'} ${stateStyle[state]} ${item.id === selected ? 'z-10 ring-4 ring-gaucho-gold ring-offset-2' : ''} ${mode === 'organizar' ? 'cursor-grab active:cursor-grabbing' : ''} ${drafts[item.id] ? 'outline outline-2 outline-offset-2 outline-dashed outline-gaucho-ink/50' : ''}`,
                                                onClick: ()=>mode === 'vender' ? choose(item.id) : select(item.id),
                                                onKeyDown: (key)=>keyMove(item, key),
                                                onPointerDown: (down)=>{
                                                    if (mode !== 'organizar' || !down.isPrimary || dragging.current) return;
                                                    dragging.current = item.id;
                                                    dragPointer.current = down.pointerId;
                                                    down.currentTarget.setPointerCapture(down.pointerId);
                                                    select(item.id);
                                                },
                                                onPointerMove: (change)=>{
                                                    if (dragging.current !== item.id || dragPointer.current !== change.pointerId) return;
                                                    const spot = pointer(change);
                                                    if (spot) move(item.id, spot);
                                                },
                                                onLostPointerCapture: ()=>{
                                                    dragging.current = '';
                                                    dragPointer.current = null;
                                                },
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: [
                                                            item.number,
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "block text-[9px] font-bold opacity-80",
                                                                children: [
                                                                    item.seats,
                                                                    "p"
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                                                lineNumber: 116,
                                                                columnNumber: 34
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                                        lineNumber: 116,
                                                        columnNumber: 15
                                                    }, this),
                                                    late && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        "aria-hidden": "true",
                                                        className: "absolute -right-1.5 -top-1.5 grid size-4 place-items-center rounded-full bg-gaucho-red text-[10px] text-white ring-2 ring-white",
                                                        children: "!"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                                        lineNumber: 117,
                                                        columnNumber: 24
                                                    }, this)
                                                ]
                                            }, item.id, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                                lineNumber: 108,
                                                columnNumber: 126
                                            }, this);
                                        })
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                    lineNumber: 105,
                                    columnNumber: 11
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 104,
                                columnNumber: 9
                            }, this),
                            changed > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                role: "status",
                                className: "flex flex-wrap items-center gap-2 rounded-xl bg-amber-50 p-3 text-sm",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "mr-auto font-semibold",
                                        children: [
                                            changed,
                                            " mesa(s) com posição nova, ainda não salva."
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                        lineNumber: 121,
                                        columnNumber: 125
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"],
                                        disabled: action.busy,
                                        onClick: ()=>setDrafts({}),
                                        children: "Descartar"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                        lineNumber: 122,
                                        columnNumber: 11
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"],
                                        disabled: action.busy,
                                        onClick: savePositions,
                                        children: "Salvar posições"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                        lineNumber: 122,
                                        columnNumber: 126
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 121,
                                columnNumber: 25
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "px-4 py-3 sm:px-5",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: muted,
                                        children: "Cada mesa mostra o número e os lugares. Os ingressos de entrada são vendidos à parte."
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                        lineNumber: 123,
                                        columnNumber: 44
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                                        error: action.error,
                                        message: action.message
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                        lineNumber: 123,
                                        columnNumber: 154
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 123,
                                columnNumber: 9
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 83,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("aside", {
                        "aria-label": table && wide ? `Detalhes da mesa ${table.number}` : 'Reservas do evento',
                        className: "grid min-w-0 gap-3 xl:sticky xl:top-4",
                        children: table && wide ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"]} w-fit gap-2`,
                                    onClick: ()=>select(''),
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faArrowLeft"],
                                            "aria-hidden": "true"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                            lineNumber: 126,
                                            columnNumber: 116
                                        }, this),
                                        "Todas as reservas"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                    lineNumber: 126,
                                    columnNumber: 28
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(TableDetails, {
                                    data: data,
                                    event: event,
                                    table: table,
                                    enrollments: enrollments,
                                    onRemoved: ()=>select('')
                                }, table.id, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                    lineNumber: 126,
                                    columnNumber: 199
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                            lineNumber: 126,
                            columnNumber: 26
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(ReservationList, {
                            tables: tables,
                            event: event,
                            available: summary.free ? `${summary.free} mesas livres${summary.available ? ` · ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["brl"])(summary.available)} disponíveis para venda` : ''}` : 'Todas as mesas estão reservadas.',
                            onPick: choose
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                            lineNumber: 127,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 125,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 82,
                columnNumber: 5
            }, this),
            table && !wide && mode === 'vender' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$AdminDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AdminDialog"], {
                title: `Mesa ${table.number}`,
                subtitle: `${seats(table.seats)} · ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tableStateLabels"][(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tableState"])(table)]}`,
                onClose: ()=>select(''),
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(TableDetails, {
                    data: data,
                    event: event,
                    table: table,
                    enrollments: enrollments,
                    onRemoved: ()=>select('')
                }, table.id, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                    lineNumber: 130,
                    columnNumber: 192
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 130,
                columnNumber: 45
            }, this),
            dialog,
            editingAll && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(EditTablesDialog, {
                event: event,
                tables: tables,
                onClose: ()=>setEditingAll(false)
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 132,
                columnNumber: 20
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
        lineNumber: 76,
        columnNumber: 10
    }, this);
}
// Editar todas as mesas do evento: planta, lugares, valor e formato (aplicados a todas) e mesas a acrescentar no fim.
function EditTablesDialog({ event, tables, onClose }) {
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    const last = tables.at(-1);
    const [image, setImage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(event.tableMap ?? '');
    const [seatsPerTable, setSeats] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(last.seats);
    const [value, setValue] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(last.price === undefined ? '' : String(last.price));
    const [shape, setShape] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(last.shape ?? 'QUADRADA');
    const [extra, setExtra] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    const mixed = (pick)=>new Set(tables.map(pick)).size > 1;
    const submit = ()=>void action.run(async ()=>{
            const changes = {
                seats: tables.some((item)=>item.seats !== seatsPerTable) ? seatsPerTable : undefined,
                price: tables.some((item)=>String(item.price ?? '') !== value) ? value : undefined,
                shape: tables.some((item)=>(item.shape ?? 'REDONDA') !== shape) ? shape : undefined
            };
            if (image !== (event.tableMap ?? '')) await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["saveTableMap"])(event.id, image || null);
            if (changes.seats !== undefined || changes.price !== undefined || changes.shape !== undefined) await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["updateEventTables"])(event.id, changes);
            const amount = Math.min(300, Math.max(0, Math.floor(extra) || 0));
            if (amount) await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createEventTables"])(event.id, {
                from: last.number + 1,
                count: amount,
                seats: seatsPerTable,
                price: value,
                shape
            });
            onClose();
        });
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$AdminDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AdminDialog"], {
        title: "Editar mesas",
        subtitle: `${event.title} · ${tables.length} mesa(s)`,
        busy: action.busy,
        onClose: onClose,
        footer: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    type: "button",
                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"],
                    disabled: action.busy,
                    onClick: onClose,
                    children: "Cancelar"
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                    lineNumber: 155,
                    columnNumber: 15
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    type: "button",
                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"],
                    disabled: action.busy,
                    onClick: submit,
                    children: "Salvar alterações"
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                    lineNumber: 155,
                    columnNumber: 117
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
            lineNumber: 155,
            columnNumber: 13
        }, this),
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "grid gap-3 sm:grid-cols-2",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "sm:col-span-2",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$ImageField$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ImageField"], {
                        purpose: "catalogo",
                        label: "Mapa das mesas (planta do salão)",
                        value: image,
                        onChange: setImage,
                        types: mapTypes,
                        removable: true,
                        hint: "PNG, JPG ou JPEG, até 5 MB. As mesas ficam por cima, na mesma posição."
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 157,
                        columnNumber: 38
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                    lineNumber: 157,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                    className: "grid gap-1.5 text-sm font-semibold",
                    children: [
                        "Lugares por mesa",
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                            type: "number",
                            min: 1,
                            max: 100,
                            value: seatsPerTable,
                            onChange: (change)=>setSeats(Number(change.target.value))
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                            lineNumber: 158,
                            columnNumber: 77
                        }, this),
                        mixed((item)=>item.seats) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: `font-normal ${muted}`,
                            children: "Hoje há mesas com lugares diferentes."
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                            lineNumber: 158,
                            columnNumber: 252
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                    lineNumber: 158,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                    className: "grid gap-1.5 text-sm font-semibold",
                    children: [
                        "Valor de cada mesa (R$)",
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                            type: "number",
                            min: 0,
                            step: "0.01",
                            value: value,
                            placeholder: "Ex.: 150,00",
                            onChange: (change)=>setValue(change.target.value)
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                            lineNumber: 159,
                            columnNumber: 84
                        }, this),
                        mixed((item)=>item.price) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: `font-normal ${muted}`,
                            children: "Hoje há mesas com valores diferentes."
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                            lineNumber: 159,
                            columnNumber: 271
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                    lineNumber: 159,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                    className: "grid gap-1.5 text-sm font-semibold",
                    children: [
                        "Formato",
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                            value: shape,
                            onChange: (change)=>setShape(change.target.value),
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                    value: "QUADRADA",
                                    children: "Quadrada"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                    lineNumber: 160,
                                    columnNumber: 180
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                    value: "REDONDA",
                                    children: "Redonda"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                    lineNumber: 160,
                                    columnNumber: 222
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                            lineNumber: 160,
                            columnNumber: 68
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                    lineNumber: 160,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                    className: "grid gap-1.5 text-sm font-semibold",
                    children: [
                        "Acrescentar mesas",
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                            type: "number",
                            min: 0,
                            max: 300,
                            value: extra,
                            onChange: (change)=>setExtra(Number(change.target.value))
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                            lineNumber: 161,
                            columnNumber: 78
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: `font-normal ${muted}`,
                            children: extra > 0 ? `Nº ${last.number + 1} a ${last.number + Math.floor(extra)}` : 'Deixe 0 para não acrescentar.'
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                            lineNumber: 161,
                            columnNumber: 215
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                    lineNumber: 161,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: `${muted} sm:col-span-2`,
                    children: "Lugares, valor e formato valem para todas as mesas. Reservas e vendas já feitas mantêm o valor combinado. Para mudar uma mesa só, toque nela no mapa e use “Editar dados da mesa”."
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                    lineNumber: 162,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "sm:col-span-2",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                        error: action.error
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 163,
                        columnNumber: 38
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                    lineNumber: 163,
                    columnNumber: 7
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
            lineNumber: 156,
            columnNumber: 5
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
        lineNumber: 154,
        columnNumber: 10
    }, this);
}
// Sem mesa escolhida, o painel lateral lista as reservas: primeiro as que aguardam pagamento (vencidas no topo), depois as pagas.
function ReservationList({ tables, event, available, onPick }) {
    const [query, setQuery] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const reserved = tables.filter((item)=>item.reservation).sort((a, b)=>Number((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tableOverdue"])(b, event)) - Number((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tableOverdue"])(a, event)) || Number((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tableState"])(b) === 'RESERVADA') - Number((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tableState"])(a) === 'RESERVADA') || a.number - b.number);
    const shown = reserved.filter((item)=>`${item.number} ${item.reservation.name}`.toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR').trim()));
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Panel"], {
        title: "Reservas",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "border-b border-[var(--line)] pb-4 text-xs text-[var(--muted)]",
                children: available
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 174,
                columnNumber: 5
            }, this),
            reserved.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                className: "grid gap-1.5 text-xs font-semibold",
                children: [
                    "Buscar reserva",
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                        type: "search",
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                        placeholder: "Nome ou número da mesa",
                        value: query,
                        onChange: (change)=>setQuery(change.target.value)
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 175,
                        columnNumber: 97
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 175,
                columnNumber: 29
            }, this),
            shown.length ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                className: "-mx-2 grid max-h-[32rem] gap-1 overflow-y-auto",
                children: shown.map((item)=>{
                    const state = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tableState"])(item), late = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tableOverdue"])(item, event);
                    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            onClick: ()=>onPick(item.id),
                            className: "flex min-h-11 w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-[var(--soft)]",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: `grid size-9 shrink-0 place-items-center rounded-md border-2 text-xs font-black ${stateStyle[state]}`,
                                    children: item.number
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                    lineNumber: 178,
                                    columnNumber: 9
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "min-w-0 flex-1",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                            className: "block truncate text-sm",
                                            children: item.reservation.name
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                            lineNumber: 179,
                                            columnNumber: 42
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: `block text-xs ${late ? 'font-semibold text-gaucho-red' : stateText[state]}`,
                                            children: [
                                                late ? 'Sem pagamento no dia do evento' : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tableStateLabels"][state],
                                                " · ",
                                                people(item.reservation.guests)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                            lineNumber: 179,
                                            columnNumber: 108
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                    lineNumber: 179,
                                    columnNumber: 9
                                }, this),
                                item.reservation.price !== undefined && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "text-sm tabular-nums",
                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["brl"])(item.reservation.price)
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                    lineNumber: 180,
                                    columnNumber: 51
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                            lineNumber: 177,
                            columnNumber: 7
                        }, this)
                    }, item.id, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 176,
                        columnNumber: 178
                    }, this);
                })
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 176,
                columnNumber: 21
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid justify-items-center gap-3 rounded-xl bg-[var(--soft)] px-4 py-9 text-center",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faChair"],
                        className: "text-2xl text-[var(--muted)]",
                        "aria-hidden": "true"
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 182,
                        columnNumber: 108
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-sm font-bold",
                                children: reserved.length ? 'Nenhuma reserva encontrada' : 'Suas reservas aparecem aqui'
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 182,
                                columnNumber: 207
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "mt-1 max-w-60 text-xs leading-relaxed text-[var(--muted)]",
                                children: reserved.length ? 'Tente outro nome ou número de mesa.' : 'Escolha uma mesa livre no mapa para registrar a primeira venda ou reserva.'
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 182,
                                columnNumber: 324
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 182,
                        columnNumber: 202
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 182,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
        lineNumber: 173,
        columnNumber: 10
    }, this);
}
// Nova venda de mesas: evento, planta do salão (PNG ou JPG) e quantas mesas. Os quadradinhos são gerados em grade por
// cima da planta (prévia ao lado), sem mexer na imagem; depois é só arrastar em “Organizar mapa”.
function NewSaleDialog({ data, event, events, onEvent, onClose }) {
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    const [eventId, setEventId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(event.id);
    const target = events.find((item)=>item.id === eventId) ?? event;
    const existing = (data.eventTables ?? []).filter((item)=>item.eventId === target.id).sort((a, b)=>a.number - b.number);
    const [image, setImage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(target.tableMap ?? '');
    const [count, setCount] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(existing.length ? 0 : 10);
    const [from, setFrom] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])((existing.at(-1)?.number ?? 0) + 1);
    const [seatsPerTable, setSeats] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(8);
    const [value, setValue] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [shape, setShape] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('QUADRADA');
    const amount = Math.min(300, Math.max(0, Math.floor(count) || 0));
    const spots = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["gridSpots"])(existing.filter((item)=>item.x !== undefined).length, amount);
    const planChanged = image !== (target.tableMap ?? '');
    const pick = (id)=>{
        const next = events.find((item)=>item.id === id);
        const list = (data.eventTables ?? []).filter((item)=>item.eventId === id);
        setEventId(id);
        setImage(next?.tableMap ?? '');
        setCount(list.length ? 0 : 10);
        setFrom(Math.max(0, ...list.map((item)=>item.number)) + 1);
    };
    const submit = ()=>void action.run(async ()=>{
            if (!amount && !planChanged) throw new Error('Informe quantas mesas criar ou envie a planta do salão.');
            if (planChanged) await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["saveTableMap"])(target.id, image || null);
            if (amount) await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createEventTables"])(target.id, {
                from,
                count: amount,
                seats: seatsPerTable,
                price: value,
                shape
            });
            if (target.id !== event.id) onEvent(target.id);
            onClose();
        });
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$AdminDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AdminDialog"], {
        title: "Adicionar mesas",
        subtitle: "Defina as mesas e confira a distribuição no salão.",
        busy: action.busy,
        onClose: onClose,
        wide: true,
        footer: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    type: "button",
                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"],
                    disabled: action.busy,
                    onClick: onClose,
                    children: "Cancelar"
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                    lineNumber: 211,
                    columnNumber: 15
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    type: "button",
                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"],
                    disabled: action.busy,
                    onClick: submit,
                    children: amount ? `Criar ${amount} mesa(s)` : 'Salvar planta'
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                    lineNumber: 211,
                    columnNumber: 117
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
            lineNumber: 211,
            columnNumber: 13
        }, this),
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "grid content-start gap-4 sm:grid-cols-2",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                            className: "grid gap-1.5 text-sm font-semibold sm:col-span-2",
                            children: [
                                "Evento",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                                    value: target.id,
                                    onChange: (change)=>pick(Number(change.target.value)),
                                    children: events.map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: item.id,
                                            children: [
                                                item.title,
                                                " · ",
                                                (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["localDate"])(item.date)
                                            ]
                                        }, item.id, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                            lineNumber: 214,
                                            columnNumber: 207
                                        }, this))
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                    lineNumber: 214,
                                    columnNumber: 83
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                            lineNumber: 214,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "border-t border-[var(--line)] pt-4 sm:col-span-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                    className: "text-sm font-bold",
                                    children: "Dados das novas mesas"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                    lineNumber: 215,
                                    columnNumber: 75
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "mt-1 text-xs text-[var(--muted)]",
                                    children: "A quantidade, o valor e os lugares abaixo valem para as mesas que serão adicionadas."
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                    lineNumber: 215,
                                    columnNumber: 135
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                            lineNumber: 215,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                            className: "grid gap-1.5 text-sm font-semibold",
                            children: [
                                "Quantidade de mesas",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                                    type: "number",
                                    min: 0,
                                    max: 300,
                                    value: count,
                                    onChange: (change)=>setCount(Number(change.target.value))
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                    lineNumber: 216,
                                    columnNumber: 82
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                            lineNumber: 216,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                            className: "grid gap-1.5 text-sm font-semibold",
                            children: [
                                "Começar no número",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                                    type: "number",
                                    min: 1,
                                    value: from,
                                    onChange: (change)=>setFrom(Number(change.target.value))
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                    lineNumber: 217,
                                    columnNumber: 80
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                            lineNumber: 217,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                            className: "grid gap-1.5 text-sm font-semibold",
                            children: [
                                "Lugares por mesa",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                                    type: "number",
                                    min: 1,
                                    max: 100,
                                    value: seatsPerTable,
                                    onChange: (change)=>setSeats(Number(change.target.value))
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                    lineNumber: 218,
                                    columnNumber: 79
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                            lineNumber: 218,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                            className: "grid gap-1.5 text-sm font-semibold",
                            children: [
                                "Valor de cada mesa (R$)",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                                    type: "number",
                                    min: 0,
                                    step: "0.01",
                                    value: value,
                                    placeholder: "Ex.: 150,00",
                                    onChange: (change)=>setValue(change.target.value)
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                    lineNumber: 219,
                                    columnNumber: 86
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                            lineNumber: 219,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                            className: "grid gap-1.5 text-sm font-semibold",
                            children: [
                                "Formato",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                                    value: shape,
                                    onChange: (change)=>setShape(change.target.value),
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "QUADRADA",
                                            children: "Quadrada"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                            lineNumber: 220,
                                            columnNumber: 182
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "REDONDA",
                                            children: "Redonda"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                            lineNumber: 220,
                                            columnNumber: 224
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                    lineNumber: 220,
                                    columnNumber: 70
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                            lineNumber: 220,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "border-t border-[var(--line)] pt-4 sm:col-span-2",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$ImageField$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ImageField"], {
                                purpose: "catalogo",
                                label: "Planta do salão (opcional)",
                                value: image,
                                onChange: setImage,
                                types: mapTypes,
                                removable: true,
                                hint: "PNG ou JPG, até 5 MB. As mesas ficam sobre a imagem."
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 221,
                                columnNumber: 75
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                            lineNumber: 221,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: `${muted} sm:col-span-2`,
                            children: existing.length ? `O evento já tem ${existing.length} mesa(s); as novas entram em seguida. Deixe 0 para só trocar a planta.` : 'As mesas nascem livres (verde). Depois, ajuste a posição em “Organizar mapa”.'
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                            lineNumber: 222,
                            columnNumber: 9
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                    lineNumber: 213,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("figure", {
                    className: "grid content-start gap-3 rounded-xl border border-[var(--line)] bg-[var(--soft)] p-3 lg:sticky lg:top-0",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex flex-wrap items-center justify-between gap-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                    className: "text-sm font-bold",
                                    children: "Prévia do salão"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                    lineNumber: 225,
                                    columnNumber: 76
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: muted,
                                    children: [
                                        existing.length + amount,
                                        " mesas no total"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                    lineNumber: 225,
                                    columnNumber: 130
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                            lineNumber: 225,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: `relative overflow-hidden rounded-xl border border-[var(--line)] ${image ? '' : 'aspect-[16/10] bg-[var(--soft)] bg-[radial-gradient(circle,rgba(0,0,0,.08)_1px,transparent_1px)] [background-size:16px_16px]'}`,
                            children: [
                                image && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                                    src: image,
                                    alt: "",
                                    className: "block w-full",
                                    draggable: false
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                    lineNumber: 228,
                                    columnNumber: 21
                                }, this),
                                existing.map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        "aria-hidden": "true",
                                        style: {
                                            left: `${item.x ?? 50}%`,
                                            top: `${item.y ?? 50}%`
                                        },
                                        className: `absolute grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center border text-[9px] font-black opacity-70 ${item.shape === 'REDONDA' ? 'rounded-full' : 'rounded'} ${stateStyle[(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tableState"])(item)]}`,
                                        children: item.number
                                    }, item.id, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                        lineNumber: 229,
                                        columnNumber: 33
                                    }, this)),
                                spots.map((spot, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        "aria-hidden": "true",
                                        style: {
                                            left: `${spot.x}%`,
                                            top: `${spot.y}%`
                                        },
                                        className: `absolute grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center border-2 border-dashed border-white text-[9px] font-black shadow ${shape === 'REDONDA' ? 'rounded-full' : 'rounded'} ${stateStyle.LIVRE}`,
                                        children: from + index
                                    }, index, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                        lineNumber: 230,
                                        columnNumber: 39
                                    }, this)),
                                !image && !amount && !existing.length && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "absolute inset-0 grid place-items-center p-4 text-center text-xs text-[var(--muted)]",
                                    children: "Envie a planta e informe a quantidade para ver as mesas."
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                    lineNumber: 231,
                                    columnNumber: 53
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                            lineNumber: 226,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("figcaption", {
                            className: muted,
                            children: [
                                "Prévia: ",
                                amount ? `${amount} mesa(s) nova(s), nº ${from} a ${from + amount - 1}` : 'nenhuma mesa nova',
                                existing.length ? ` · ${existing.length} já cadastrada(s)` : '',
                                "."
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                            lineNumber: 233,
                            columnNumber: 9
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                    lineNumber: 224,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "lg:col-span-2",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                        error: action.error
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 235,
                        columnNumber: 38
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                    lineNumber: 235,
                    columnNumber: 7
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
            lineNumber: 212,
            columnNumber: 5
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
        lineNumber: 210,
        columnNumber: 10
    }, this);
}
function TableForm({ eventId, table, onSaved }) {
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    const base = table;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
        className: "grid gap-3 sm:grid-cols-2",
        onSubmit: (e)=>{
            e.preventDefault();
            const values = new FormData(e.currentTarget);
            void action.run(async ()=>{
                const id = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["saveEventTable"])(eventId, {
                    id: table?.id,
                    number: Number(values.get('number')),
                    seats: Number(values.get('seats')),
                    price: String(values.get('price') ?? ''),
                    shape: values.get('shape')
                });
                onSaved?.(id);
            }, 'Mesa salva.');
        },
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Field"], {
                label: "Número da mesa",
                name: "number",
                type: "number",
                min: 1,
                defaultValue: base?.number,
                required: true
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 251,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Field"], {
                label: "Lugares",
                name: "seats",
                type: "number",
                min: table?.reservation?.guests ?? 1,
                defaultValue: base?.seats,
                required: true
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 252,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Field"], {
                label: "Valor da mesa (R$)",
                name: "price",
                type: "number",
                min: 0,
                step: "0.01",
                defaultValue: base?.price,
                placeholder: "Ex.: 150,00"
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 253,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                className: "grid gap-1.5 text-sm font-semibold",
                children: [
                    "Formato",
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                        name: "shape",
                        defaultValue: base?.shape ?? 'QUADRADA',
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                value: "REDONDA",
                                children: "Redonda"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 254,
                                columnNumber: 151
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                value: "QUADRADA",
                                children: "Quadrada"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 254,
                                columnNumber: 191
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 254,
                        columnNumber: 66
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 254,
                columnNumber: 5
            }, this),
            table?.reservation && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: `${muted} sm:col-span-2`,
                children: [
                    "Mudar o valor não altera a ",
                    table.reservation.status === 'PAGA' ? 'venda' : 'reserva',
                    " já feita (",
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["brl"])(table.reservation.price ?? 0),
                    ")."
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 255,
                columnNumber: 28
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "sm:col-span-2",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"],
                    disabled: action.busy,
                    children: table ? 'Salvar mesa' : 'Cadastrar mesa'
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                    lineNumber: 256,
                    columnNumber: 36
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 256,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "sm:col-span-2",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                    error: action.error,
                    message: action.message
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                    lineNumber: 257,
                    columnNumber: 36
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 257,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
        lineNumber: 243,
        columnNumber: 10
    }, this);
}
function TableDetails({ data, event, table, enrollments, onRemoved }) {
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    const [canceling, setCanceling] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [method, setMethod] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const reservation = table.reservation;
    const state = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tableState"])(table);
    const finance = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["canSellTables"])(data);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Panel"], {
        title: `Mesa ${table.number}`,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-wrap items-center justify-between gap-3",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-sm",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                className: stateText[state],
                                children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tableStateLabels"][state]
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 270,
                                columnNumber: 30
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-[var(--muted)]",
                                children: [
                                    " · ",
                                    seats(table.seats),
                                    " · ",
                                    table.price !== undefined ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["brl"])(table.price) : 'sem valor'
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 270,
                                columnNumber: 91
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 270,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"]} gap-2`,
                        disabled: action.busy,
                        onClick: ()=>void action.run(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$printEventDocument$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["printEventDocument"])(`Mesa ${table.number}`, [
                                    event.title,
                                    `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["localDate"])(event.date)} · ${event.place}, ${event.city}`,
                                    seats(table.seats),
                                    ...reservation ? [
                                        reservation.name,
                                        people(reservation.guests)
                                    ] : []
                                ])),
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faPrint"],
                                "aria-hidden": "true"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 274,
                                columnNumber: 11
                            }, this),
                            "Imprimir identificação"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 271,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 269,
                columnNumber: 5
            }, this),
            reservation ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid gap-3 border-t border-[var(--line)] pt-4 text-sm",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "break-words font-bold",
                                children: reservation.name
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 277,
                                columnNumber: 12
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: muted,
                                children: [
                                    people(reservation.guests),
                                    reservation.enrollmentId && ' · Matrícula vinculada',
                                    reservation.phone ? ` · ${reservation.phone}` : '',
                                    reservation.at ? ` · ${reservation.status === 'PAGA' ? 'vendida' : 'reservada'} em ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["localDate"])(reservation.at)}${reservation.by ? ` por ${reservation.by}` : ''}` : ''
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 278,
                                columnNumber: 9
                            }, this),
                            reservation.price !== undefined && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: muted,
                                children: [
                                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["brl"])(reservation.price),
                                    reservation.payment ? ` · pago (${reservation.payment.detail ?? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$finance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["methodLabels"][reservation.payment.method]}) em ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["localDate"])(reservation.payment.at)} · lançado no Financeiro` : ' · a pagar'
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 279,
                                columnNumber: 45
                            }, this),
                            reservation.note && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: muted,
                                children: reservation.note
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 280,
                                columnNumber: 30
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 277,
                        columnNumber: 7
                    }, this),
                    state === 'RESERVADA' && reservation.gateway?.invoiceUrl && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$PaymentChoice$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ChargeLinkResult"], {
                        url: reservation.gateway.invoiceUrl,
                        phone: reservation.phone,
                        title: "Pagamento da mesa",
                        text: `Olá, ${reservation.name.split(' ')[0]}! Segue o link para pagar a mesa ${table.number} do ${event.title} (${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["brl"])(reservation.price ?? table.price ?? 0)}). Dá para pagar por Pix ou cartão.`,
                        target: reservation.enrollmentId ? {
                            enrollmentId: reservation.enrollmentId
                        } : {}
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 281,
                        columnNumber: 68
                    }, this),
                    state === 'RESERVADA' && (finance ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "grid gap-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$PaymentChoice$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PaymentChoice"], {
                                name: `pagamento-mesa-${table.id}`,
                                value: method,
                                onChange: setMethod,
                                legend: reservation.gateway ? 'Recebeu de outra forma? Registre o pagamento' : 'Forma de pagamento'
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 283,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"]} w-fit`,
                                disabled: action.busy || !method,
                                onClick: ()=>void (method === 'LINK' ? action.run(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$PaymentChoice$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["requestChargeLink"])({
                                            kind: 'mesa',
                                            eventId: event.id,
                                            tableId: table.id,
                                            reservationId: reservation.id
                                        }), 'Link de pagamento gerado. A venda é confirmada quando o Asaas avisar o pagamento.') : method && action.run(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["payEventTable"])(event.id, table.id, reservation.id, method), 'Pagamento registrado. A mesa está vendida.')),
                                children: method === 'LINK' ? reservation.gateway ? 'Atualizar link' : 'Gerar link' : 'Registrar pagamento'
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 284,
                                columnNumber: 9
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 282,
                        columnNumber: 44
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: muted,
                        children: "O pagamento é registrado por quem tem a permissão Financeiro."
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 287,
                        columnNumber: 16
                    }, this)),
                    canceling ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(CancelSale, {
                        data: data,
                        event: event,
                        table: table,
                        onClose: ()=>setCanceling(false)
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 288,
                        columnNumber: 20
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex flex-wrap gap-2",
                        children: [
                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tableOverdue"])(table, event) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"],
                                disabled: action.busy,
                                onClick: ()=>void action.run(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cancelEventTableReservation"])(event.id, table.id, reservation.id, {
                                            reason: 'Não pago até o dia do evento'
                                        }), 'Reserva retirada. A mesa está livre para vender.'),
                                children: "Retirar reserva e vender"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 290,
                                columnNumber: 42
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"]} w-fit`,
                                onClick: ()=>setCanceling(true),
                                children: state === 'VENDIDA' ? 'Cancelar venda' : 'Cancelar reserva'
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 291,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 289,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 276,
                columnNumber: 20
            }, this) : event.status === 'ENCERRADO' ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "border-t border-[var(--line)] pt-4 text-sm text-[var(--muted)]",
                children: "As reservas deste evento estão encerradas."
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 293,
                columnNumber: 9
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(SaleForm, {
                data: data,
                eventId: event.id,
                table: table,
                enrollments: enrollments
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 294,
                columnNumber: 9
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                error: action.error,
                message: action.message
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 295,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("details", {
                className: "border-t border-[var(--line)] pt-3",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("summary", {
                        className: "cursor-pointer font-semibold",
                        children: "Editar dados da mesa"
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 297,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "mt-3 grid gap-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(TableForm, {
                                eventId: event.id,
                                table: table
                            }, `${table.number}-${table.seats}-${table.price}-${table.shape}`, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 298,
                                columnNumber: 40
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"]} w-fit gap-2 text-gaucho-red`,
                                disabled: action.busy || Boolean(reservation),
                                title: reservation ? 'Cancele a reserva ou venda antes de excluir' : undefined,
                                onClick: ()=>void action.run(async ()=>{
                                        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["removeEventTable"])(event.id, table.id);
                                        onRemoved();
                                    }),
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faTrashCan"],
                                        "aria-hidden": "true"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                        lineNumber: 300,
                                        columnNumber: 117
                                    }, this),
                                    "Excluir mesa"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 299,
                                columnNumber: 9
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 298,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 296,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
        lineNumber: 268,
        columnNumber: 10
    }, this);
}
function CancelSale({ data, event, table, onClose }) {
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    const reservation = table.reservation;
    const paid = reservation.status === 'PAGA' && (reservation.price ?? 0) > 0;
    const [reason, setReason] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [refund, setRefund] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [method, setMethod] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(reservation.payment?.method ?? 'PIX');
    const finance = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["canSellTables"])(data);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "grid gap-2 rounded-xl border border-[var(--line)] p-3",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                className: "grid gap-1 font-semibold",
                children: [
                    "Motivo",
                    paid ? '' : ' (opcional)',
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                        value: reason,
                        maxLength: 300,
                        onChange: (change)=>setReason(change.target.value),
                        placeholder: "Ex.: desistiu da mesa"
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 314,
                        columnNumber: 82
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 314,
                columnNumber: 5
            }, this),
            paid && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                className: "flex items-start gap-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                        type: "checkbox",
                        className: "mt-0.5 size-5 accent-[#005b25]",
                        disabled: !finance,
                        checked: refund,
                        onChange: (change)=>setRefund(change.target.checked)
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 315,
                        columnNumber: 56
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: [
                            "Devolvi o valor (",
                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["brl"])(reservation.price),
                            "): lançar a saída no Financeiro",
                            !finance && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: `block ${muted}`,
                                children: "Exige a permissão Financeiro."
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 316,
                                columnNumber: 99
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 316,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 315,
                columnNumber: 14
            }, this),
            paid && refund && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                className: "grid gap-1 font-semibold",
                children: [
                    "Devolvido por",
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                        value: method,
                        onChange: (change)=>setMethod(change.target.value),
                        children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$types$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ledgerMethods"].map((key)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                value: key,
                                children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$finance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["methodLabels"][key]
                            }, key, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 317,
                                columnNumber: 221
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 317,
                        columnNumber: 81
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 317,
                columnNumber: 24
            }, this),
            paid && !refund && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: muted,
                children: "Sem devolução, o valor continua no caixa e o cancelamento fica registrado."
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 318,
                columnNumber: 25
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-wrap gap-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"],
                        disabled: action.busy || paid && reason.trim().length < 3,
                        onClick: ()=>void action.run(async ()=>{
                                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cancelEventTableReservation"])(event.id, table.id, reservation.id, {
                                    reason,
                                    refund,
                                    method
                                });
                                onClose();
                            }),
                        children: "Confirmar cancelamento"
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 320,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"],
                        disabled: action.busy,
                        onClick: onClose,
                        children: "Voltar"
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 321,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 319,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                error: action.error
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 323,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
        lineNumber: 313,
        columnNumber: 10
    }, this);
}
function SaleForm({ data, eventId, table, enrollments }) {
    const [enrollmentId, setEnrollmentId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [payment, setPayment] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    const finance = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["canSellTables"])(data);
    const asaas = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$PaymentLinkButton$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAsaasConfigured"])();
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
        className: "grid gap-3 border-t border-[var(--line)] pt-4",
        onSubmit: (e)=>{
            e.preventDefault();
            const values = new FormData(e.currentTarget);
            // Link: reserva a pagar e gera a cobrança no Asaas (o link aparece no detalhe da mesa).
            void action.run(async ()=>{
                const id = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$eventTables$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["reserveEventTable"])(eventId, table.id, {
                    enrollmentId: enrollmentId || undefined,
                    name: String(values.get('name') ?? ''),
                    guests: Number(values.get('guests')),
                    phone: String(values.get('phone') ?? ''),
                    cpf: String(values.get('cpf') ?? ''),
                    note: String(values.get('note') ?? ''),
                    payment: payment && payment !== 'LINK' ? payment : undefined
                });
                if (payment === 'LINK' && typeof id === 'string') await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$PaymentChoice$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["requestChargeLink"])({
                    kind: 'mesa',
                    eventId,
                    tableId: table.id,
                    reservationId: id
                });
                return id;
            }, payment === 'LINK' ? 'Mesa reservada e link de pagamento gerado.' : payment ? 'Mesa vendida e lançada no Financeiro.' : 'Mesa reservada. Registre o pagamento quando receber.');
        },
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                className: "font-display text-lg font-bold",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faChair"],
                        className: "mr-2 text-[var(--accent)]",
                        "aria-hidden": "true"
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 345,
                        columnNumber: 52
                    }, this),
                    "Vender ou reservar",
                    table.price !== undefined ? ` · ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["brl"])(table.price)}` : ''
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 345,
                columnNumber: 5
            }, this),
            enrollments.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                className: "grid min-w-0 gap-1.5 text-sm font-semibold",
                children: [
                    "Aluno do curso (opcional)",
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                        value: enrollmentId,
                        onChange: (e)=>setEnrollmentId(e.target.value),
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                value: "",
                                children: "Cliente avulso"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 348,
                                columnNumber: 9
                            }, this),
                            enrollments.map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                    value: item.id,
                                    children: item.participant.name
                                }, item.id, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                    lineNumber: 349,
                                    columnNumber: 34
                                }, this))
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 347,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 346,
                columnNumber: 32
            }, this),
            !enrollmentId && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Field"], {
                label: "Responsável pela mesa",
                name: "name",
                maxLength: 120,
                required: true
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 352,
                columnNumber: 23
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid gap-3 sm:grid-cols-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Field"], {
                        label: "WhatsApp (opcional)",
                        name: "phone",
                        inputMode: "tel",
                        maxLength: 20
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 354,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Field"], {
                        label: payment === 'LINK' ? 'CPF (para o link)' : 'CPF (opcional)',
                        name: "cpf",
                        inputMode: "numeric",
                        maxLength: 14,
                        required: payment === 'LINK'
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 355,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Field"], {
                        label: "Quantidade de pessoas",
                        name: "guests",
                        type: "number",
                        min: 1,
                        max: table.seats,
                        defaultValue: table.seats,
                        required: true
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 356,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        className: "grid gap-1.5 text-sm font-semibold",
                        children: [
                            "Pagamento",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                                value: payment,
                                onChange: (e)=>setPayment(e.target.value),
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "",
                                        children: "A pagar (só reservar)"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                        lineNumber: 358,
                                        columnNumber: 9
                                    }, this),
                                    finance && asaas && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "LINK",
                                        children: "A pagar · gerar link de pagamento"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                        lineNumber: 358,
                                        columnNumber: 77
                                    }, this),
                                    finance && __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$types$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["externalPayments"].map((key)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: key,
                                            children: [
                                                "Pago agora · ",
                                                __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$types$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["staffPaymentLabels"][key]
                                            ]
                                        }, key, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                            lineNumber: 358,
                                            columnNumber: 181
                                        }, this))
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 357,
                                columnNumber: 70
                            }, this),
                            !finance && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-xs font-normal text-[var(--muted)]",
                                children: "Venda paga exige a permissão Financeiro."
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                                lineNumber: 359,
                                columnNumber: 22
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                        lineNumber: 357,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 353,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Field"], {
                label: "Observação (opcional)",
                name: "note",
                maxLength: 300
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 361,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: muted,
                children: "A mesa reserva só o lugar: os ingressos de entrada são vendidos à parte."
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 362,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"]} w-fit`,
                disabled: action.busy,
                children: payment === 'LINK' ? 'Reservar e gerar link' : payment ? 'Confirmar venda' : 'Confirmar reserva'
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 363,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                error: action.error,
                message: action.message
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
                lineNumber: 364,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/EventTablesPanel.tsx",
        lineNumber: 333,
        columnNumber: 10
    }, this);
}
})];

//# sourceMappingURL=src_app_%28admin%29_admin__components_EventTablesPanel_tsx_0-ekmtts5b_l_._.js.map