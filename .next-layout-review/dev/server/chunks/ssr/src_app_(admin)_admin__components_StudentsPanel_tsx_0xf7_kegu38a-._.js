module.exports=["[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Badge",
    ()=>Badge,
    "StudentDialog",
    ()=>StudentDialog,
    "StudentFile",
    ()=>StudentFile,
    "StudentsPanel",
    ()=>StudentsPanel,
    "paymentLabel",
    ()=>paymentLabel
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/utils/hosts.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$image$2d$component$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__Image__as__default$3e$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/image-component.js [app-ssr] (ecmascript) <export Image as default>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$qrcode$2f$lib$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/qrcode/lib/index.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/react-fontawesome/index.es.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/free-solid-svg-icons/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/local/LocalUi.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$adminPeople$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/adminPeople.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$catalog$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/catalog.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$course$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/course.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$messages$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/messages.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$clients$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/clients.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$workflow$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/workflow.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$types$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/types.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$validators$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/utils/validators.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$search$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/search.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$AdminDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/AdminDialog.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$InPersonTermDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/InPersonTermDialog.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$SettingsCard$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/SettingsCard.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$BulkImportDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/BulkImportDialog.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$BadgesPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/BadgesPanel.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$ClientsPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/ClientsPanel.tsx [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$ClientForm$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/ClientForm.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$StudentStatus$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/StudentStatus.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$TicketDealView$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/TicketDealView.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$courseRules$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/courseRules.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$pendencies$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/pendencies.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$messages$2f$SendMessageLink$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/messages/SendMessageLink.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/CourseKit.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$RowMenu$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/RowMenu.tsx [app-ssr] (ecmascript)");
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
const tone = {
    INSCRITO: 'bg-gaucho-cream text-gaucho-leather ring-1 ring-gaucho-leather/25',
    ATIVO: 'bg-gaucho-green text-white',
    ACOMPANHAMENTO: 'bg-gaucho-red/10 text-gaucho-red ring-1 ring-gaucho-red/25',
    DESISTENTE: 'bg-gaucho-ink/10 text-gaucho-ink/70',
    TRANSFERIDO: 'bg-gaucho-leather/15 text-gaucho-leather',
    FORMADO: 'bg-gaucho-gold text-gaucho-ink'
};
const digits = (value)=>value.replace(/\D/g, '');
// Filtros de ingressos da lista de alunos, todos a partir do combinado (dealSummary).
const ticketFilters = {
    aguardando: 'Aguardando aula de entrega',
    nao_recebidos: 'Ingressos não recebidos',
    sem_recibo: 'Vinculados sem recebimento',
    recebidos: 'Ingressos recebidos',
    pendente: 'Acerto pendente',
    parcial: 'Acerto parcial',
    concluido: 'Compromisso concluído',
    vencido: 'Prazo vencido'
};
const ticketMatch = {
    aguardando: (item)=>[
            'AGUARDANDO_AULA',
            'LIBERADA',
            'BLOQUEADA'
        ].includes(item.delivery),
    nao_recebidos: (item)=>item.delivery === 'NAO_RECEBIDOS',
    sem_recibo: (item)=>item.delivery === 'SEM_RECIBO',
    recebidos: (item)=>item.delivery === 'ENTREGUE',
    pendente: (item)=>item.settlement === 'PENDENTE',
    parcial: (item)=>item.settlement === 'PARCIAL',
    concluido: (item)=>item.settlement === 'CONCLUIDO' && item.linked > 0,
    vencido: (item)=>item.settlement === 'VENCIDO'
};
function Badge({ situation }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
        className: `inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${tone[situation]}`,
        children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$adminPeople$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["situationLabels"][situation]
    }, void 0, false, {
        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
        lineNumber: 47,
        columnNumber: 73
    }, this);
}
const sortColumns = [
    [
        'aluno',
        'Aluno'
    ],
    [
        'contato',
        'Contato'
    ],
    [
        'turmas',
        'Turmas'
    ],
    [
        'ingressos',
        'Ingressos'
    ],
    [
        'par',
        'Par e padrinhos'
    ],
    [
        'plataforma',
        'Plataforma'
    ]
];
function StudentsPanel({ data, initialStatus = '' }) {
    const [query, setQuery] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [editing, setEditing] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [notice, setNotice] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [importing, setImporting] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [status, setStatus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(initialStatus);
    const [selected, setSelected] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [releasing, setReleasing] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [ticketFilter, setTicketFilter] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [deal, setDeal] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const manage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$workflow$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["grantsOf"])(data).includes('alunos');
    const { sort, sortBy, choose } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useSort"])('aluno');
    const enrollmentsOf = (student)=>data.enrollments.filter((item)=>item.studentId === student.id);
    const situation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>new Map(data.enrollments.filter((item)=>item.status === 'ATIVA').map((item)=>[
                item.id,
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$pendencies$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["restrictionsOf"])(data, item)
            ])), [
        data
    ]);
    const restricted = (student)=>enrollmentsOf(student).filter((item)=>{
            const info = situation.get(item.id);
            return info && (status === 'bloqueados' ? info.blocked : !info.regular);
        });
    const deals = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>new Map(data.enrollments.filter((item)=>item.status === 'ATIVA').map((item)=>[
                item.id,
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$courseRules$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["dealSummary"])(data, item)
            ])), [
        data
    ]);
    const dealsOf = (student)=>enrollmentsOf(student).flatMap((item)=>deals.get(item.id) ?? []).filter((item)=>item.delivery !== 'SEM_COTA');
    const students = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sortRows"])((data.students ?? []).filter((item)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$search$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["studentMatches"])(query, item) && (!status || restricted(item).length > 0) && (!ticketFilter || dealsOf(item).some(ticketMatch[ticketFilter]))), sort, (item, key)=>{
        if (key === 'aluno') return item.name;
        if (key === 'contato') return item.phone ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatPhone"])(item.phone) : null;
        if (key === 'turmas') return enrollmentsOf(item).map((entry)=>data.groups.find((group)=>group.id === entry.groupId)?.title ?? '').filter(Boolean).join(', ') || null;
        if (key === 'ingressos') {
            const list = dealsOf(item);
            return list.length ? list.reduce((sum, entry)=>sum + entry.received, 0) : null;
        }
        if (key === 'par') return item.partner || null;
        const account = accountOf(item);
        return account ? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$clients$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["accessStatusLabels"][(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$clients$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["accessStatus"])(account)] : 'Não liberada';
    }, (a, b)=>a.name.localeCompare(b.name, 'pt-BR'));
    const targets = students.filter((item)=>selected.includes(item.id)).flatMap((item)=>enrollmentsOf(item).filter((entry)=>situation.get(entry.id) && !situation.get(entry.id).regular));
    const pick = (value)=>{
        setStatus(value);
        setSelected([]);
    };
    const accountOf = (student)=>student.accountId ? data.accounts.find((item)=>item.id === student.accountId) : undefined;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "grid gap-4",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["card"]} grid gap-3 p-3 sm:p-4`,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex flex-wrap items-center justify-between gap-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-sm text-[var(--muted)]",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faUsers"],
                                        className: "mr-1.5",
                                        "aria-hidden": "true"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                        lineNumber: 83,
                                        columnNumber: 55
                                    }, this),
                                    status || ticketFilter || query.trim() ? `${students.length} de ` : '',
                                    (data.students ?? []).length,
                                    " aluno(s)"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 83,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex flex-wrap gap-2 max-sm:w-full",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$messages$2f$SendMessageLink$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SendMessageLink"], {
                                        data: data,
                                        category: status ? 'OCORRENCIAS' : 'COMUNICADOS',
                                        ids: (selected.length ? students.filter((item)=>selected.includes(item.id)) : students).flatMap((item)=>enrollmentsOf(item)).filter((entry)=>entry.status === 'ATIVA').map((entry)=>`i:${entry.id}`),
                                        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"]} whitespace-nowrap max-sm:flex-1 gap-2`
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                        lineNumber: 85,
                                        columnNumber: 11
                                    }, this),
                                    manage && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"]} whitespace-nowrap max-sm:flex-1`,
                                        onClick: ()=>{
                                            setNotice('');
                                            setImporting(true);
                                        },
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faFileCsv"],
                                                className: "mr-2",
                                                "aria-hidden": "true"
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                lineNumber: 86,
                                                columnNumber: 158
                                            }, this),
                                            "Importar CSV"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                        lineNumber: 86,
                                        columnNumber: 22
                                    }, this),
                                    manage && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"]} whitespace-nowrap max-sm:flex-1`,
                                        onClick: ()=>{
                                            setNotice('');
                                            setEditing('');
                                        },
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faPlus"],
                                                className: "mr-2",
                                                "aria-hidden": "true"
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                lineNumber: 87,
                                                columnNumber: 152
                                            }, this),
                                            "Cadastrar aluno"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                        lineNumber: 87,
                                        columnNumber: 22
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 84,
                                columnNumber: 9
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 82,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FilterBar"], {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Search"], {
                                value: query,
                                onChange: setQuery,
                                label: "Buscar aluno",
                                placeholder: "Nome, CPF, telefone ou e-mail"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 91,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FilterSelect"], {
                                label: "Situação",
                                value: status,
                                onChange: (value)=>pick(value),
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "",
                                        children: "Todos os alunos"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                        lineNumber: 92,
                                        columnNumber: 104
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "bloqueados",
                                        children: "Alunos bloqueados"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                        lineNumber: 92,
                                        columnNumber: 145
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "pendentes",
                                        children: "Com pendência (inclui bloqueados)"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                        lineNumber: 92,
                                        columnNumber: 198
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 92,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FilterSelect"], {
                                label: "Ingressos",
                                value: ticketFilter,
                                onChange: (value)=>setTicketFilter(value),
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "",
                                        children: "Todos os ingressos"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                        lineNumber: 93,
                                        columnNumber: 126
                                    }, this),
                                    Object.keys(ticketFilters).map((key)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: key,
                                            children: ticketFilters[key]
                                        }, key, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                            lineNumber: 93,
                                            columnNumber: 229
                                        }, this))
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 93,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SortSelect"], {
                                columns: sortColumns,
                                sort: sort,
                                onChange: choose
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 94,
                                columnNumber: 9
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 90,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 81,
                columnNumber: 5
            }, this),
            status && students.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["card"]} flex flex-wrap items-center gap-2 p-3 sm:p-4`,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                        onClick: ()=>setSelected(students.map((item)=>item.id)),
                        children: [
                            "Selecionar todos (",
                            students.length,
                            ")"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 98,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                        disabled: !selected.length,
                        onClick: ()=>setSelected([]),
                        children: "Desmarcar todos"
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 99,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "text-sm font-bold",
                        role: "status",
                        children: [
                            selected.length,
                            " selecionado(s)"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 100,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"]} ml-auto`,
                        disabled: !targets.length,
                        onClick: ()=>{
                            setNotice('');
                            setReleasing(true);
                        },
                        children: "Reativar selecionados"
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 101,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 97,
                columnNumber: 39
            }, this),
            releasing && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$StudentStatus$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ReleaseDialog"], {
                data: data,
                enrollments: targets,
                onClose: ()=>setReleasing(false),
                onDone: (text)=>{
                    setReleasing(false);
                    setSelected([]);
                    setNotice(text);
                }
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 103,
                columnNumber: 19
            }, this),
            notice && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                message: notice
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 104,
                columnNumber: 16
            }, this),
            importing && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$BulkImportDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["BulkImportDialog"], {
                data: data,
                kind: "alunos",
                onClose: ()=>setImporting(false),
                onDone: (message)=>{
                    setImporting(false);
                    setNotice(message);
                }
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 105,
                columnNumber: 19
            }, this),
            students.length ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["card"]} overflow-x-auto p-3 sm:p-0`,
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                    "aria-label": "Alunos",
                    className: "cg-mobile-table w-full min-w-[66rem] text-sm",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["theadClass"],
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["theadRow"],
                                children: [
                                    status && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        scope: "col",
                                        className: "w-10 py-3 pl-5",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "sr-only",
                                            children: "Selecionar"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                            lineNumber: 107,
                                            columnNumber: 116
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                        lineNumber: 107,
                                        columnNumber: 73
                                    }, this),
                                    sortColumns.map(([key, label], index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Th"], {
                                            label: label,
                                            sortKey: key,
                                            sort: sort,
                                            onSort: sortBy,
                                            first: index === 0
                                        }, key, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                            lineNumber: 107,
                                            columnNumber: 207
                                        }, this)),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        scope: "col",
                                        className: "pr-5",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "sr-only",
                                            children: "Ações"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                            lineNumber: 107,
                                            columnNumber: 334
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                        lineNumber: 107,
                                        columnNumber: 301
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 107,
                                columnNumber: 37
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 107,
                            columnNumber: 7
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                            className: "divide-y divide-[var(--line)]",
                            children: students.map((student)=>{
                                const enrollments = enrollmentsOf(student);
                                const account = accountOf(student);
                                const latest = enrollments.at(-1);
                                const flags = enrollments.map((item)=>situation.get(item.id)).filter((info)=>info && !info.regular);
                                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                    className: "align-middle",
                                    children: [
                                        status && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Selecionar",
                                            className: "py-3 pl-5",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                type: "checkbox",
                                                "aria-label": `Selecionar ${student.name}`,
                                                className: "size-5 accent-[#005b25]",
                                                checked: selected.includes(student.id),
                                                onChange: (event)=>setSelected((list)=>event.target.checked ? [
                                                            ...list,
                                                            student.id
                                                        ] : list.filter((item)=>item !== student.id))
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                lineNumber: 109,
                                                columnNumber: 70
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                            lineNumber: 109,
                                            columnNumber: 20
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Aluno",
                                            className: "py-3 pl-5",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                    className: "block leading-tight",
                                                    children: student.name
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                    lineNumber: 110,
                                                    columnNumber: 54
                                                }, this),
                                                flags.map((info, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chip"]} ${info.blocked ? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"].bad : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"].warn} mr-1 mt-1`,
                                                        title: info.reasons.join(', '),
                                                        children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$pendencies$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["studentStatusLabels"][info.status]
                                                    }, index, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                        lineNumber: 110,
                                                        columnNumber: 135
                                                    }, this)),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "block text-xs text-[var(--muted)]",
                                                    children: [
                                                        "CPF ",
                                                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["maskCpf"])(student.cpf),
                                                        student.birthDate ? ` · nasc. ${student.birthDate.split('-').reverse().join('/')}` : ''
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                    lineNumber: 110,
                                                    columnNumber: 304
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                            lineNumber: 110,
                                            columnNumber: 9
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Contato",
                                            className: "px-3 text-xs",
                                            children: [
                                                student.phone ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatPhone"])(student.phone) : '—',
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "block max-w-[13rem] truncate text-[var(--muted)]",
                                                    title: student.email,
                                                    children: student.email || 'Sem e-mail'
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                    lineNumber: 111,
                                                    columnNumber: 109
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                            lineNumber: 111,
                                            columnNumber: 9
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Turmas",
                                            className: "px-3 text-xs",
                                            children: enrollments.length ? enrollments.map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "block",
                                                    children: [
                                                        data.groups.find((group)=>group.id === item.groupId)?.title ?? 'Turma removida',
                                                        item.status === 'CANCELADA' ? ' · cancelada' : ''
                                                    ]
                                                }, item.id, true, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                    lineNumber: 112,
                                                    columnNumber: 104
                                                }, this)) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "text-[var(--muted)]",
                                                children: "Sem inscrição"
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                lineNumber: 112,
                                                columnNumber: 285
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                            lineNumber: 112,
                                            columnNumber: 9
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Ingressos",
                                            className: "px-3",
                                            children: dealsOf(student).length ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "grid gap-2",
                                                children: dealsOf(student).map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "grid gap-0.5",
                                                        children: [
                                                            dealsOf(student).length > 1 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "text-xs font-semibold",
                                                                children: item.group?.title
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                                lineNumber: 113,
                                                                columnNumber: 227
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$TicketDealView$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DealCell"], {
                                                                summary: item,
                                                                onOpen: ()=>setDeal(item.enrollment.id)
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                                lineNumber: 113,
                                                                columnNumber: 294
                                                            }, this)
                                                        ]
                                                    }, item.enrollment.id, true, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                        lineNumber: 113,
                                                        columnNumber: 139
                                                    }, this))
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                lineNumber: 113,
                                                columnNumber: 80
                                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "text-xs text-[var(--muted)]",
                                                children: "—"
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                lineNumber: 113,
                                                columnNumber: 383
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                            lineNumber: 113,
                                            columnNumber: 9
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Par e padrinhos",
                                            className: "px-3 text-xs",
                                            children: [
                                                student.partner || /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "text-[var(--muted)]",
                                                    children: "Sem par"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                    lineNumber: 114,
                                                    columnNumber: 87
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "block text-[var(--muted)]",
                                                    children: [
                                                        student.sponsorOne,
                                                        student.sponsorTwo
                                                    ].filter(Boolean).join(' e ') || 'Sem padrinhos'
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                    lineNumber: 114,
                                                    columnNumber: 140
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                            lineNumber: 114,
                                            columnNumber: 9
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Plataforma",
                                            className: "px-3",
                                            children: [
                                                account ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$ClientsPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["AccessChip"], {
                                                    account: account
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                    lineNumber: 115,
                                                    columnNumber: 65
                                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chip"]} ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"].off}`,
                                                    children: "Não liberada"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                    lineNumber: 115,
                                                    columnNumber: 100
                                                }, this),
                                                !student.clientId && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "mt-1 block text-xs font-bold text-amber-700",
                                                    children: "Sem cliente vinculado"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                    lineNumber: 115,
                                                    columnNumber: 183
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                            lineNumber: 115,
                                            columnNumber: 9
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Ações",
                                            className: "pr-3 text-right",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$RowMenu$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["RowMenu"], {
                                                label: `Ações de ${student.name}`,
                                                title: student.name,
                                                items: [
                                                    latest && {
                                                        label: 'Ficha do aluno',
                                                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faIdCard"],
                                                        strong: true,
                                                        href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["appHref"])(`/admin/alunos/${latest.id}`)
                                                    },
                                                    manage && {
                                                        label: 'Editar cadastro',
                                                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faPen"],
                                                        onSelect: ()=>{
                                                            setNotice('');
                                                            setEditing(student.id);
                                                        }
                                                    },
                                                    !manage && flags.length > 0 && latest && {
                                                        label: 'Resolver pendência',
                                                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faTriangleExclamation"],
                                                        danger: true,
                                                        href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["appHref"])(`/admin/alunos/${(enrollments.find((item)=>situation.get(item.id) && !situation.get(item.id).regular) ?? latest).id}`)
                                                    }
                                                ],
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SendButtons"], {
                                                    row: true,
                                                    phone: student.phone,
                                                    email: student.email,
                                                    ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$messages$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["renderMessage"])(data, 'saudacao', {
                                                        nome: student.name.split(' ')[0]
                                                    }),
                                                    target: latest ? {
                                                        enrollmentId: latest.id
                                                    } : {
                                                        clientId: student.clientId
                                                    }
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                    lineNumber: 120,
                                                    columnNumber: 12
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                lineNumber: 116,
                                                columnNumber: 60
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                            lineNumber: 116,
                                            columnNumber: 9
                                        }, this)
                                    ]
                                }, student.id, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                    lineNumber: 108,
                                    columnNumber: 306
                                }, this);
                            })
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 108,
                            columnNumber: 7
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 106,
                    columnNumber: 82
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 106,
                columnNumber: 24
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Empty"], {
                children: query.trim() ? 'Nenhum aluno encontrado nessa busca.' : 'Nenhum aluno cadastrado ainda. Cadastre aqui ou inscreva pelo site: a inscrição cria o cadastro do aluno.'
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 122,
                columnNumber: 26
            }, this),
            deal && data.enrollments.some((item)=>item.id === deal) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$TicketDealView$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DealDialog"], {
                data: data,
                enrollment: data.enrollments.find((item)=>item.id === deal),
                onClose: ()=>setDeal(null)
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 123,
                columnNumber: 65
            }, this),
            editing !== null && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(StudentDialog, {
                data: data,
                student: (data.students ?? []).find((item)=>item.id === editing),
                onClose: ()=>setEditing(null),
                onSaved: (message)=>{
                    setEditing(null);
                    setNotice(message);
                }
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 124,
                columnNumber: 26
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
        lineNumber: 80,
        columnNumber: 10
    }, this);
}
function StudentDialog({ data, student, clientId: preset, onClose, onSaved }) {
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    const linked = student ? data.accounts.find((item)=>item.id === student.clientId) ?? data.accounts.find((item)=>item.profile.cpf === student.cpf && !(data.students ?? []).some((other)=>other.clientId === item.id && other.id !== student.id)) : undefined;
    const [clientId, setClientId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(linked?.id ?? preset ?? '');
    const [query, setQuery] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [creating, setCreating] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [form, setForm] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({
        partner: student?.partner ?? '',
        sponsorOne: student?.sponsorOne ?? '',
        sponsorTwo: student?.sponsorTwo ?? ''
    });
    const [platform, setPlatform] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(Boolean(student?.accountId));
    const client = data.accounts.find((item)=>item.id === clientId);
    const hasAccess = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$clients$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["clientHasAccess"])(client);
    const taken = new Set((data.students ?? []).filter((item)=>item.id !== student?.id && item.clientId).map((item)=>item.clientId));
    const ready = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$search$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["queryReady"])(query);
    const options = ready ? data.accounts.filter((item)=>!taken.has(item.id) && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$search$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["accountMatches"])(query, item)).slice(0, 8) : [];
    // Quem já é aluno não aparece na lista: avisa em vez de "nenhum resultado", para não duplicar a pessoa.
    const alreadyStudent = ready && !options.length ? data.accounts.find((item)=>taken.has(item.id) && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$search$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["accountMatches"])(query, item)) : undefined;
    const set = (key)=>(event)=>setForm((current)=>({
                    ...current,
                    [key]: event.target.value
                }));
    const choose = (id)=>{
        setClientId(id);
        setQuery('');
        setPlatform((current)=>current && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$clients$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["clientHasAccess"])(data.accounts.find((item)=>item.id === id)));
    };
    const profile = client?.profile;
    const formId = 'cadastro-aluno';
    const submit = (event)=>{
        event.preventDefault();
        void action.run(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$course$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["saveStudent"])({
                ...form,
                id: student?.id,
                clientId
            }, platform && hasAccess)).then((result)=>{
            if (!result || !client) return;
            const access = result.access === 'LIBERADO' ? ` Plataforma de cursos liberada: entra com o usuário ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$ClientsPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["accessLabel"])(client) || 'do cliente'} e a senha dele.` : '';
            onSaved(`${client.profile.name} ${student ? 'atualizado' : 'cadastrado como aluno'}.${access}`, result.id);
        });
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$AdminDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AdminDialog"], {
        wide: true,
        title: student ? 'Editar aluno' : 'Cadastrar aluno',
        subtitle: student ? student.name : 'Escolha o cliente e informe par e padrinhos. A inscrição na turma é feita em Inscrições.',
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
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 158,
                    columnNumber: 15
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    form: formId,
                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"],
                    disabled: action.busy || !client,
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faUserPlus"],
                            className: "mr-2",
                            "aria-hidden": "true"
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 158,
                            columnNumber: 193
                        }, this),
                        student ? 'Salvar alterações' : 'Cadastrar aluno'
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 158,
                    columnNumber: 117
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
            lineNumber: 158,
            columnNumber: 13
        }, this),
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                id: formId,
                onSubmit: submit,
                className: "grid gap-5",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("fieldset", {
                        className: "grid gap-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("legend", {
                                className: "mb-2 font-display text-lg font-black",
                                children: "Cliente"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 160,
                                columnNumber: 40
                            }, this),
                            client && profile ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex flex-wrap items-start justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--soft)] p-4",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "min-w-0 text-sm",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                className: "block text-base",
                                                children: profile.name
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                lineNumber: 162,
                                                columnNumber: 44
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "block text-[var(--muted)]",
                                                children: [
                                                    "CPF ",
                                                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["maskCpf"])(profile.cpf),
                                                    profile.birthDate ? ` · nasc. ${profile.birthDate.split('-').reverse().join('/')}` : '',
                                                    " · ",
                                                    profile.phone ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatPhone"])(profile.phone) : 'sem WhatsApp'
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                lineNumber: 162,
                                                columnNumber: 93
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "block text-[var(--muted)]",
                                                children: [
                                                    profile.address && `${profile.address}${profile.number ? `, ${profile.number}` : ''}`,
                                                    profile.city && `${profile.city}/${profile.state}`
                                                ].filter(Boolean).join(' · ') || 'Sem endereço'
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                lineNumber: 162,
                                                columnNumber: 323
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "mt-2 block",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$ClientsPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["AccessChip"], {
                                                    account: client
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                    lineNumber: 162,
                                                    columnNumber: 590
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                lineNumber: 162,
                                                columnNumber: 561
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                        lineNumber: 162,
                                        columnNumber: 11
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex flex-wrap gap-2",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                                                onClick: ()=>setCreating('editar'),
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faPen"],
                                                        "aria-hidden": "true"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                        lineNumber: 163,
                                                        columnNumber: 127
                                                    }, this),
                                                    "Editar dados do cliente"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                lineNumber: 163,
                                                columnNumber: 49
                                            }, this),
                                            !student && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                                                onClick: ()=>setClientId(''),
                                                children: "Trocar cliente"
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                lineNumber: 163,
                                                columnNumber: 223
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                        lineNumber: 163,
                                        columnNumber: 11
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 161,
                                columnNumber: 30
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "grid gap-2",
                                children: [
                                    student && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900",
                                        children: "Este aluno ainda não está ligado a um cliente. Escolha o cliente dele ou cadastre um com os dados do aluno."
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                        lineNumber: 165,
                                        columnNumber: 23
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex flex-wrap gap-3",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Search"], {
                                                value: query,
                                                onChange: setQuery,
                                                label: "Buscar cliente",
                                                placeholder: "Nome, CPF, telefone, e-mail ou usuário"
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                lineNumber: 166,
                                                columnNumber: 49
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"]} whitespace-nowrap`,
                                                onClick: ()=>setCreating('novo'),
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faPlus"],
                                                        className: "mr-2",
                                                        "aria-hidden": "true"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                        lineNumber: 166,
                                                        columnNumber: 272
                                                    }, this),
                                                    "Cadastrar novo cliente"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                lineNumber: 166,
                                                columnNumber: 169
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                        lineNumber: 166,
                                        columnNumber: 11
                                    }, this),
                                    options.length ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                                        className: "divide-y divide-[var(--line)] rounded-xl border border-[var(--line)]",
                                        children: options.map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    className: "flex w-full flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-left text-sm hover:bg-[var(--soft)]",
                                                    onClick: ()=>choose(item.id),
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                                    children: item.profile.name || 'Sem nome'
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                                    lineNumber: 167,
                                                                    columnNumber: 335
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "block text-xs text-[var(--muted)]",
                                                                    children: [
                                                                        "CPF ",
                                                                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["maskCpf"])(item.profile.cpf),
                                                                        " · ",
                                                                        item.profile.phone ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatPhone"])(item.profile.phone) : 'sem WhatsApp'
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                                    lineNumber: 167,
                                                                    columnNumber: 375
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                            lineNumber: 167,
                                                            columnNumber: 329
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$ClientsPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["AccessChip"], {
                                                            account: item
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                            lineNumber: 167,
                                                            columnNumber: 546
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                    lineNumber: 167,
                                                    columnNumber: 153
                                                }, this)
                                            }, item.id, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                lineNumber: 167,
                                                columnNumber: 135
                                            }, this))
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                        lineNumber: 167,
                                        columnNumber: 29
                                    }, this) : query && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-sm text-[var(--muted)]",
                                        children: !ready ? 'Digite ao menos 2 letras ou 3 números.' : alreadyStudent ? `${alreadyStudent.profile.name} já é aluno. Feche e escolha o aluno na busca da inscrição.` : 'Nenhum cliente disponível com essa busca. Quem já é aluno não aparece.'
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                        lineNumber: 168,
                                        columnNumber: 24
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 164,
                                columnNumber: 18
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 160,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("fieldset", {
                        className: "grid gap-3 sm:grid-cols-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("legend", {
                                className: "mb-2 font-display text-lg font-black",
                                children: [
                                    "Par e padrinhos ",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-sm font-normal text-[var(--muted)]",
                                        children: "(opcional)"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                        lineNumber: 171,
                                        columnNumber: 128
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 171,
                                columnNumber: 55
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Field"], {
                                label: "Nome do par",
                                autoComplete: "off",
                                maxLength: 100,
                                value: form.partner,
                                onChange: set('partner')
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 172,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Field"], {
                                label: "Padrinho ou madrinha 1",
                                autoComplete: "off",
                                maxLength: 100,
                                value: form.sponsorOne,
                                onChange: set('sponsorOne')
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 173,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Field"], {
                                label: "Padrinho ou madrinha 2",
                                autoComplete: "off",
                                maxLength: 100,
                                value: form.sponsorTwo,
                                onChange: set('sponsorTwo')
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 174,
                                columnNumber: 9
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 171,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("fieldset", {
                        className: "grid gap-2 rounded-xl border border-[var(--line)] p-4",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("legend", {
                                className: "px-1 font-display text-lg font-black",
                                children: "Plataforma de cursos"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 176,
                                columnNumber: 83
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: `flex items-center gap-3 text-sm font-semibold ${client && !hasAccess ? 'opacity-60' : ''}`,
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "checkbox",
                                        className: "size-5 accent-[#005b25]",
                                        disabled: !client || !hasAccess,
                                        checked: platform && hasAccess,
                                        onChange: (event)=>setPlatform(event.target.checked)
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                        lineNumber: 177,
                                        columnNumber: 120
                                    }, this),
                                    "Liberar acesso à plataforma (Área do Aluno: turmas, ingressos, termos e certificados)"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 177,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-xs text-[var(--muted)]",
                                children: !client ? 'Escolha o cliente primeiro.' : hasAccess ? `Usa o mesmo usuário e senha do cliente${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$ClientsPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["accessLabel"])(client) ? ` (${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$ClientsPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["accessLabel"])(client)})` : ''}. Ele continua podendo comprar ingressos e outros cursos na loja.` : 'Este cliente ainda não tem acesso. Libere em Clientes › Gerenciar acesso (convite por e-mail) e depois marque esta opção.'
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 178,
                                columnNumber: 9
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 176,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                        error: action.error,
                        message: action.message
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 180,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 159,
                columnNumber: 5
            }, this),
            student && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(StudentCourses, {
                data: data,
                student: student
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 182,
                columnNumber: 17
            }, this),
            creating && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$ClientForm$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ClientDialog"], {
                data: data,
                client: creating === 'editar' ? client : undefined,
                initial: creating === 'novo' && student ? {
                    name: student.name,
                    cpf: student.cpf,
                    birthDate: student.birthDate,
                    phone: student.phone,
                    email: student.email,
                    cep: student.cep,
                    address: student.address,
                    number: student.number,
                    complement: student.complement,
                    neighborhood: student.neighborhood,
                    city: student.city,
                    state: student.state
                } : creating === 'novo' && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$validators$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["onlyDigits"])(query).length === 11 ? {
                    cpf: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$validators$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["onlyDigits"])(query)
                } : creating === 'novo' && query ? {
                    name: query
                } : undefined,
                onClose: ()=>setCreating(null),
                onExisting: (id)=>{
                    setCreating(null);
                    choose(id);
                },
                onSaved: (_message, id)=>{
                    setCreating(null);
                    choose(id);
                }
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 183,
                columnNumber: 18
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
        lineNumber: 157,
        columnNumber: 10
    }, this);
}
const paymentLabel = (order)=>!order ? '—' : order.payment ? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$types$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["staffPaymentLabels"][order.payment] : order.total === 0 ? 'Gratuita' : order.method === 'PIX' ? 'Pix (site)' : order.method === 'CARTAO' ? 'Cartão (site)' : 'A definir';
const muted = 'text-xs text-[var(--muted)]';
const channelLabel = {
    ONLINE: 'Online',
    PAPEL: 'Papel',
    PRESENCIAL: 'Na aula'
};
const statusLabel = {
    PAGO: [
        'Paga',
        'ok'
    ],
    PENDENTE: [
        'Aguardando',
        'warn'
    ],
    PROCESSANDO: [
        'Processando',
        'warn'
    ],
    EXPIRADO: [
        'Expirada',
        'bad'
    ],
    CANCELADO: [
        'Cancelada',
        'bad'
    ],
    FALHOU: [
        'Falhou',
        'bad'
    ],
    ESTORNADO: [
        'Estornada',
        'off'
    ]
};
const statusOf = (order)=>statusLabel[(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$catalog$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["orderStatus"])(order)] ?? [
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$catalog$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["orderStatus"])(order),
        'off'
    ];
