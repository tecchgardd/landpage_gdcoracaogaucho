module.exports=["[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "TermDashboard",
    ()=>TermDashboard,
    "TermStudentDialog",
    ()=>TermStudentDialog
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$ui$2f$DatePicker$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/ui/DatePicker.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/react-fontawesome/index.es.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/free-solid-svg-icons/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$brands$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/free-brands-svg-icons/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/local/LocalUi.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$documents$2f$documentFiles$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/documents/documentFiles.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$account$2f$termAcceptanceClient$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/account/termAcceptanceClient.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$documents$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/documents.ts [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/mode.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$reports$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/reports.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/termAcceptance.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$courseRules$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/courseRules.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termNotices$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/termNotices.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$workflow$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/workflow.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$AdminDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/AdminDialog.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$messages$2f$SendMessageLink$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/messages/SendMessageLink.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/CourseKit.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/DataTable.tsx [app-ssr] (ecmascript)");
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
;
;
;
// Controle dos termos de compromisso: indicadores, filtros, envio em lote do link de aceite (com resumo antes do
// disparo) e a ficha de cada aluno com todas as ações. Ninguém da equipe aceita pelo aluno: a equipe envia, coleta
// presencialmente (o próprio aluno confirma e valida o código) ou anexa o termo físico, que precisa ser validado.
const stateTone = {
    PENDENTE: 'warn',
    ASSINADO: 'ok',
    ACEITO: 'ok',
    FISICO_PENDENTE: 'warn',
    FISICO_VALIDADO: 'ok',
    RECUSADO: 'bad'
};
const quotaTone = {
    ENTREGUE: 'ok',
    LIBERADA: 'ok',
    BLOQUEADA: 'bad',
    NAO_RECEBIDOS: 'bad',
    SEM_RECIBO: 'warn',
    AGUARDANDO_AULA: 'off',
    SEM_COTA: 'off'
};
const dateTime = (value)=>value ? new Date(value).toLocaleString('pt-BR', {
        dateStyle: 'short',
        timeStyle: 'short',
        timeZone: 'America/Sao_Paulo'
    }) : '—';
const download = (text, name)=>{
    const url = URL.createObjectURL(new Blob([
        text
    ], {
        type: 'text/csv;charset=utf-8'
    }));
    const link = Object.assign(document.createElement('a'), {
        href: url,
        download: name
    });
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url), 1000);
};
const sortColumns = [
    [
        'aluno',
        'Aluno'
    ],
    [
        'turma',
        'Turma'
    ],
    [
        'termo',
        'Termo'
    ],
    [
        'solicitacao',
        'Última solicitação'
    ],
    [
        'ingressos',
        'Ingressos'
    ]
];
function TermDashboard({ data, onCollect }) {
    const [filters, setFilters] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({});
    const [selected, setSelected] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [batch, setBatch] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])();
    const [managing, setManaging] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])();
    const { sort, sortBy, choose } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useSort"])('aluno');
    const filtered = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["termRows"])(data, filters), [
        data,
        filters
    ]);
    const rows = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sortRows"])(filtered, sort, (row, key)=>({
            aluno: row.enrollment.participant.name,
            turma: row.group,
            termo: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termNotices$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["termStateLabels"][row.state],
            solicitacao: row.request ? Date.parse(row.request.createdAt) : null,
            ingressos: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$courseRules$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["deliveryLabels"][row.quota]
        })[key], (a, b)=>a.enrollment.participant.name.localeCompare(b.enrollment.participant.name, 'pt-BR'));
    const view = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["termIndicators"])(filtered);
    const groups = [
        ...new Map(data.groups.map((group)=>[
                group.id,
                group
            ])).values()
    ].sort((a, b)=>a.title.localeCompare(b.title, 'pt-BR'));
    const cities = [
        ...new Set(data.groups.map((group)=>group.city).filter(Boolean))
    ].sort();
    const teachers = [
        ...new Set(data.groups.map((group)=>group.details?.teacher ?? '').filter(Boolean))
    ].sort();
    const set = (patch)=>{
        setFilters((value)=>({
                ...value,
                ...patch
            }));
        setSelected([]);
    };
    const pickable = rows.filter((row)=>!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termNotices$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formalized"])(row.state));
    const all = pickable.length > 0 && pickable.every((row)=>selected.includes(row.enrollment.id));
    const toggle = (id)=>setSelected((value)=>value.includes(id) ? value.filter((item)=>item !== id) : [
                ...value,
                id
            ]);
    const resendable = rows.filter((row)=>row.state === 'PENDENTE' && row.request).map((row)=>row.enrollment.id);
    const exportCsv = ()=>{
        const chosen = selected.length ? rows.filter((row)=>selected.includes(row.enrollment.id)) : rows;
        download((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$reports$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["reportCsv"])({
            kind: 'termos',
            title: 'Termos',
            filters: '',
            columns: [
                'Aluno',
                'CPF',
                'Turma',
                'Unidade',
                'Inscrição',
                'Status do termo',
                'Modalidade',
                'Última solicitação',
                'Formalizado em',
                'Protocolo',
                'Ingressos'
            ],
            rows: chosen.map((row)=>[
                    row.enrollment.participant.name,
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["maskCpf"])(row.enrollment.participant.cpf ?? ''),
                    row.group,
                    row.city,
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["localDate"])(row.enrollment.joinedAt),
                    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termNotices$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["termStateLabels"][row.state],
                    row.method ? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termNotices$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["methodLabels"][row.method] : '',
                    row.request ? `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["channelLabels"][row.request.channel]} · ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["requestStatusLabels"][row.requestState]} · ${dateTime(row.request.createdAt)}` : '',
                    row.formalizedAt ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["localDate"])(row.formalizedAt) : '',
                    row.protocol ?? '',
                    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$courseRules$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["deliveryLabels"][row.quota]
                ])
        }), `termos-${new Date().toISOString().slice(0, 10)}.csv`);
    };
    const managed = data.enrollments.find((item)=>item.id === managing);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["card"]} grid gap-4 p-4 sm:p-6`,
        "aria-labelledby": "controle-termos",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-wrap items-center justify-between gap-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                        id: "controle-termos",
                        className: "font-display text-lg font-black",
                        children: "Controle dos termos"
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                        lineNumber: 60,
                        columnNumber: 72
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                        onClick: exportCsv,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faFileCsv"],
                                "aria-hidden": "true"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                lineNumber: 60,
                                columnNumber: 225
                            }, this),
                            "Exportar ",
                            selected.length ? `${selected.length} selecionado(s)` : 'relatório'
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                        lineNumber: 60,
                        columnNumber: 165
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                lineNumber: 60,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dl", {
                "aria-label": "Indicadores dos termos",
                className: "grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                        label: "Total de termos",
                        value: view.total
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                        lineNumber: 62,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                        label: "Pendentes",
                        value: view.pending,
                        tone: view.pending ? 'warn' : undefined
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                        lineNumber: 62,
                        columnNumber: 58
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                        label: "Solicitações enviadas",
                        value: view.sent
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                        lineNumber: 62,
                        columnNumber: 146
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                        label: "Visualizados",
                        value: view.viewed
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                        lineNumber: 62,
                        columnNumber: 202
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                        label: "Assinados manualmente",
                        value: view.signed,
                        tone: "ok"
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                        lineNumber: 63,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                        label: "Aceitos eletronicamente",
                        value: view.accepted,
                        tone: "ok"
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                        lineNumber: 63,
                        columnNumber: 75
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                        label: "Físicos aguardando validação",
                        value: view.physicalPending,
                        tone: view.physicalPending ? 'warn' : undefined
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                        lineNumber: 63,
                        columnNumber: 147
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                        label: "Físicos validados",
                        value: view.physicalValidated,
                        tone: "ok"
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                        lineNumber: 64,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                        label: "Recusados",
                        value: view.refused,
                        tone: view.refused ? 'bad' : undefined
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                        lineNumber: 64,
                        columnNumber: 82
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                lineNumber: 61,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid gap-3",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FilterBar"], {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Search"], {
                                value: filters.query ?? '',
                                onChange: (value)=>set({
                                        query: value
                                    }),
                                label: "Buscar aluno",
                                placeholder: "Nome ou CPF do aluno"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                lineNumber: 68,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FilterSelect"], {
                                label: "Turma",
                                value: filters.groupId ?? '',
                                onChange: (value)=>set({
                                        groupId: Number(value) || undefined
                                    }),
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "",
                                        children: "Todas as turmas"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                        lineNumber: 69,
                                        columnNumber: 132
                                    }, this),
                                    groups.map((group)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: group.id,
                                            children: [
                                                group.title,
                                                " · ",
                                                group.city
                                            ]
                                        }, group.id, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 69,
                                            columnNumber: 194
                                        }, this))
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                lineNumber: 69,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FilterSelect"], {
                                label: "Unidade",
                                value: filters.city ?? '',
                                onChange: (value)=>set({
                                        city: value || undefined
                                    }),
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "",
                                        children: "Todas as unidades"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                        lineNumber: 70,
                                        columnNumber: 120
                                    }, this),
                                    cities.map((city)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: city,
                                            children: city
                                        }, city, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 70,
                                            columnNumber: 183
                                        }, this))
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                lineNumber: 70,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FilterSelect"], {
                                label: "Professor",
                                value: filters.teacher ?? '',
                                onChange: (value)=>set({
                                        teacher: value || undefined
                                    }),
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "",
                                        children: "Todos os professores"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                        lineNumber: 71,
                                        columnNumber: 128
                                    }, this),
                                    teachers.map((name)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: name,
                                            children: name
                                        }, name, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 71,
                                            columnNumber: 196
                                        }, this))
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                lineNumber: 71,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FilterSelect"], {
                                label: "Status do termo",
                                value: filters.state ?? '',
                                onChange: (value)=>set({
                                        state: value || undefined
                                    }),
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "",
                                        children: "Todos os status"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                        lineNumber: 72,
                                        columnNumber: 145
                                    }, this),
                                    Object.entries(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termNotices$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["termStateLabels"]).map(([key, text])=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: key,
                                            children: text
                                        }, key, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 72,
                                            columnNumber: 240
                                        }, this))
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                lineNumber: 72,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FilterSelect"], {
                                label: "Modalidade",
                                value: filters.method ?? '',
                                onChange: (value)=>set({
                                        method: value || undefined
                                    }),
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "",
                                        children: "Todas as modalidades"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                        lineNumber: 73,
                                        columnNumber: 127
                                    }, this),
                                    Object.entries(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termNotices$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["methodLabels"]).map(([key, text])=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: key,
                                            children: text
                                        }, key, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 73,
                                            columnNumber: 224
                                        }, this))
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                lineNumber: 73,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FilterSelect"], {
                                label: "Situação dos ingressos",
                                value: filters.quota ?? '',
                                onChange: (value)=>set({
                                        quota: value || undefined
                                    }),
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "",
                                        children: "Todos os ingressos"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                        lineNumber: 74,
                                        columnNumber: 157
                                    }, this),
                                    Object.entries(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$courseRules$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["deliveryLabels"]).map(([key, text])=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: key,
                                            children: text
                                        }, key, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 74,
                                            columnNumber: 251
                                        }, this))
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                lineNumber: 74,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SortSelect"], {
                                columns: sortColumns,
                                sort: sort,
                                onChange: choose
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                lineNumber: 75,
                                columnNumber: 9
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                        lineNumber: 67,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("details", {
                        className: "text-sm",
                        open: Boolean(filters.from || filters.to),
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("summary", {
                                className: "cursor-pointer font-bold",
                                children: "Período da inscrição"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                lineNumber: 77,
                                columnNumber: 79
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "mt-3 grid max-w-xl gap-3 sm:grid-cols-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$ui$2f$DatePicker$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DateField"], {
                                        label: "Inscritos de",
                                        value: filters.from ?? '',
                                        max: filters.to,
                                        onChange: (from)=>set({
                                                from: from || undefined
                                            })
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                        lineNumber: 79,
                                        columnNumber: 11
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$ui$2f$DatePicker$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DateField"], {
                                        label: "até",
                                        value: filters.to ?? '',
                                        min: filters.from,
                                        onChange: (to)=>set({
                                                to: to || undefined
                                            })
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                        lineNumber: 80,
                                        columnNumber: 11
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                lineNumber: 78,
                                columnNumber: 9
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                        lineNumber: 77,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                lineNumber: 66,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-wrap items-center gap-2 rounded-xl bg-[var(--surface-2,#f6f1e7)] p-2",
                role: "group",
                "aria-label": "Ações em lote",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "px-1 text-sm font-bold",
                        children: [
                            selected.length,
                            " selecionado(s)"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                        lineNumber: 84,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                        disabled: !selected.length,
                        onClick: ()=>setBatch('WHATSAPP'),
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$brands$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faWhatsapp"],
                                "aria-hidden": "true"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                lineNumber: 85,
                                columnNumber: 112
                            }, this),
                            "WhatsApp"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                        lineNumber: 85,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                        disabled: !selected.length,
                        onClick: ()=>setBatch('EMAIL'),
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faEnvelope"],
                                "aria-hidden": "true"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                lineNumber: 86,
                                columnNumber: 109
                            }, this),
                            "E-mail"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                        lineNumber: 86,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                        disabled: !resendable.length,
                        onClick: ()=>{
                            setSelected(resendable);
                            setBatch('WHATSAPP');
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faClockRotateLeft"],
                                "aria-hidden": "true"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                lineNumber: 87,
                                columnNumber: 144
                            }, this),
                            "Reenviar pendentes (",
                            resendable.length,
                            ")"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                        lineNumber: 87,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                        onClick: ()=>set({
                                state: 'PENDENTE'
                            }),
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faListCheck"],
                                "aria-hidden": "true"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                lineNumber: 88,
                                columnNumber: 90
                            }, this),
                            "Pendências",
                            filters.groupId ? ' da turma' : ''
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                        lineNumber: 88,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$messages$2f$SendMessageLink$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SendMessageLink"], {
                        data: data,
                        category: "TERMOS",
                        reason: "Termo pendente",
                        ids: (selected.length ? selected : rows.map((row)=>row.enrollment.id)).map((id)=>`i:${id}`)
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                        lineNumber: 89,
                        columnNumber: 7
                    }, this),
                    selected.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                        onClick: ()=>setSelected([]),
                        children: "Limpar seleção"
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                        lineNumber: 90,
                        columnNumber: 31
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                lineNumber: 83,
                columnNumber: 5
            }, this),
            rows.length ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "-mx-4 overflow-x-auto px-4 sm:-mx-6 sm:px-0",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                    "aria-label": "Termos por aluno",
                    className: "cg-mobile-table w-full min-w-[56rem] text-sm",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["theadClass"],
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["theadRow"],
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        scope: "col",
                                        className: "w-10 py-3 pl-3",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            type: "checkbox",
                                            "aria-label": "Selecionar todos os pendentes",
                                            checked: all,
                                            onChange: ()=>setSelected(all ? [] : pickable.map((row)=>row.enrollment.id)),
                                            className: "h-5 w-5"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 94,
                                            columnNumber: 52
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                        lineNumber: 94,
                                        columnNumber: 9
                                    }, this),
                                    sortColumns.map(([key, label])=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Th"], {
                                            label: label,
                                            sortKey: key,
                                            sort: sort,
                                            onSort: sortBy
                                        }, key, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 95,
                                            columnNumber: 44
                                        }, this)),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        scope: "col",
                                        className: "pr-3",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "sr-only",
                                            children: "Ações"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 95,
                                            columnNumber: 151
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                        lineNumber: 95,
                                        columnNumber: 118
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                lineNumber: 93,
                                columnNumber: 37
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                            lineNumber: 93,
                            columnNumber: 7
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                            className: "divide-y divide-[var(--line)]",
                            children: rows.map((row)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                    className: "align-middle",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Selecionar",
                                            className: "py-3 pl-3",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                type: "checkbox",
                                                "aria-label": `Selecionar ${row.enrollment.participant.name}`,
                                                disabled: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termNotices$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formalized"])(row.state),
                                                checked: selected.includes(row.enrollment.id),
                                                onChange: ()=>toggle(row.enrollment.id),
                                                className: "h-5 w-5"
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                lineNumber: 97,
                                                columnNumber: 59
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 97,
                                            columnNumber: 9
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Aluno",
                                            className: "px-3 py-3",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                    children: row.enrollment.participant.name
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                    lineNumber: 98,
                                                    columnNumber: 54
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "block text-xs text-[var(--muted)]",
                                                    children: [
                                                        "CPF ",
                                                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["maskCpf"])(row.enrollment.participant.cpf ?? ''),
                                                        " · inscrito em ",
                                                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["localDate"])(row.enrollment.joinedAt)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                    lineNumber: 98,
                                                    columnNumber: 94
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 98,
                                            columnNumber: 9
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Turma",
                                            className: "px-3 text-xs",
                                            children: [
                                                row.group,
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "block text-[var(--muted)]",
                                                    children: row.city
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                    lineNumber: 99,
                                                    columnNumber: 68
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 99,
                                            columnNumber: 9
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Termo",
                                            className: "px-3",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chip"]} ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"][stateTone[row.state]]}`,
                                                    children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termNotices$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["termStateLabels"][row.state]
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                    lineNumber: 100,
                                                    columnNumber: 49
                                                }, this),
                                                row.formalizedAt && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "mt-1 block text-xs text-[var(--muted)]",
                                                    children: [
                                                        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termNotices$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["methodLabels"][row.method],
                                                        " · ",
                                                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["localDate"])(row.formalizedAt)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                    lineNumber: 100,
                                                    columnNumber: 164
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 100,
                                            columnNumber: 9
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Última solicitação",
                                            className: "px-3 text-xs",
                                            children: row.request ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                                children: [
                                                    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["channelLabels"][row.request.channel],
                                                    " · ",
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                        children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["requestStatusLabels"][row.requestState]
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                        lineNumber: 101,
                                                        columnNumber: 126
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "block text-[var(--muted)]",
                                                        children: dateTime(row.request.createdAt)
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                        lineNumber: 101,
                                                        columnNumber: 173
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                lineNumber: 101,
                                                columnNumber: 85
                                            }, this) : '—'
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 101,
                                            columnNumber: 9
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Ingressos",
                                            className: "px-3",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chip"]} ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"][quotaTone[row.quota]]}`,
                                                children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$courseRules$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["deliveryLabels"][row.quota]
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                lineNumber: 102,
                                                columnNumber: 53
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 102,
                                            columnNumber: 9
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Ações",
                                            className: "pr-3 text-right",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                                                onClick: ()=>setManaging(row.enrollment.id),
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faGear"],
                                                        "aria-hidden": "true"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                        lineNumber: 103,
                                                        columnNumber: 147
                                                    }, this),
                                                    "Gerenciar"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                lineNumber: 103,
                                                columnNumber: 60
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 103,
                                            columnNumber: 9
                                        }, this)
                                    ]
                                }, row.enrollment.id, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                    lineNumber: 96,
                                    columnNumber: 73
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                            lineNumber: 96,
                            columnNumber: 7
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                    lineNumber: 92,
                    columnNumber: 81
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                lineNumber: 92,
                columnNumber: 20
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Empty"], {
                children: "Nenhum aluno com esses filtros."
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                lineNumber: 105,
                columnNumber: 22
            }, this),
            batch && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(BatchDialog, {
                data: data,
                ids: selected,
                channel: batch,
                onClose: ()=>setBatch(undefined),
                onDone: ()=>setSelected([])
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                lineNumber: 106,
                columnNumber: 15
            }, this),
            managed && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(TermStudentDialog, {
                data: data,
                enrollment: managed,
                onClose: ()=>setManaging(undefined),
                onCollect: ()=>{
                    setManaging(undefined);
                    onCollect(managed);
                }
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                lineNumber: 107,
                columnNumber: 17
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
        lineNumber: 59,
        columnNumber: 10
    }, this);
}
// Disparo em lote: resumo (quem recebe, quem fica de fora e por quê) e confirmação antes de enviar.
function BatchDialog({ data, ids, channel, onClose, onDone }) {
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    const [outcome, setOutcome] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])();
    const plan = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["previewTermRequests"])(data, ids, channel), [
        data,
        ids,
        channel
    ]);
    const send = ()=>void action.run(async ()=>{
            const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$account$2f$termAcceptanceClient$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["requestTermAcceptance"])(plan.ready, channel);
            setOutcome(result);
            onDone();
        });
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$AdminDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AdminDialog"], {
        wide: true,
        title: `Enviar link de aceite por ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["channelLabels"][channel]}`,
        subtitle: `${ids.length} aluno(s) selecionado(s)`,
        busy: action.busy,
        onClose: onClose,
        footer: outcome ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
            type: "button",
            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"],
            onClick: onClose,
            children: "Concluir"
        }, void 0, false, {
            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
            lineNumber: 118,
            columnNumber: 23
        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    type: "button",
                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"],
                    disabled: action.busy,
                    onClick: onClose,
                    children: "Cancelar"
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                    lineNumber: 118,
                    columnNumber: 105
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    type: "button",
                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"],
                    disabled: action.busy || !plan.ready.length,
                    onClick: send,
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faPaperPlane"],
                            className: "mr-2",
                            "aria-hidden": "true"
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                            lineNumber: 118,
                            columnNumber: 309
                        }, this),
                        action.busy ? 'Enviando…' : `Confirmar envio para ${plan.ready.length}`
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                    lineNumber: 118,
                    columnNumber: 207
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
            lineNumber: 118,
            columnNumber: 103
        }, this),
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "grid gap-3 text-sm",
            children: [
                !outcome && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                    children: plan.ready.length
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                    lineNumber: 121,
                                    columnNumber: 12
                                }, this),
                                " aluno(s) vão receber um link individual (válido por 72 horas). O link anterior de cada um deixa de valer. Quem já regularizou o termo não recebe nada."
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                            lineNumber: 121,
                            columnNumber: 9
                        }, this),
                        plan.skipped.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("details", {
                            open: true,
                            className: "rounded-xl border border-amber-300/60 bg-amber-50 p-3",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("summary", {
                                    className: "cursor-pointer font-bold text-amber-900",
                                    children: [
                                        plan.skipped.length,
                                        " ficam de fora"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                    lineNumber: 122,
                                    columnNumber: 117
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                                    className: "mt-2 grid gap-1",
                                    children: plan.skipped.map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                    children: item.name || 'Inscrição'
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                    lineNumber: 122,
                                                    columnNumber: 309
                                                }, this),
                                                ": ",
                                                item.reason
                                            ]
                                        }, item.enrollmentId, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 122,
                                            columnNumber: 281
                                        }, this))
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                    lineNumber: 122,
                                    columnNumber: 223
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                            lineNumber: 122,
                            columnNumber: 37
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                    lineNumber: 120,
                    columnNumber: 20
                }, this),
                outcome && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(ManualSends, {
                    outcome: outcome
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                    lineNumber: 124,
                    columnNumber: 19
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                    error: action.error
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                    lineNumber: 125,
                    columnNumber: 7
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
            lineNumber: 119,
            columnNumber: 5
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
        lineNumber: 117,
        columnNumber: 10
    }, this);
}
// Resultado do envio: o que saiu pela API e, do que não saiu (canal não configurado, falha, link copiado), os links para
// a equipe enviar à mão e registrar o envio.
function ManualSends({ outcome }) {
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    const [done, setDone] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const sent = outcome.created.filter((item)=>item.delivered).length, manual = outcome.created.filter((item)=>!item.delivered && item.link);
    const mark = (item)=>void action.run(async ()=>{
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["recordTermDelivery"])([
                {
                    requestId: item.requestId,
                    enrollmentId: item.enrollmentId,
                    ok: true
                }
            ]);
            setDone((value)=>[
                    ...value,
                    item.requestId
                ]);
        });
    const copy = (link)=>void action.run(()=>navigator.clipboard.writeText(link), 'Link copiado.');
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "grid gap-3",
        children: [
            sent > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "rounded-lg bg-green-50 p-3 font-semibold text-gaucho-green",
                children: [
                    sent,
                    " solicitação(ões) enviada(s) automaticamente."
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                lineNumber: 139,
                columnNumber: 18
            }, this),
            outcome.skipped.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "text-[var(--muted)]",
                children: [
                    outcome.skipped.length,
                    " ficaram de fora: ",
                    outcome.skipped.map((item)=>`${item.name} (${item.reason})`).join('; ')
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                lineNumber: 140,
                columnNumber: 36
            }, this),
            manual.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "font-semibold",
                        children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverDataMode"] ? 'Abra o link ou a mensagem, envie pelo aplicativo e registre o envio. O aluno precisa de e-mail para receber o código.' : 'Demonstração: abra o WhatsApp ou o e-mail com a mensagem pronta e registre o envio.'
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                        lineNumber: 141,
                        columnNumber: 29
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                        className: "grid gap-2",
                        children: manual.map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                className: "grid gap-2 rounded-xl border border-[var(--line)] p-3",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                children: item.name
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                lineNumber: 143,
                                                columnNumber: 15
                                            }, this),
                                            item.error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "block text-xs text-red-700",
                                                children: item.error
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                lineNumber: 143,
                                                columnNumber: 48
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                        lineNumber: 143,
                                        columnNumber: 9
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        readOnly: true,
                                        "aria-label": `Link de ${item.name}`,
                                        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"]} font-mono text-xs`,
                                        value: item.link,
                                        onFocus: (event)=>event.target.select()
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                        lineNumber: 144,
                                        columnNumber: 9
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "flex flex-wrap gap-2",
                                        children: [
                                            item.phone && item.channel !== 'EMAIL' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                                                target: "_blank",
                                                rel: "noopener noreferrer",
                                                href: `https://wa.me/${item.phone}?text=${encodeURIComponent(item.message?.text ?? item.link ?? '')}`,
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$brands$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faWhatsapp"],
                                                        "aria-hidden": "true"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                        lineNumber: 146,
                                                        columnNumber: 220
                                                    }, this),
                                                    "Abrir WhatsApp"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                lineNumber: 146,
                                                columnNumber: 54
                                            }, this),
                                            item.email && item.channel === 'EMAIL' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                                                href: `mailto:${item.email}?subject=${encodeURIComponent(item.message?.title ?? '')}&body=${encodeURIComponent(item.message?.text ?? '')}`,
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faEnvelope"],
                                                        "aria-hidden": "true"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                        lineNumber: 147,
                                                        columnNumber: 215
                                                    }, this),
                                                    "Abrir e-mail"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                lineNumber: 147,
                                                columnNumber: 54
                                            }, this),
                                            item.channel === 'PRESENCIAL' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                                                target: "_blank",
                                                rel: "noopener noreferrer",
                                                href: item.link,
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faHandshake"],
                                                        "aria-hidden": "true"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                        lineNumber: 148,
                                                        columnNumber: 125
                                                    }, this),
                                                    "Abrir página de aceite"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                lineNumber: 148,
                                                columnNumber: 45
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                                                onClick: ()=>copy(item.link),
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faCopy"],
                                                        "aria-hidden": "true"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                        lineNumber: 149,
                                                        columnNumber: 84
                                                    }, this),
                                                    "Copiar link"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                lineNumber: 149,
                                                columnNumber: 11
                                            }, this),
                                            item.channel !== 'PRESENCIAL' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                                                disabled: action.busy || done.includes(item.requestId),
                                                onClick: ()=>mark(item),
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faUserCheck"],
                                                        "aria-hidden": "true"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                        lineNumber: 150,
                                                        columnNumber: 168
                                                    }, this),
                                                    done.includes(item.requestId) ? 'Envio registrado' : 'Registrar envio'
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                                lineNumber: 150,
                                                columnNumber: 45
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                        lineNumber: 145,
                                        columnNumber: 9
                                    }, this)
                                ]
                            }, item.requestId, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                lineNumber: 142,
                                columnNumber: 54
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                        lineNumber: 142,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                lineNumber: 141,
                columnNumber: 27
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                error: action.error,
                message: action.message
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                lineNumber: 153,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
        lineNumber: 138,
        columnNumber: 10
    }, this);
}
function fileHref(physical) {
    if (__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverDataMode"]) return `/api/termos/fisico/${physical.id}`;
    if (!physical.file.dataUrl) return '';
    const [head, body] = physical.file.dataUrl.split(',');
    return URL.createObjectURL(new Blob([
        Uint8Array.from(atob(body ?? ''), (char)=>char.charCodeAt(0))
    ], {
        type: head.slice(5).split(';')[0]
    }));
}
function TermStudentDialog({ data, enrollment, onClose, onCollect }) {
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    const [outcome, setOutcome] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])();
    const [attach, setAttach] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [file, setFile] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])();
    const [signedOn, setSignedOn] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(()=>new Date().toISOString().slice(0, 10));
    const [note, setNote] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [decision, setDecision] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const canManage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$workflow$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["grantsOf"])(data).includes('termos');
    const group = data.groups.find((item)=>item.id === enrollment.groupId);
    const term = data.terms.at(-1);
    const state = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termNotices$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["termState"])(data, enrollment), acceptance = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$workflow$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["currentAcceptance"])(data, enrollment), request = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["lastRequest"])(enrollment);
    const pending = enrollment.physicalTerms?.find((item)=>item.status === 'AGUARDANDO' && item.version === term?.version);
    const live = (enrollment.termRequests ?? []).filter((item)=>[
            'CRIADA',
            'ENVIADA',
            'VISUALIZADA',
            'FALHOU'
        ].includes((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["requestStatus"])(item)));
    const done = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termNotices$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formalized"])(state);
    const ask = (channel)=>void action.run(async ()=>{
            const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$account$2f$termAcceptanceClient$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["requestTermAcceptance"])([
                enrollment.id
            ], channel);
            setOutcome(result);
            if (channel === 'LINK' && result.created[0]?.link) await navigator.clipboard.writeText(result.created[0].link).catch(()=>undefined);
            if (result.skipped.length) throw new Error(result.skipped[0].reason);
        }, channel === 'LINK' ? 'Link criado e copiado.' : channel === 'PRESENCIAL' ? 'Página de aceite pronta: abra no aparelho e entregue ao aluno.' : 'Solicitação criada.');
    const upload = ()=>void action.run(async ()=>{
            if (!file) throw new Error('Escolha o arquivo do termo assinado.');
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$account$2f$termAcceptanceClient$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["uploadPhysicalTerm"])({
                enrollmentId: enrollment.id,
                signedOn,
                note,
                file
            });
            setAttach(false);
            setFile(undefined);
            setNote('');
        }, 'Termo físico anexado. Ele libera os ingressos só depois de validado.');
    const decide = (approve)=>pending && void action.run(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["validatePhysicalTerm"])(enrollment.id, pending.id, approve, decision), approve ? 'Termo físico validado.' : 'Termo físico recusado.');
    const history = [
        ...(enrollment.termRequests ?? []).map((item)=>({
                at: item.createdAt,
                text: `Solicitação por ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["channelLabels"][item.channel]}${item.to ? ` (${item.to})` : ''} por ${item.createdBy} · ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["requestStatusLabels"][(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["requestStatus"])(item)]}${item.sentAt ? ` · enviada ${dateTime(item.sentAt)}` : ''}${item.viewedAt ? ` · vista ${dateTime(item.viewedAt)}` : ''}${item.completedAt ? ` · ${item.outcome === 'RECUSADO' ? 'recusada' : 'concluída'} ${dateTime(item.completedAt)}` : ''}${item.revokedAt ? ` · revogada (${item.reason})` : ''}${item.failure ? ` · ${item.failure}` : ''}`
            })),
        ...(enrollment.physicalTerms ?? []).map((item)=>({
                at: item.uploadedAt,
                text: `Termo físico (assinado em ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["localDate"])(`${item.signedOn}T12:00:00`)}) anexado por ${item.uploadedBy} · ${item.status === 'AGUARDANDO' ? 'aguardando validação' : `${item.status === 'VALIDADO' ? 'validado' : 'recusado'} por ${item.validatedBy}${item.decision ? ` (${item.decision})` : ''}`}`
            })),
        ...enrollment.terms.map((item)=>({
                at: item.signedAt,
                text: `Versão ${item.version}: ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termNotices$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["methodLabels"][(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termNotices$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["methodOf"])(item)]}${item.document?.code ? ` · ${item.document.code}` : ''}${item.registeredBy ? ` · ${item.registeredBy}` : ''}`
            })),
        ...enrollment.termRefusal ? [
            {
                at: enrollment.termRefusal.at,
                text: `Recusou a versão ${enrollment.termRefusal.version}${enrollment.termRefusal.reason ? `: ${enrollment.termRefusal.reason}` : ''}`
            }
        ] : [],
        ...(data.audit ?? []).filter((item)=>item.target === enrollment.id && /termo|aceite|código|solicitação/i.test(item.action)).map((item)=>({
                at: item.at,
                text: `${item.action}${item.after ? ` · ${item.after}` : ''}`
            }))
    ].sort((a, b)=>b.at.localeCompare(a.at));
    const info = [
        [
            'Aluno',
            enrollment.participant.name
        ],
        [
            'CPF',
            canManage ? enrollment.participant.cpf ?? '—' : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["maskCpf"])(enrollment.participant.cpf ?? '')
        ],
        [
            'Telefone',
            enrollment.participant.phone || '—'
        ],
        [
            'E-mail',
            enrollment.participant.email || '—'
        ],
        [
            'Turma',
            group ? `${group.title} · ${group.city}` : '—'
        ],
        [
            'Inscrição',
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["localDate"])(enrollment.joinedAt)
        ],
        [
            'Versão do termo',
            term ? String(term.version) : '—'
        ],
        [
            'Status',
            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termNotices$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["termStateLabels"][state]
        ],
        [
            'Modalidade',
            acceptance ? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termNotices$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["methodLabels"][(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termNotices$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["methodOf"])(acceptance)] : '—'
        ],
        [
            'Última solicitação',
            request ? `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["channelLabels"][request.channel]} · ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["requestStatusLabels"][(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["requestStatus"])(request)]} · ${dateTime(request.createdAt)}` : '—'
        ],
        [
            'Formalizado em',
            acceptance ? dateTime(acceptance.signedAt) : '—'
        ],
        [
            'Ingressos',
            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$courseRules$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["deliveryLabels"][(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["quotaSituation"])(data, enrollment)]
        ]
    ];
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$AdminDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AdminDialog"], {
        wide: true,
        title: "Termo de compromisso",
        subtitle: enrollment.participant.name,
        busy: action.busy,
        onClose: onClose,
        footer: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
            type: "button",
            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"],
            onClick: onClose,
            children: "Fechar"
        }, void 0, false, {
            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
            lineNumber: 199,
            columnNumber: 141
        }, this),
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "grid gap-4 text-sm",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dl", {
                    className: "grid gap-x-4 gap-y-2 rounded-xl bg-[var(--surface-2,#f6f1e7)] p-3 sm:grid-cols-2",
                    children: info.map(([label, value])=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "min-w-0",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                    className: "text-xs font-bold uppercase tracking-wide text-[var(--muted)]",
                                    children: label
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                    lineNumber: 201,
                                    columnNumber: 171
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                    className: "break-words font-semibold",
                                    children: value
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                    lineNumber: 201,
                                    columnNumber: 261
                                }, this)
                            ]
                        }, label, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                            lineNumber: 201,
                            columnNumber: 134
                        }, this))
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                    lineNumber: 201,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex flex-wrap gap-2",
                    role: "group",
                    "aria-label": "Ações do termo",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PrintLink"], {
                            compact: true,
                            href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["docHref"])('termo', {
                                id: enrollment.id
                            }),
                            label: "Visualizar termo"
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                            lineNumber: 203,
                            columnNumber: 9
                        }, this),
                        acceptance && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                            disabled: action.busy,
                            onClick: ()=>void action.run(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$documents$2f$documentFiles$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["downloadAcceptance"])(acceptance, (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$documents$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["signedTermDocument"])(acceptance), enrollment.physicalTerms?.find((item)=>item.id === acceptance.document?.physicalId))),
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                    icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faDownload"],
                                    "aria-hidden": "true"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                    lineNumber: 204,
                                    columnNumber: 274
                                }, this),
                                "Baixar documento"
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                            lineNumber: 204,
                            columnNumber: 24
                        }, this),
                        !done && term && enrollment.status === 'ATIVA' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                                    onClick: onCollect,
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faSignature"],
                                            "aria-hidden": "true"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 206,
                                            columnNumber: 71
                                        }, this),
                                        "Abrir assinatura manual"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                    lineNumber: 206,
                                    columnNumber: 11
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                                    disabled: action.busy || !!pending,
                                    onClick: ()=>ask('PRESENCIAL'),
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faHandshake"],
                                            "aria-hidden": "true"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 207,
                                            columnNumber: 121
                                        }, this),
                                        "Coletar aceite presencial"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                    lineNumber: 207,
                                    columnNumber: 11
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                                    disabled: action.busy || !!pending,
                                    onClick: ()=>ask('WHATSAPP'),
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$brands$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faWhatsapp"],
                                            "aria-hidden": "true"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 208,
                                            columnNumber: 119
                                        }, this),
                                        request ? 'Reenviar' : 'Enviar',
                                        " por WhatsApp"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                    lineNumber: 208,
                                    columnNumber: 11
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                                    disabled: action.busy || !!pending,
                                    onClick: ()=>ask('EMAIL'),
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faEnvelope"],
                                            "aria-hidden": "true"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 209,
                                            columnNumber: 116
                                        }, this),
                                        request ? 'Reenviar' : 'Enviar',
                                        " por e-mail"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                    lineNumber: 209,
                                    columnNumber: 11
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                                    disabled: action.busy || !!pending,
                                    onClick: ()=>ask('LINK'),
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faCopy"],
                                            "aria-hidden": "true"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 210,
                                            columnNumber: 115
                                        }, this),
                                        "Copiar link individual"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                    lineNumber: 210,
                                    columnNumber: 11
                                }, this),
                                !pending && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                                    "aria-expanded": attach,
                                    onClick: ()=>setAttach((value)=>!value),
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faFileArrowUp"],
                                            "aria-hidden": "true"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 211,
                                            columnNumber: 130
                                        }, this),
                                        "Anexar termo físico"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                    lineNumber: 211,
                                    columnNumber: 24
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                            lineNumber: 205,
                            columnNumber: 60
                        }, this),
                        live.map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                                disabled: action.busy,
                                onClick: ()=>{
                                    const reason = window.prompt('Revogar o link pendente? Informe o motivo (opcional):');
                                    if (reason !== null) void action.run(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["revokeTermRequest"])(enrollment.id, item.id, reason), 'Solicitação revogada.');
                                },
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faBan"],
                                        "aria-hidden": "true"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                        lineNumber: 213,
                                        columnNumber: 331
                                    }, this),
                                    "Revogar ",
                                    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["channelLabels"][item.channel].toLowerCase()
                                ]
                            }, item.id, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                lineNumber: 213,
                                columnNumber: 27
                            }, this))
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                    lineNumber: 202,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "text-xs text-[var(--muted)]",
                    children: "A equipe não aceita pelo aluno: na coleta presencial, o próprio aluno lê, marca as declarações e digita o código enviado ao contato dele."
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                    lineNumber: 215,
                    columnNumber: 7
                }, this),
                attach && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "grid gap-2 rounded-xl border border-[var(--line)] p-3",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "font-bold",
                            children: "Anexar termo assinado no papel"
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                            lineNumber: 217,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                            className: "grid gap-1 font-semibold",
                            children: [
                                "Arquivo (PDF, JPG ou PNG, até 5 MB)",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    type: "file",
                                    accept: Object.keys(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["physicalTypes"]).join(','),
                                    onChange: (event)=>setFile(event.target.files?.[0]),
                                    className: "text-sm"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                    lineNumber: 218,
                                    columnNumber: 88
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                            lineNumber: 218,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$ui$2f$DatePicker$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DateField"], {
                            label: "Data da assinatura",
                            value: signedOn,
                            max: new Date(),
                            onChange: setSignedOn
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                            lineNumber: 219,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                            className: "grid gap-1 font-semibold",
                            children: [
                                "Observações",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                                    maxLength: 300,
                                    value: note,
                                    onChange: (event)=>setNote(event.target.value)
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                    lineNumber: 220,
                                    columnNumber: 64
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                            lineNumber: 220,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex flex-wrap gap-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"],
                                    disabled: action.busy || !file,
                                    onClick: upload,
                                    children: "Anexar"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                    lineNumber: 221,
                                    columnNumber: 47
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"],
                                    onClick: ()=>setAttach(false),
                                    children: "Cancelar"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                    lineNumber: 221,
                                    columnNumber: 153
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                            lineNumber: 221,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "text-xs text-[var(--muted)]",
                            children: "O arquivo original fica guardado sem alterações. Os ingressos só são liberados depois da validação por quem tem a permissão Termos."
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                            lineNumber: 222,
                            columnNumber: 9
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                    lineNumber: 216,
                    columnNumber: 18
                }, this),
                pending && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "grid gap-2 rounded-xl border border-amber-300/60 bg-amber-50 p-3",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "font-bold text-amber-900",
                            children: "Termo físico aguardando validação"
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                            lineNumber: 225,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            children: [
                                "Enviado por ",
                                pending.uploadedBy,
                                " em ",
                                dateTime(pending.uploadedAt),
                                " · assinado em ",
                                (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["localDate"])(`${pending.signedOn}T12:00:00`),
                                " · ",
                                pending.file.name,
                                " (",
                                Math.ceil(pending.file.size / 1024),
                                " KB)",
                                pending.note ? ` · ${pending.note}` : ''
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                            lineNumber: 226,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "break-all font-mono text-xs",
                            children: [
                                "SHA-256 ",
                                pending.file.sha256
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                            lineNumber: 227,
                            columnNumber: 9
                        }, this),
                        canManage ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                                    target: "_blank",
                                    rel: "noopener noreferrer",
                                    href: fileHref(pending),
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faFileShield"],
                                            "aria-hidden": "true"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 229,
                                            columnNumber: 99
                                        }, this),
                                        "Abrir arquivo original"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                    lineNumber: 229,
                                    columnNumber: 11
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                    className: "grid gap-1 font-semibold",
                                    children: [
                                        "Observação da validação (obrigatória para recusar)",
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                                            maxLength: 300,
                                            value: decision,
                                            onChange: (event)=>setDecision(event.target.value)
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 230,
                                            columnNumber: 105
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                    lineNumber: 230,
                                    columnNumber: 11
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex flex-wrap gap-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"],
                                            disabled: action.busy,
                                            onClick: ()=>decide(true),
                                            children: "Validar termo físico"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 231,
                                            columnNumber: 49
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"],
                                            disabled: action.busy,
                                            onClick: ()=>decide(false),
                                            children: "Recusar"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 231,
                                            columnNumber: 172
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                    lineNumber: 231,
                                    columnNumber: 11
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                            lineNumber: 228,
                            columnNumber: 22
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "text-xs",
                            children: "A validação é feita por quem tem a permissão Termos."
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                            lineNumber: 232,
                            columnNumber: 15
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                    lineNumber: 224,
                    columnNumber: 19
                }, this),
                outcome && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(ManualSends, {
                    outcome: outcome
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                    lineNumber: 234,
                    columnNumber: 19
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                    error: action.error,
                    message: action.message
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                    lineNumber: 235,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("details", {
                    className: "rounded-xl border border-[var(--line)] p-3",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("summary", {
                            className: "cursor-pointer font-bold",
                            children: [
                                "Histórico (",
                                history.length,
                                ")"
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                            lineNumber: 236,
                            columnNumber: 71
                        }, this),
                        history.length ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ol", {
                            className: "mt-2 grid gap-1.5",
                            children: history.map((item, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                    className: "grid gap-0.5 sm:grid-cols-[9rem_1fr]",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-xs text-[var(--muted)]",
                                            children: dateTime(item.at)
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 237,
                                            columnNumber: 156
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: item.text
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                            lineNumber: 237,
                                            columnNumber: 228
                                        }, this)
                                    ]
                                }, index, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                                    lineNumber: 237,
                                    columnNumber: 91
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                            lineNumber: 237,
                            columnNumber: 27
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "mt-2 text-[var(--muted)]",
                            children: "Sem registros."
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                            lineNumber: 237,
                            columnNumber: 267
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
                    lineNumber: 236,
                    columnNumber: 7
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
            lineNumber: 200,
            columnNumber: 5
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx",
        lineNumber: 199,
        columnNumber: 10
    }, this);
}
})];

//# sourceMappingURL=src_app_%28admin%29_admin__components_TermControlPanel_tsx_13b183j0jvp5n._.js.map