// Antes → depois só quando os dois existem; senão, o valor que houver.
const change = (before, after)=>before && after ? `${before} → ${after}` : before ?? after ?? '';
function StudentFile({ data, id }) {
    const [tab, setTab] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('geral');
    const enrollment = data.enrollments.find((item)=>item.id === id);
    if (!enrollment) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "grid gap-4",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["appHref"])('/admin/alunos'),
                className: "inline-flex min-h-11 items-center text-sm font-bold text-gaucho-green",
                children: "← Todos os alunos"
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 202,
                columnNumber: 55
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Empty"], {
                children: "Aluno não encontrado."
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 202,
                columnNumber: 199
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
        lineNumber: 202,
        columnNumber: 27
    }, this);
    const group = data.groups.find((item)=>item.id === enrollment.groupId);
    const person = enrollment.participant;
    const acceptance = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$workflow$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["currentAcceptance"])(data, enrollment);
    const tickets = data.tickets.filter((item)=>item.enrollmentId === enrollment.id);
    const paid = tickets.filter((item)=>item.finance === 'PAGO').length;
    const deal = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$courseRules$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["dealSummary"])(data, enrollment);
    const order = data.orders.find((item)=>item.id === enrollment.orderId);
    const present = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$workflow$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["attendanceCount"])(enrollment, 'PRESENTE');
    const situation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$adminPeople$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["situationOf"])(enrollment, group);
    const info = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$pendencies$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["restrictionsOf"])(data, enrollment);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "grid gap-4 sm:gap-5",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["appHref"])('/admin/alunos'),
                className: "inline-flex min-h-11 w-fit items-center text-sm font-bold text-gaucho-green hover:underline",
                children: "← Todos os alunos"
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 214,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["card"]} grid gap-5 p-4 sm:p-6`,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex flex-wrap items-start justify-between gap-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "min-w-0",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                        className: "font-display text-2xl font-black leading-tight sm:text-3xl",
                                        children: person.name
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                        lineNumber: 217,
                                        columnNumber: 34
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "mt-1 text-sm text-[var(--muted)]",
                                        children: [
                                            group ? `${group.title}${group.city ? ` · ${group.city}` : ''}` : 'Turma removida',
                                            " · inscrito em ",
                                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["localDate"])(enrollment.joinedAt)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                        lineNumber: 217,
                                        columnNumber: 127
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 217,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex flex-wrap gap-1.5",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Badge, {
                                        situation: situation
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                        lineNumber: 218,
                                        columnNumber: 49
                                    }, this),
                                    enrollment.status === 'ATIVA' ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chip"]} ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"][info.regular ? 'ok' : info.suspended ? 'bad' : 'warn']}`,
                                        children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$pendencies$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["studentStatusLabels"][info.status]
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                        lineNumber: 218,
                                        columnNumber: 113
                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chip"]} ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"].bad}`,
                                        children: "Inscrição cancelada"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                        lineNumber: 218,
                                        columnNumber: 249
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 218,
                                columnNumber: 9
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 216,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dl", {
                        className: "grid grid-cols-2 gap-2 sm:grid-cols-4",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                                label: "Presenças",
                                value: group ? `${present}/${group.lessons.length}` : '—'
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 221,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                                label: "Termo",
                                value: acceptance ? 'Assinado' : 'Pendente',
                                tone: acceptance ? 'ok' : 'warn'
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 222,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                                label: "Ingressos acertados",
                                value: deal.delivery === 'SEM_COTA' ? '—' : `${deal.settled}/${deal.commitment}`,
                                tone: deal.settlement === 'CONCLUIDO' && deal.linked ? 'ok' : deal.settlement === 'VENCIDO' ? 'bad' : undefined
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 223,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                                label: "Inscrição",
                                value: order ? statusOf(order)[0] : '—',
                                tone: order ? statusOf(order)[1] : undefined
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 224,
                                columnNumber: 9
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 220,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(CourseSwitcher, {
                        data: data,
                        enrollment: enrollment
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 226,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 215,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                role: "tablist",
                "aria-label": "Ficha do aluno",
                className: "flex flex-wrap gap-1 rounded-lg bg-[var(--soft)] p-1 text-sm font-bold",
                children: [
                    [
                        'geral',
                        'Visão geral'
                    ],
                    [
                        'combinado',
                        'Combinado de ingressos'
                    ]
                ].map(([key, label])=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        role: "tab",
                        "aria-selected": tab === key,
                        onClick: ()=>setTab(key),
                        className: `min-h-11 flex-1 basis-40 rounded-md px-3 ${tab === key ? 'bg-[var(--surface)] shadow-sm' : 'text-[var(--muted)]'}`,
                        children: label
                    }, key, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 228,
                        columnNumber: 238
                    }, this))
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 228,
                columnNumber: 5
            }, this),
            tab === 'combinado' ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["card"]} p-4 sm:p-6`,
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$TicketDealView$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DealDetails"], {
                    data: data,
                    enrollment: enrollment
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 229,
                    columnNumber: 70
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 229,
                columnNumber: 28
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid items-start gap-4 sm:gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,26rem)]",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "grid min-w-0 content-start gap-4 sm:gap-5",
                        children: [
                            group && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$StudentStatus$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["StudentSituationCard"], {
                                data: data,
                                enrollment: enrollment,
                                group: group,
                                badges: false
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 231,
                                columnNumber: 19
                            }, this),
                            group && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$StudentStatus$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AttendanceEditor"], {
                                data: data,
                                enrollment: enrollment,
                                group: group
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 232,
                                columnNumber: 19
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Commitment, {
                                data: data,
                                enrollment: enrollment,
                                ticketsCount: tickets.length,
                                paid: paid
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 233,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$SettingsCard$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SettingsCard"], {
                                title: "Pagamentos",
                                children: order ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex flex-wrap items-center justify-between gap-3 text-sm",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                    children: [
                                                        "Inscrição · ",
                                                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["orderCode"])(order.id)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                    lineNumber: 234,
                                                    columnNumber: 131
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: muted,
                                                    children: paymentLabel(order)
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                    lineNumber: 234,
                                                    columnNumber: 171
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                            lineNumber: 234,
                                            columnNumber: 126
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "flex items-center gap-3",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                    className: "tabular-nums",
                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["brl"])(order.total)
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                    lineNumber: 234,
                                                    columnNumber: 265
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chip"]} ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"][statusOf(order)[1]]}`,
                                                    children: statusOf(order)[0]
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                    lineNumber: 234,
                                                    columnNumber: 315
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                            lineNumber: 234,
                                            columnNumber: 223
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                    lineNumber: 234,
                                    columnNumber: 51
                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Empty"], {
                                    children: "Nenhum pagamento vinculado."
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                    lineNumber: 234,
                                    columnNumber: 415
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 234,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$SettingsCard$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SettingsCard"], {
                                title: "Formatura",
                                actions: enrollment.certificate ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chip"]} ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"].ok}`,
                                    children: [
                                        "Certificado em ",
                                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["localDate"])(enrollment.certificate.issuedAt)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                    lineNumber: 235,
                                    columnNumber: 75
                                }, this) : situation === 'FORMADO' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chip"]} ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"].ok}`,
                                    children: "Curso concluído"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                    lineNumber: 235,
                                    columnNumber: 211
                                }, this),
                                children: enrollment.graduation ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dl", {
                                    className: "grid gap-4 text-sm sm:grid-cols-3",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Info, {
                                            label: "Nome no certificado",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                children: enrollment.graduation.certificateName
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                                lineNumber: 235,
                                                columnNumber: 384
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                            lineNumber: 235,
                                            columnNumber: 350
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Info, {
                                            label: "Par ou convidado",
                                            children: enrollment.graduation.partner || '—'
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                            lineNumber: 235,
                                            columnNumber: 437
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Info, {
                                            label: "Padrinhos",
                                            children: [
                                                enrollment.graduation.sponsorOne,
                                                enrollment.graduation.sponsorTwo
                                            ].filter(Boolean).join(' e ') || '—'
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                            lineNumber: 235,
                                            columnNumber: 513
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                    lineNumber: 235,
                                    columnNumber: 300
                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Empty"], {
                                    children: "Dados da formatura ainda não enviados."
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                    lineNumber: 235,
                                    columnNumber: 657
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 235,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Notes, {
                                enrollment: enrollment
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 236,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(History, {
                                data: data,
                                enrollment: enrollment
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 237,
                                columnNumber: 9
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 230,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "grid min-w-0 content-start gap-4 max-lg:order-first sm:gap-5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(PersonalData, {
                                enrollment: enrollment
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 240,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(TermCard, {
                                data: data,
                                enrollment: enrollment
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 241,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Card, {
                                enrollment: enrollment,
                                group: group
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 242,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(SituationForm, {
                                enrollment: enrollment,
                                situation: situation
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 243,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(AccessPanel, {
                                enrollment: enrollment
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 244,
                                columnNumber: 9
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 239,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 229,
                columnNumber: 134
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
        lineNumber: 213,
        columnNumber: 10
    }, this);
}
// Os cursos da mesma pessoa (cadastro do aluno ou CPF): o que está em andamento primeiro, depois os já realizados.
function CourseSwitcher({ data, enrollment }) {
    const cpf = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$validators$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["onlyDigits"])(enrollment.participant.cpf);
    const mine = (item)=>item.id === enrollment.id || (enrollment.studentId ? item.studentId === enrollment.studentId : false) || cpf.length === 11 && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$validators$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["onlyDigits"])(item.participant.cpf) === cpf;
    const rows = data.enrollments.filter(mine).map((item)=>{
        const group = data.groups.find((entry)=>entry.id === item.groupId);
        const situation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$adminPeople$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["situationOf"])(item, group);
        const current = item.status === 'ATIVA' && ![
            'FORMADO',
            'DESISTENTE',
            'TRANSFERIDO'
        ].includes(situation);
        return {
            item,
            group,
            situation,
            current
        };
    }).sort((a, b)=>Number(b.current) - Number(a.current) || b.item.joinedAt.localeCompare(a.item.joinedAt));
    const ongoing = rows.filter((row)=>row.current);
    const past = rows.filter((row)=>!row.current);
    const link = ({ item, group, situation })=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
            href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["appHref"])(`/admin/alunos/${item.id}`),
            "aria-current": item.id === enrollment.id ? 'page' : undefined,
            className: `flex min-h-11 min-w-0 items-center justify-between gap-3 rounded-xl border px-3 py-2 text-sm ${item.id === enrollment.id ? 'border-gaucho-green bg-green-50/60 ring-1 ring-gaucho-green' : 'border-[var(--line)] hover:border-gaucho-green'}`,
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    className: "min-w-0",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                            className: "block truncate",
                            children: group?.title ?? 'Turma removida'
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 260,
                            columnNumber: 31
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: muted,
                            children: [
                                group?.city ? `${group.city} · ` : '',
                                (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["localDate"])(item.joinedAt)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 260,
                            columnNumber: 99
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 260,
                    columnNumber: 5
                }, this),
                item.status === 'CANCELADA' ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chip"]} ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"].off}`,
                    children: "Cancelada"
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 261,
                    columnNumber: 36
                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Badge, {
                    situation: situation
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 261,
                    columnNumber: 96
                }, this)
            ]
        }, item.id, true, {
            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
            lineNumber: 258,
            columnNumber: 69
        }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "grid gap-3 border-t border-[var(--line)] pt-4 sm:grid-cols-2",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid content-start gap-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-xs font-bold uppercase tracking-wider text-[var(--muted)]",
                        children: "Curso em andamento"
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 264,
                        columnNumber: 47
                    }, this),
                    ongoing.length ? ongoing.map(link) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "rounded-xl border border-dashed border-[var(--line)] p-3 text-sm text-[var(--muted)]",
                        children: [
                            "Nenhum curso em andamento. ",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["appHref"])('/admin/inscricoes'),
                                className: "font-bold text-gaucho-green hover:underline",
                                children: "Fazer nova inscrição"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 264,
                                columnNumber: 312
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 264,
                        columnNumber: 185
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 264,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid content-start gap-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-xs font-bold uppercase tracking-wider text-[var(--muted)]",
                        children: "Cursos realizados"
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 265,
                        columnNumber: 47
                    }, this),
                    past.length ? past.map(link) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "rounded-xl border border-dashed border-[var(--line)] p-3 text-sm text-[var(--muted)]",
                        children: "Nenhum curso concluído ainda."
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 265,
                        columnNumber: 178
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 265,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
        lineNumber: 263,
        columnNumber: 10
    }, this);
}
function Info({ label, children, wide = false }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: `min-w-0 ${wide ? 'sm:col-span-2' : ''}`,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                className: muted,
                children: label
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 270,
                columnNumber: 68
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                className: "mt-0.5 break-words",
                children: children
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 270,
                columnNumber: 102
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
        lineNumber: 270,
        columnNumber: 10
    }, this);
}
function PersonalData({ enrollment }) {
    const [showCpf, setShowCpf] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const person = enrollment.participant;
    const address = [
        [
            person.address,
            person.number
        ].filter(Boolean).join(', '),
        person.complement,
        person.neighborhood,
        [
            person.city,
            person.state
        ].filter(Boolean).join('/')
    ].filter(Boolean).join(' · ');
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$SettingsCard$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SettingsCard"], {
        title: "Dados cadastrais",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dl", {
            className: "grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Info, {
                    label: "CPF",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "flex items-center gap-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "tabular-nums",
                                children: showCpf ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$validators$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatCpf"])(person.cpf) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["maskCpf"])(person.cpf)
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 278,
                                columnNumber: 65
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                className: "text-xs font-bold text-gaucho-green hover:underline",
                                onClick: ()=>setShowCpf((value)=>!value),
                                children: showCpf ? 'Ocultar' : 'Mostrar'
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                lineNumber: 278,
                                columnNumber: 158
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 278,
                        columnNumber: 23
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 278,
                    columnNumber: 5
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Info, {
                    label: "WhatsApp",
                    children: person.phone ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                        className: "font-bold text-gaucho-green hover:underline",
                        href: `https://wa.me/55${digits(person.phone)}`,
                        target: "_blank",
                        rel: "noreferrer",
                        children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatPhone"])(person.phone)
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 279,
                        columnNumber: 44
                    }, this) : '—'
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 279,
                    columnNumber: 5
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Info, {
                    label: "E-mail",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "break-all",
                        children: person.email || '—'
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 280,
                        columnNumber: 26
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 280,
                    columnNumber: 5
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Info, {
                    label: "Par",
                    children: person.partner || 'Sem par informado'
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 281,
                    columnNumber: 5
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Info, {
                    label: "Endereço",
                    wide: true,
                    children: address || '—'
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 282,
                    columnNumber: 5
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
            lineNumber: 277,
            columnNumber: 49
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
        lineNumber: 277,
        columnNumber: 10
    }, this);
}
function TermCard({ data, enrollment }) {
    const [collecting, setCollecting] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const acceptance = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$workflow$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["currentAcceptance"])(data, enrollment);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$SettingsCard$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SettingsCard"], {
        title: "Termo de compromisso",
        actions: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
            className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chip"]} ${acceptance ? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"].ok : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"].warn}`,
            children: acceptance ? `Assinado · ${channelLabel[acceptance.channel ?? 'ONLINE']}` : enrollment.terms.length ? 'Versão nova pendente' : 'Pendente'
        }, void 0, false, {
            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
            lineNumber: 289,
            columnNumber: 62
        }, this),
        footer: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PrintLink"], {
                    compact: true,
                    href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["docHref"])('termo', {
                        id: enrollment.id
                    }),
                    label: acceptance ? 'Ver termo' : 'Gerar termo'
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 290,
                    columnNumber: 15
                }, this),
                !acceptance && enrollment.status === 'ATIVA' && data.terms.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    type: "button",
                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                    onClick: ()=>setCollecting(true),
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faSignature"],
                            "aria-hidden": "true"
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 290,
                            columnNumber: 282
                        }, this),
                        "Coletar assinatura"
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 290,
                    columnNumber: 206
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
            lineNumber: 290,
            columnNumber: 13
        }, this),
        children: [
            acceptance ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dl", {
                className: "grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Info, {
                        label: "Versão",
                        children: acceptance.version
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 291,
                        columnNumber: 99
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Info, {
                        label: "Assinado em",
                        children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["localDate"])(acceptance.signedAt)
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 291,
                        columnNumber: 147
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Info, {
                        label: "Por",
                        children: [
                            acceptance.signer,
                            acceptance.registeredBy ? ` · registrado por ${acceptance.registeredBy}` : ''
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 291,
                        columnNumber: 212
                    }, this),
                    acceptance.document?.code && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Info, {
                        label: "Código",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "font-mono text-xs",
                            children: acceptance.document.code
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 291,
                            columnNumber: 386
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 291,
                        columnNumber: 365
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 291,
                columnNumber: 19
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "rounded-lg border border-amber-300/60 bg-amber-50 p-3 text-sm font-semibold text-amber-900",
                children: "Termo ainda não assinado. Os ingressos podem ser entregues mesmo assim."
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 292,
                columnNumber: 9
            }, this),
            enrollment.terms.length > 1 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: `mt-3 ${muted}`,
                children: [
                    enrollment.terms.length,
                    " aceites registrados no histórico."
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 293,
                columnNumber: 37
            }, this),
            collecting && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$InPersonTermDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["InPersonTermDialog"], {
                data: data,
                enrollment: enrollment,
                onClose: ()=>setCollecting(false)
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 294,
                columnNumber: 20
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
        lineNumber: 289,
        columnNumber: 10
    }, this);
}
// Carteirinha: QR da matrícula (o mesmo da chamada, sem CPF), com o crachá para imprimir.
function Card({ enrollment, group }) {
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    const [src, setSrc] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const qr = enrollment.qr;
    const badge = enrollment.badges?.at(-1);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (qr) __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$qrcode$2f$lib$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"].toDataURL(qr, {
            width: 320,
            margin: 1
        }).then(setSrc).catch(()=>setSrc(''));
    }, [
        qr
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$SettingsCard$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SettingsCard"], {
        title: "Carteirinha",
        subtitle: "QR da matrícula, o mesmo da chamada. Sem CPF.",
        bodyClassName: "grid gap-4",
        footer: qr && group && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    type: "button",
                    className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"]} flex-1`,
                    disabled: action.busy,
                    onClick: ()=>void action.run(async ()=>{
                            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$BadgesPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["printIssued"])([
                                enrollment.id
                            ]);
                        }, 'Crachá enviado para impressão.'),
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faPrint"],
                            "aria-hidden": "true"
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 306,
                            columnNumber: 224
                        }, this),
                        badge ? 'Imprimir de novo' : 'Imprimir crachá'
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 306,
                    columnNumber: 30
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    className: `${muted} flex-1`,
                    children: badge ? `Último em ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["localDate"])(badge.at)} · ${badge.by}` : 'Crachá ainda não impresso.'
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 306,
                    columnNumber: 334
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
            lineNumber: 306,
            columnNumber: 28
        }, this),
        children: !qr ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
            className: "text-sm text-[var(--muted)]",
            children: "Esta inscrição ainda não tem QR."
        }, void 0, false, {
            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
            lineNumber: 307,
            columnNumber: 12
        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "mx-auto grid w-full max-w-[15rem] justify-items-center gap-2 rounded-2xl border border-[var(--line)] bg-white p-4 text-center text-gaucho-ink shadow-[var(--shadow-sm)]",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "text-[10px] font-bold uppercase tracking-[0.18em] text-gaucho-green",
                            children: "Curso de Danças · Coração Gaúcho"
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 309,
                            columnNumber: 9
                        }, this),
                        src ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$image$2d$component$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__Image__as__default$3e$__["default"], {
                            src: src,
                            alt: `QR da carteirinha de ${enrollment.participant.name}`,
                            width: 160,
                            height: 160,
                            unoptimized: true,
                            className: "size-40"
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 310,
                            columnNumber: 16
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "size-40 animate-pulse rounded-lg bg-[var(--soft)]"
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 310,
                            columnNumber: 155
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "font-display text-base font-black leading-tight",
                            children: enrollment.participant.name
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 311,
                            columnNumber: 9
                        }, this),
                        group && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "text-xs text-gaucho-ink/60",
                            children: [
                                group.title,
                                group.city ? ` · ${group.city}` : ''
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 312,
                            columnNumber: 19
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 308,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "break-all text-center font-mono text-[11px] text-[var(--muted)]",
                    children: qr
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 314,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                    ...action
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 315,
                    columnNumber: 7
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
            lineNumber: 307,
            columnNumber: 94
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
        lineNumber: 305,
        columnNumber: 10
    }, this);
}
function Commitment({ data, enrollment, ticketsCount, paid }) {
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    const group = data.groups.find((item)=>item.id === enrollment.groupId);
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$adminPeople$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["commitmentOf"])(group, enrollment);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$SettingsCard$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SettingsCard"], {
        title: "Ingressos e compromisso",
        subtitle: `Padrão da turma: ${group?.rules.quotaSize ?? 0}. O ajuste vale só para este aluno; o par mantém o próprio compromisso.`,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "grid gap-4",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dl", {
                    className: "grid grid-cols-3 gap-2",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                            label: "Compromisso",
                            value: value
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 325,
                            columnNumber: 44
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                            label: "Atribuídos",
                            value: ticketsCount
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 325,
                            columnNumber: 86
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                            label: "Pagos",
                            value: paid,
                            tone: ticketsCount && paid >= value ? 'ok' : undefined
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 325,
                            columnNumber: 134
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 325,
                    columnNumber: 5
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                    className: "grid gap-3 sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:items-end",
                    onSubmit: (event)=>{
                        event.preventDefault();
                        const form = event.currentTarget;
                        const fields = new FormData(form);
                        void action.run(async ()=>{
                            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$adminPeople$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adjustCommitment"])(enrollment.id, Number(fields.get('value')), String(fields.get('reason')));
                            form.reset();
                        }, 'Compromisso ajustado.');
                    },
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Field"], {
                            name: "value",
                            label: "Novo compromisso",
                            type: "number",
                            min: 0,
                            max: 200,
                            defaultValue: value,
                            required: true
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 327,
                            columnNumber: 7
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Field"], {
                            name: "reason",
                            label: "Motivo interno (o aluno não vê)",
                            required: true,
                            minLength: 3
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 328,
                            columnNumber: 7
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"],
                            disabled: action.busy,
                            children: "Ajustar"
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 329,
                            columnNumber: 7
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 326,
                    columnNumber: 5
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                    ...action
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 331,
                    columnNumber: 5
                }, this),
                enrollment.commitmentHistory?.length ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                    className: "divide-y divide-[var(--line)] text-sm",
                    children: enrollment.commitmentHistory.map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                            className: "py-2.5",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "tabular-nums",
                                    children: [
                                        item.before,
                                        " → ",
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                            children: item.after
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                            lineNumber: 332,
                                            columnNumber: 225
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                    lineNumber: 332,
                                    columnNumber: 178
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: `block ${muted}`,
                                    children: [
                                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["localDate"])(item.at),
                                        " · ",
                                        item.actor,
                                        " · ",
                                        item.reason
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                    lineNumber: 332,
                                    columnNumber: 251
                                }, this)
                            ]
                        }, item.at, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 332,
                            columnNumber: 141
                        }, this))
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 332,
                    columnNumber: 45
                }, this) : null
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
            lineNumber: 324,
            columnNumber: 188
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
        lineNumber: 324,
        columnNumber: 10
    }, this);
}
function SituationForm({ enrollment, situation }) {
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$SettingsCard$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SettingsCard"], {
        title: "Situação no curso",
        subtitle: enrollment.situation ? 'Definida pela equipe.' : 'Automática: inscrito, ativo depois da 1ª presença e formado quando todas as aulas da turma forem encerradas.',
        actions: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Badge, {
            situation: situation
        }, void 0, false, {
            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
            lineNumber: 338,
            columnNumber: 230
        }, this),
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
            className: "grid gap-3",
            onSubmit: (event)=>{
                event.preventDefault();
                const form = event.currentTarget;
                const fields = new FormData(form);
                void action.run(async ()=>{
                    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$adminPeople$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["setSituation"])(enrollment.id, fields.get('situation'), String(fields.get('reason')));
                    form.reset();
                }, 'Situação atualizada.');
            },
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                            className: "grid min-w-0 gap-1.5 text-sm font-semibold",
                            children: [
                                "Mudar para",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                                    name: "situation",
                                    defaultValue: situation,
                                    children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$types$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["situations"].map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: item,
                                            children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$adminPeople$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["situationLabels"][item]
                                        }, item, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                            lineNumber: 341,
                                            columnNumber: 178
                                        }, this))
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                    lineNumber: 341,
                                    columnNumber: 81
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 341,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Field"], {
                            name: "reason",
                            label: "Motivo",
                            required: true,
                            minLength: 3
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 342,
                            columnNumber: 9
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 340,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"]} w-full sm:w-fit`,
                    disabled: action.busy,
                    children: "Salvar situação"
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 344,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                    ...action
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 345,
                    columnNumber: 7
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
            lineNumber: 339,
            columnNumber: 5
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
        lineNumber: 338,
        columnNumber: 10
    }, this);
}
function Notes({ enrollment }) {
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$SettingsCard$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SettingsCard"], {
        title: "Notas de acompanhamento",
        subtitle: "Visíveis só para a equipe.",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "grid gap-4",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                    className: "grid gap-3",
                    onSubmit: (event)=>{
                        event.preventDefault();
                        const form = event.currentTarget;
                        const fields = new FormData(form);
                        void action.run(async ()=>{
                            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$adminPeople$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["addNote"])(enrollment.id, String(fields.get('note')));
                            form.reset();
                        }, 'Nota registrada.');
                    },
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                            className: "grid gap-1.5 text-sm font-semibold",
                            children: [
                                "Nova nota",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                                    name: "note",
                                    rows: 3,
                                    required: true,
                                    minLength: 2,
                                    maxLength: 1000
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                    lineNumber: 354,
                                    columnNumber: 70
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 354,
                            columnNumber: 7
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"]} w-fit`,
                            disabled: action.busy,
                            children: "Adicionar nota"
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 355,
                            columnNumber: 7
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                            ...action
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 356,
                            columnNumber: 7
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 353,
                    columnNumber: 5
                }, this),
                enrollment.notes?.length ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                    className: "divide-y divide-[var(--line)] border-t border-[var(--line)] text-sm",
                    children: enrollment.notes.map((note)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                            className: "py-2.5",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "whitespace-pre-line",
                                    children: note.text
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                    lineNumber: 358,
                                    columnNumber: 184
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: `mt-0.5 ${muted}`,
                                    children: [
                                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["localDate"])(note.at),
                                        " · ",
                                        note.actor
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                    lineNumber: 358,
                                    columnNumber: 234
                                }, this)
                            ]
                        }, note.id, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 358,
                            columnNumber: 147
                        }, this))
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 358,
                    columnNumber: 33
                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: muted,
                    children: "Nenhuma nota ainda."
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 358,
                    columnNumber: 321
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
            lineNumber: 352,
            columnNumber: 94
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
        lineNumber: 352,
        columnNumber: 10
    }, this);
}
function AccessPanel({ enrollment }) {
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    const [code, setCode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$SettingsCard$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SettingsCard"], {
        title: "Acesso à Central do Aluno",
        actions: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
            className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chip"]} ${enrollment.accountId ? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"].ok : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"].off}`,
            children: enrollment.accountId ? 'Conta vinculada' : 'Sem conta'
        }, void 0, false, {
            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
            lineNumber: 365,
            columnNumber: 67
        }, this),
        children: enrollment.accountId ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
            className: "text-sm text-[var(--muted)]",
            children: "O aluno acessa a Central com o próprio login."
        }, void 0, false, {
            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
            lineNumber: 366,
            columnNumber: 29
        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "grid gap-3",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "text-sm",
                    children: "Esta inscrição ainda não está ligada a uma conta. Gere um convite de vínculo para enviar ao aluno."
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 367,
                    columnNumber: 7
                }, this),
                enrollment.status === 'ATIVA' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"]} w-fit`,
                    disabled: action.busy,
                    onClick: ()=>void action.run(async ()=>setCode(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$workflow$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["issueClaim"])(enrollment.id))),
                    children: "Gerar convite de vínculo"
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 368,
                    columnNumber: 41
                }, this),
                code && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "break-all rounded-lg bg-[var(--soft)] p-3 font-mono text-sm font-bold",
                    children: [
                        "Convite: ",
                        code
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 369,
                    columnNumber: 16
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                    ...action
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 370,
                    columnNumber: 7
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
            lineNumber: 366,
            columnNumber: 124
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
        lineNumber: 365,
        columnNumber: 10
    }, this);
}
function History({ data, enrollment }) {
    const [all, setAll] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const history = data.audit.filter((item)=>item.target === enrollment.id);
    const shown = all ? history.slice(0, 100) : history.slice(0, 8);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$SettingsCard$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SettingsCard"], {
        title: "Histórico",
        subtitle: "Alterações feitas nesta inscrição, da mais recente para a mais antiga.",
        footer: history.length > shown.length && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
            type: "button",
            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
            onClick: ()=>setAll(true),
            children: [
                "Mostrar todo o histórico (",
                history.length,
                ")"
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
            lineNumber: 379,
            columnNumber: 165
        }, this),
        children: history.length ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ol", {
            className: "grid gap-0",
            children: shown.map((item)=>{
                const detail = change(item.before, item.after);
                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                    className: "relative border-l-2 border-[var(--line)] pb-4 pl-4 last:pb-0",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            "aria-hidden": true,
                            className: "absolute -left-[5px] top-1.5 size-2 rounded-full bg-gaucho-green"
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 381,
                            columnNumber: 7
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "flex flex-wrap items-baseline justify-between gap-x-3 text-sm",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                    children: item.action
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                    lineNumber: 382,
                                    columnNumber: 84
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("time", {
                                    className: `${muted} tabular-nums`,
                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["localDate"])(item.at)
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                                    lineNumber: 382,
                                    columnNumber: 104
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 382,
                            columnNumber: 7
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: `mt-0.5 ${muted}`,
                            children: [
                                item.actor,
                                detail ? ` · ${detail}` : '',
                                item.reason ? ` · motivo: ${item.reason}` : ''
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                            lineNumber: 383,
                            columnNumber: 7
                        }, this)
                    ]
                }, item.id, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                    lineNumber: 380,
                    columnNumber: 126
                }, this);
            })
        }, void 0, false, {
            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
            lineNumber: 380,
            columnNumber: 23
        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Empty"], {
            children: "Sem alterações registradas."
        }, void 0, false, {
            fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
            lineNumber: 384,
            columnNumber: 23
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
        lineNumber: 379,
        columnNumber: 10
    }, this);
}
// No cadastro do aluno: para cada inscrição ativa, a situação (pendências, ingressos, crachá, reativar e bloquear) e a presença.
function StudentCourses({ data, student }) {
    const enrollments = data.enrollments.filter((item)=>item.studentId === student.id && item.status === 'ATIVA');
    if (!enrollments.length) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
        className: "mt-5 rounded-xl border border-[var(--line)] p-4 text-sm text-[var(--muted)]",
        children: "Sem inscrição ativa: pendências, presença e ingressos aparecem quando o aluno estiver inscrito numa turma."
    }, void 0, false, {
        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
        lineNumber: 391,
        columnNumber: 35
    }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "mt-6 grid gap-4",
        children: enrollments.map((enrollment)=>{
            const group = data.groups.find((item)=>item.id === enrollment.groupId);
            return group && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: "grid gap-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                        className: "font-display text-lg font-black",
                        children: [
                            group.title,
                            group.city ? ` · ${group.city}` : ''
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 393,
                        columnNumber: 5
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$StudentStatus$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["StudentSituationCard"], {
                        data: data,
                        enrollment: enrollment,
                        group: group
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 394,
                        columnNumber: 5
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$StudentStatus$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AttendanceEditor"], {
                        data: data,
                        enrollment: enrollment,
                        group: group
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                        lineNumber: 395,
                        columnNumber: 5
                    }, this)
                ]
            }, enrollment.id, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
                lineNumber: 392,
                columnNumber: 164
            }, this);
        })
    }, void 0, false, {
        fileName: "[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx",
        lineNumber: 392,
        columnNumber: 10
    }, this);
}
})];

//# sourceMappingURL=src_app_%28admin%29_admin__components_StudentsPanel_tsx_0xf7_kegu38a-._.js.map