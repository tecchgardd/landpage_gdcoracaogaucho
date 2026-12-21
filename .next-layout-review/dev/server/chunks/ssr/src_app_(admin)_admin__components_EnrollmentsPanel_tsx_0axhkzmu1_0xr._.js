module.exports=["[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "EnrollmentsPanel",
    ()=>EnrollmentsPanel,
    "paymentMessage",
    ()=>paymentMessage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/utils/hosts.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$course$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/course.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/react-fontawesome/index.es.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$brands$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/free-brands-svg-icons/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/free-solid-svg-icons/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/local/LocalUi.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$adminPeople$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/adminPeople.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$catalog$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/catalog.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$commerce$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/commerce.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$workflow$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/workflow.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$messages$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/messages.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$site$2f$siteContent$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/site/siteContent.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$welcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/welcome.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$types$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/types.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$search$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/search.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$AdminDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/AdminDialog.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$PaymentLinkButton$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/PaymentLinkButton.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$BulkImportDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/BulkImportDialog.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$messages$2f$SendMessageLink$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/messages/SendMessageLink.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/CourseKit.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$StudentsPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/StudentsPanel.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$ClientsPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/ClientsPanel.tsx [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$ClientForm$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/ClientForm.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$TicketDealView$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/TicketDealView.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$AccessInviteButton$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/AccessInviteButton.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CancelEnrollmentDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/CancelEnrollmentDialog.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourtesyDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/CourtesyDialog.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$RowMenu$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/RowMenu.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$courseRules$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/courseRules.ts [app-ssr] (ecmascript)");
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
// Pedido pago com a inscrição cancelada pela equipe: a linha mostra o cancelamento, não "Confirmada".
const rowStatus = (order, enrollment)=>enrollment?.status === 'CANCELADA' && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$catalog$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["orderStatus"])(order) === 'PAGO' ? 'INSCRICAO_CANCELADA' : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$catalog$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["orderStatus"])(order);
const labels = {
    INSCRICAO_CANCELADA: 'Inscrição cancelada',
    PAGO: 'Confirmada',
    PENDENTE: 'Aguardando pagamento',
    EXPIRADO: 'Expirada',
    FALHOU: 'Pagamento falhou',
    CANCELADO: 'Cancelada',
    ESTORNADO: 'Estornada'
};
const statusTone = {
    INSCRICAO_CANCELADA: 'off',
    PAGO: 'ok',
    PENDENTE: 'warn',
    EXPIRADO: 'off',
    FALHOU: 'bad',
    CANCELADO: 'off',
    ESTORNADO: 'bad'
};
const payIcons = {
    PIX: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$brands$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faPix"],
    DEBITO: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faCreditCard"],
    CREDITO: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faCreditCard"],
    DINHEIRO: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faMoneyBill"],
    TRANSFERENCIA: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faMoneyBill"],
    CORTESIA: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faGift"]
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
        'data',
        'Data'
    ],
    [
        'pagamento',
        'Pagamento'
    ],
    [
        'situacao',
        'Situação'
    ],
    [
        'ingressos',
        'Ingressos'
    ],
    [
        'compromisso',
        'Compromisso'
    ],
    [
        'valor',
        'Valor'
    ]
];
// Uma linha por pessoa inscrita: inscrições do site e da equipe, confirmadas ou aguardando pagamento.
function rowsOf(data) {
    return data.orders.filter((order)=>order.participants?.length && order.items[0]?.itemType === 'DANCE').flatMap((order)=>order.participants.map((person, index)=>({
                key: `${order.id}-${index}`,
                order,
                person,
                enrollment: data.enrollments.find((item)=>item.orderId === order.id && item.participant.cpf === person.cpf),
                group: data.groups.find((item)=>item.id === order.items[0].eventId)
            }))).sort((a, b)=>Date.parse(b.order.createdAt) - Date.parse(a.order.createdAt));
}
function paymentMessage(data, order) {
    const person = order.participants?.[0];
    const company = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$site$2f$siteContent$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["mergeCompany"])(data.company);
    const hasAccount = !order.accountId.startsWith('equipe:');
    // Link do Asaas gerado: fatura pública (Pix ou cartão), sem precisar entrar na conta.
    const invoice = order.gateway?.provider === 'ASAAS' ? order.gateway.invoiceUrl : '';
    const how = invoice ? `Pague por Pix ou cartão neste link: ${invoice}` : hasAccount ? `Pague pelo link (entre com seu usuário): ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["absoluteUrl"])(`/checkout/local/${order.id}`, (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["siteUrl"])())}` : `Pague por Pix${company.pixKey ? ` (chave ${company.pixKey})` : ''} ou com a equipe na aula e envie o comprovante por aqui.`;
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$messages$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["renderMessage"])(data, 'cobranca-inscricao', {
        nome: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["firstName"])(person?.name ?? ''),
        turma: order.items[0]?.name ?? 'turma',
        pedido: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["orderCode"])(order.id),
        valor: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["brl"])(order.total),
        como_pagar: how,
        validade: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["localDate"])(order.expiresAt)
    });
}
function EnrollmentsPanel({ data }) {
    const [query, setQuery] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [groupId, setGroupId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    const [filter, setFilter] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('todas');
    const [creating, setCreating] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [importing, setImporting] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [notice, setNotice] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [linkError, setLinkError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [done, setDone] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [editing, setEditing] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [canceling, setCanceling] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [deal, setDeal] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [courtesyFor, setCourtesyFor] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const all = rowsOf(data);
    const { sort, sortBy, choose } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useSort"])('data', true);
    const dealOf = deal ? data.enrollments.find((item)=>item.id === deal) : undefined;
    const term = query.trim();
    const rows = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sortRows"])(all.filter((row)=>(!groupId || row.group?.id === groupId) && (filter === 'todas' || rowStatus(row.order, row.enrollment) === filter) && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$search$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["personMatches"])(query, {
            ...row.person,
            code: row.enrollment?.qr ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["orderCode"])(row.order.id)
        })), sort, (row, key)=>{
        const summary = key === 'ingressos' || key === 'compromisso' ? row.enrollment ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$courseRules$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["dealSummary"])(data, row.enrollment) : undefined : undefined;
        const status = rowStatus(row.order, row.enrollment);
        return ({
            aluno: row.person.name,
            turma: row.group?.title,
            data: Date.parse(row.order.createdAt),
            pagamento: status === 'PENDENTE' ? 'Link de pagamento' : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$StudentsPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["paymentLabel"])(row.order),
            situacao: labels[status],
            ingressos: summary && summary.delivery !== 'SEM_COTA' ? summary.received : null,
            compromisso: summary && summary.delivery !== 'SEM_COTA' && summary.commitment ? summary.settled / summary.commitment : null,
            valor: row.order.total / (row.order.participants?.length || 1)
        })[key];
    }, (a, b)=>a.person.name.localeCompare(b.person.name, 'pt-BR'));
    const pending = all.filter((row)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$catalog$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["orderStatus"])(row.order) === 'PENDENTE').length;
    const editRow = editing ? all.find((row)=>row.key === editing) : undefined;
    const cancelRow = canceling ? all.find((row)=>row.key === canceling) : undefined;
    const doneOrder = done ? data.orders.find((item)=>item.id === done.orderId) : undefined;
    const doneEnrollment = done?.enrollmentId ? data.enrollments.find((item)=>item.id === done.enrollmentId) : undefined;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "grid gap-4",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["card"]} grid gap-3 p-3 sm:p-4`,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex flex-wrap items-center justify-between gap-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                role: "tablist",
                                "aria-label": "Situação",
                                className: "grid grid-cols-3 rounded-lg bg-[var(--soft)] p-1 text-sm font-bold max-sm:w-full",
                                children: [
                                    [
                                        'todas',
                                        'Todas',
                                        all.length
                                    ],
                                    [
                                        'PAGO',
                                        'Confirmadas',
                                        all.length - pending
                                    ],
                                    [
                                        'PENDENTE',
                                        'A pagar',
                                        pending
                                    ]
                                ].map(([key, label, count])=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        role: "tab",
                                        "aria-selected": filter === key,
                                        onClick: ()=>setFilter(key),
                                        className: `rounded-md px-3 py-2 ${filter === key ? 'bg-[var(--surface)] shadow-sm' : 'text-[var(--muted)]'}`,
                                        children: [
                                            label,
                                            " ",
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "tabular-nums opacity-60",
                                                children: count
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                lineNumber: 95,
                                                columnNumber: 374
                                            }, this)
                                        ]
                                    }, key, true, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                        lineNumber: 95,
                                        columnNumber: 164
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                lineNumber: 94,
                                columnNumber: 7
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex flex-wrap gap-2 max-sm:w-full",
                                children: [
                                    filter === 'PENDENTE' ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$messages$2f$SendMessageLink$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SendMessageLink"], {
                                        data: data,
                                        subject: "PEDIDO",
                                        category: "INSCRICOES",
                                        reason: "Pagamento pendente",
                                        ids: rows.map((row)=>`p:${row.order.id}`),
                                        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"]} whitespace-nowrap max-sm:flex-1 gap-2`
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                        lineNumber: 98,
                                        columnNumber: 32
                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$messages$2f$SendMessageLink$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SendMessageLink"], {
                                        data: data,
                                        category: "INSCRICOES",
                                        ids: rows.flatMap((row)=>row.enrollment ? [
                                                `i:${row.enrollment.id}`
                                            ] : []),
                                        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"]} whitespace-nowrap max-sm:flex-1 gap-2`
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                        lineNumber: 99,
                                        columnNumber: 11
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"]} whitespace-nowrap max-sm:flex-1`,
                                        onClick: ()=>{
                                            setDone(null);
                                            setNotice('');
                                            setImporting(true);
                                        },
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faFileCsv"],
                                                className: "mr-2",
                                                "aria-hidden": "true"
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                lineNumber: 100,
                                                columnNumber: 158
                                            }, this),
                                            "Importar CSV"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                        lineNumber: 100,
                                        columnNumber: 7
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"]} whitespace-nowrap max-sm:basis-full`,
                                        onClick: ()=>{
                                            setDone(null);
                                            setNotice('');
                                            setCreating(true);
                                        },
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faPlus"],
                                                className: "mr-2",
                                                "aria-hidden": "true"
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                lineNumber: 101,
                                                columnNumber: 159
                                            }, this),
                                            "Nova inscrição"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                        lineNumber: 101,
                                        columnNumber: 7
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                lineNumber: 97,
                                columnNumber: 7
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                        lineNumber: 93,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FilterBar"], {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Search"], {
                                value: query,
                                onChange: setQuery,
                                label: "Buscar inscrição",
                                placeholder: "Nome, CPF, telefone, e-mail ou código"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                lineNumber: 105,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FilterSelect"], {
                                label: "Turma",
                                value: groupId,
                                onChange: (value)=>setGroupId(Number(value)),
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: 0,
                                        children: "Todas as turmas"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                        lineNumber: 106,
                                        columnNumber: 99
                                    }, this),
                                    data.groups.map((group)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: group.id,
                                            children: [
                                                group.title,
                                                " · ",
                                                group.city
                                            ]
                                        }, group.id, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 106,
                                            columnNumber: 167
                                        }, this))
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                lineNumber: 106,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SortSelect"], {
                                columns: sortColumns,
                                sort: sort,
                                onChange: choose
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                lineNumber: 107,
                                columnNumber: 9
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                        lineNumber: 104,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                lineNumber: 92,
                columnNumber: 5
            }, this),
            notice && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                message: notice
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                lineNumber: 110,
                columnNumber: 16
            }, this),
            linkError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                error: linkError
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                lineNumber: 111,
                columnNumber: 19
            }, this),
            importing && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$BulkImportDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["BulkImportDialog"], {
                data: data,
                kind: "inscricoes",
                onClose: ()=>setImporting(false),
                onDone: (message)=>{
                    setImporting(false);
                    setNotice(message);
                }
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                lineNumber: 112,
                columnNumber: 19
            }, this),
            doneOrder && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                role: "status",
                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["card"]} grid gap-3 border-gaucho-green/30 p-4 sm:p-5`,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "flex items-start gap-2 font-bold text-gaucho-green",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faCircleCheck"],
                                className: "mt-1",
                                "aria-hidden": "true"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                lineNumber: 115,
                                columnNumber: 73
                            }, this),
                            doneEnrollment ? `${doneEnrollment.participant.name} inscrito em ${doneOrder.items[0]?.name}. Pagamento registrado.` : `Inscrição de ${doneOrder.participants?.[0]?.name} reservada. Envie o link de pagamento; a matrícula é confirmada na baixa em Financeiro.`
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                        lineNumber: 115,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex flex-wrap items-center gap-2",
                        children: doneEnrollment ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PrintLink"], {
                                    href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["docHref"])('ficha', {
                                        id: doneEnrollment.id
                                    }),
                                    label: "Ficha de inscrição"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 117,
                                    columnNumber: 29
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SendButtons"], {
                                    phone: doneEnrollment.participant.phone,
                                    email: doneEnrollment.participant.email,
                                    ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$welcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["enrollmentWelcome"])(data, doneEnrollment),
                                    target: {
                                        enrollmentId: doneEnrollment.id
                                    }
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 117,
                                    columnNumber: 120
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PrintLink"], {
                                    href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["docHref"])('recibo', {
                                        id: doneOrder.id
                                    }),
                                    label: "Recibo"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 117,
                                    columnNumber: 307
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                            lineNumber: 117,
                            columnNumber: 27
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$PaymentLinkButton$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PaymentLinkButton"], {
                                    order: doneOrder,
                                    onError: setLinkError
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 118,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SendButtons"], {
                                    phone: doneOrder.participants?.[0]?.phone,
                                    email: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$course$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["orderMessageEmail"])(data, doneOrder),
                                    ...paymentMessage(data, doneOrder),
                                    target: {
                                        orderId: doneOrder.id
                                    }
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 118,
                                    columnNumber: 77
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                            lineNumber: 118,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                        lineNumber: 116,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                lineNumber: 114,
                columnNumber: 19
            }, this),
            rows.length ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["card"]} overflow-x-auto p-3 sm:p-0`,
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                    "aria-label": "Inscrições",
                    className: "cg-mobile-table w-full min-w-[66rem] text-sm",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["theadClass"],
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["theadRow"],
                                children: [
                                    sortColumns.map(([key, label], index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DataTable$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Th"], {
                                            label: label,
                                            sortKey: key,
                                            sort: sort,
                                            onSort: sortBy,
                                            first: index === 0,
                                            align: key === 'valor' ? 'right' : 'left'
                                        }, key, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 123,
                                            columnNumber: 104
                                        }, this)),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        scope: "col",
                                        className: "pr-3",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "sr-only",
                                            children: "Ações"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 123,
                                            columnNumber: 274
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                        lineNumber: 123,
                                        columnNumber: 241
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                lineNumber: 123,
                                columnNumber: 37
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                            lineNumber: 123,
                            columnNumber: 7
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                            className: "divide-y divide-[var(--line)]",
                            children: rows.map(({ key, order, person, enrollment, group })=>{
                                const status = rowStatus(order, enrollment);
                                const summary = enrollment ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$courseRules$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["dealSummary"])(data, enrollment) : undefined;
                                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                        className: "align-middle",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                "data-label": "Aluno",
                                                className: "min-w-[11rem] py-3 pl-5",
                                                children: [
                                                    enrollment ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                        href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["appHref"])(`/admin/alunos/${enrollment.id}`),
                                                        className: "font-bold text-[var(--accent)] hover:underline",
                                                        children: person.name
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                        lineNumber: 125,
                                                        columnNumber: 82
                                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                        children: person.name
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                        lineNumber: 125,
                                                        columnNumber: 219
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "block text-xs text-[var(--muted)]",
                                                        children: [
                                                            "CPF ",
                                                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["maskCpf"])(person.cpf),
                                                            person.partner ? ` · par: ${person.partner}` : ''
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                        lineNumber: 126,
                                                        columnNumber: 11
                                                    }, this),
                                                    enrollment?.lateSignup && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chip"]} ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"].warn} mt-1`,
                                                        children: "Fora do prazo"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                        lineNumber: 126,
                                                        columnNumber: 173
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourtesyDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CourtesyChip"], {
                                                        courtesy: enrollment?.courtesy,
                                                        className: "mt-1"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                        lineNumber: 126,
                                                        columnNumber: 241
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                lineNumber: 125,
                                                columnNumber: 9
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                "data-label": "Turma",
                                                className: "min-w-40 px-3",
                                                children: [
                                                    group?.title ?? '—',
                                                    group?.city && !group.title.toLowerCase().includes(group.city.toLowerCase()) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "block text-xs text-[var(--muted)]",
                                                        children: group.city
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                        lineNumber: 127,
                                                        columnNumber: 160
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                lineNumber: 127,
                                                columnNumber: 9
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                "data-label": "Data",
                                                className: "px-3 text-xs",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "whitespace-nowrap",
                                                        children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["localDate"])(order.createdAt)
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                        lineNumber: 128,
                                                        columnNumber: 56
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "block max-w-44 truncate text-[var(--muted)]",
                                                        children: order.createdBy ? `Equipe · ${order.createdBy}` : order.accountId.startsWith('equipe:') ? 'Equipe' : 'Site'
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                        lineNumber: 128,
                                                        columnNumber: 127
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                lineNumber: 128,
                                                columnNumber: 9
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                "data-label": "Pagamento",
                                                className: "px-3 text-xs font-semibold",
                                                children: status === 'PENDENTE' ? 'Link de pagamento' : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$StudentsPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["paymentLabel"])(order)
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                lineNumber: 129,
                                                columnNumber: 9
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                "data-label": "Situação",
                                                className: "max-w-[10rem] px-3 [&_*]:whitespace-normal",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chip"]} ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"][statusTone[status]]}`,
                                                    children: labels[status]
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 130,
                                                    columnNumber: 90
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                lineNumber: 130,
                                                columnNumber: 9
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                "data-label": "Ingressos",
                                                className: "max-w-[12rem] px-3 [&_*]:whitespace-normal",
                                                children: summary ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$TicketDealView$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DealCell"], {
                                                    summary: summary,
                                                    onOpen: ()=>setDeal(summary.enrollment.id)
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 131,
                                                    columnNumber: 102
                                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "text-xs text-[var(--muted)]",
                                                    children: "—"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 131,
                                                    columnNumber: 181
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                lineNumber: 131,
                                                columnNumber: 9
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                "data-label": "Compromisso",
                                                className: "px-3",
                                                children: summary && summary.delivery !== 'SEM_COTA' ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "grid justify-items-start gap-1",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-xs tabular-nums",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                                    children: summary.settled
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                                    lineNumber: 132,
                                                                    columnNumber: 189
                                                                }, this),
                                                                " de ",
                                                                summary.commitment,
                                                                " acertados"
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                            lineNumber: 132,
                                                            columnNumber: 150
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$TicketDealView$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SettlementChip"], {
                                                            summary: summary
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                            lineNumber: 132,
                                                            columnNumber: 254
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 132,
                                                    columnNumber: 101
                                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "text-xs text-[var(--muted)]",
                                                    children: "—"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 132,
                                                    columnNumber: 300
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                lineNumber: 132,
                                                columnNumber: 9
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                "data-label": "Valor",
                                                className: "px-3 text-right font-bold tabular-nums",
                                                children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["brl"])(order.total / order.participants.length)
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                lineNumber: 133,
                                                columnNumber: 9
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                "data-label": "Ações",
                                                className: "pl-1 pr-3 text-right",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$RowMenu$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["RowMenu"], {
                                                    label: `Ações da inscrição de ${person.name}`,
                                                    title: person.name,
                                                    note: status === 'PAGO' || status === 'PENDENTE' ? undefined : status === 'INSCRICAO_CANCELADA' ? `Cancelada em ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["localDate"])(enrollment?.canceled?.at ?? order.createdAt)}${enrollment?.canceled ? `: ${enrollment.canceled.reason}` : ''}. O aluno continua cadastrado.` : `Inscrição ${labels[status].toLowerCase()}: sem ações disponíveis.`,
                                                    items: [
                                                        (status === 'PAGO' || status === 'PENDENTE') && {
                                                            label: 'Editar inscrição',
                                                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faPenToSquare"],
                                                            strong: true,
                                                            onSelect: ()=>{
                                                                setNotice('');
                                                                setEditing(key);
                                                            }
                                                        },
                                                        enrollment && (status === 'PAGO' || status === 'INSCRICAO_CANCELADA') && {
                                                            label: 'Ficha do aluno',
                                                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faUser"],
                                                            href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["appHref"])(`/admin/alunos/${enrollment.id}`)
                                                        },
                                                        enrollment && status === 'PAGO' && {
                                                            label: 'Imprimir ficha',
                                                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faPrint"],
                                                            href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["docHref"])('ficha', {
                                                                id: enrollment.id
                                                            }),
                                                            newTab: true
                                                        },
                                                        enrollment && status === 'PAGO' && summary?.delivery !== 'SEM_COTA' && {
                                                            label: 'Visualizar combinado',
                                                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faTicket"],
                                                            onSelect: ()=>setDeal(enrollment.id)
                                                        },
                                                        enrollment && status === 'PAGO' && {
                                                            label: 'Cortesia',
                                                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faGift"],
                                                            onSelect: ()=>{
                                                                setNotice('');
                                                                setCourtesyFor(enrollment.id);
                                                            }
                                                        },
                                                        status === 'PENDENTE' && {
                                                            label: 'Dar baixa',
                                                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faReceipt"],
                                                            href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["appHref"])(`/admin/financeiro?pedido=${order.id}`)
                                                        },
                                                        (status === 'PAGO' || status === 'PENDENTE') && {
                                                            label: 'Cancelar inscrição',
                                                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faUserXmark"],
                                                            danger: true,
                                                            onSelect: ()=>{
                                                                setNotice('');
                                                                setCanceling(key);
                                                            }
                                                        }
                                                    ],
                                                    children: [
                                                        enrollment && status === 'PAGO' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SendButtons"], {
                                                                    row: true,
                                                                    phone: person.phone,
                                                                    email: person.email,
                                                                    ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$welcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["enrollmentWelcome"])(data, enrollment),
                                                                    target: {
                                                                        enrollmentId: enrollment.id
                                                                    }
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                                    lineNumber: 145,
                                                                    columnNumber: 49
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$AccessInviteButton$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AccessInviteButton"], {
                                                                    data: data,
                                                                    enrollment: enrollment,
                                                                    phone: person.phone
                                                                }, enrollment.id, false, {
                                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                                    lineNumber: 145,
                                                                    columnNumber: 192
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                            lineNumber: 145,
                                                            columnNumber: 47
                                                        }, this),
                                                        status === 'PENDENTE' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$PaymentLinkButton$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PaymentLinkButton"], {
                                                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$RowMenu$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["rowMenuButton"],
                                                                    order: order,
                                                                    onError: setLinkError
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                                    lineNumber: 146,
                                                                    columnNumber: 39
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SendButtons"], {
                                                                    row: true,
                                                                    phone: person.phone,
                                                                    email: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$course$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["orderMessageEmail"])(data, order),
                                                                    ...paymentMessage(data, order),
                                                                    target: {
                                                                        orderId: order.id
                                                                    }
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                                    lineNumber: 146,
                                                                    columnNumber: 123
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                            lineNumber: 146,
                                                            columnNumber: 37
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 134,
                                                    columnNumber: 65
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                lineNumber: 134,
                                                columnNumber: 9
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                        lineNumber: 124,
                                        columnNumber: 259
                                    }, this)
                                }, key, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 124,
                                    columnNumber: 239
                                }, this);
                            })
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                            lineNumber: 124,
                            columnNumber: 7
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                    lineNumber: 122,
                    columnNumber: 78
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                lineNumber: 122,
                columnNumber: 20
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Empty"], {
                children: term || groupId || filter !== 'todas' ? 'Nenhuma inscrição com esses filtros.' : 'Nenhuma inscrição ainda. Use “Nova inscrição” ou divulgue o link da turma.'
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                lineNumber: 150,
                columnNumber: 26
            }, this),
            dealOf && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$TicketDealView$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DealDialog"], {
                data: data,
                enrollment: dealOf,
                onClose: ()=>setDeal(null)
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                lineNumber: 151,
                columnNumber: 16
            }, this),
            courtesyFor && data.enrollments.some((item)=>item.id === courtesyFor) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourtesyDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CourtesyDialog"], {
                data: data,
                enrollment: data.enrollments.find((item)=>item.id === courtesyFor),
                onClose: ()=>setCourtesyFor(null),
                onDone: (message)=>{
                    setCourtesyFor(null);
                    setNotice(message);
                }
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                lineNumber: 152,
                columnNumber: 79
            }, this),
            cancelRow && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CancelEnrollmentDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CancelEnrollmentDialog"], {
                data: data,
                enrollment: cancelRow.enrollment,
                order: cancelRow.order,
                name: cancelRow.person.name,
                onClose: ()=>setCanceling(null),
                onDone: (message)=>{
                    setCanceling(null);
                    setNotice(message);
                }
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                lineNumber: 153,
                columnNumber: 19
            }, this),
            editRow && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(EditEnrollmentDialog, {
                data: data,
                row: editRow,
                onClose: ()=>setEditing(null),
                onSaved: (message)=>{
                    setEditing(null);
                    setNotice(message);
                }
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                lineNumber: 154,
                columnNumber: 17
            }, this),
            creating && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(EnrollmentDialog, {
                data: data,
                onClose: ()=>setCreating(false),
                onDone: (value)=>{
                    setCreating(false);
                    setDone(value);
                }
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                lineNumber: 155,
                columnNumber: 18
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
        lineNumber: 91,
        columnNumber: 10
    }, this);
}
const editablePayments = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$types$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["staffPayments"].filter((item)=>item !== 'CORTESIA');
// Editar inscrição: turma, valor da reserva, forma de pagamento registrada pela equipe, anotação e dados do aluno.
function EditEnrollmentDialog({ data, row, onClose, onSaved }) {
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    const { order, person, enrollment } = row;
    const status = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$catalog$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["orderStatus"])(order);
    const item = order.items[0];
    const finance = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$workflow$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["grantsOf"])(data).includes('financeiro');
    const groups = data.groups.filter((group)=>group.id === item.eventId || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$adminPeople$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isCurrent"])(group)).sort((a, b)=>a.title.localeCompare(b.title, 'pt-BR'));
    const started = Boolean(enrollment && (Object.keys(enrollment.attendance).length || enrollment.quotaIssued || enrollment.graduation || enrollment.certificate || data.tickets.some((ticket)=>ticket.enrollmentId === enrollment.id)));
    const multiple = (order.participants?.length ?? 0) > 1;
    const canPrice = status === 'PENDENTE' && !order.gateway && finance;
    const canPayment = status === 'PAGO' && Boolean(order.payment) && order.payment !== 'CORTESIA' && !order.gateway && finance;
    const [groupId, setGroupId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(item.eventId ?? 0);
    const [price, setPrice] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(item.unitPrice.toFixed(2));
    const [payment, setPayment] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(order.payment ?? '');
    const [note, setNote] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(enrollment ? '' : order.note?.text ?? '');
    const [reason, setReason] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [editingPerson, setEditingPerson] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [personMessage, setPersonMessage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const student = data.students?.find((entry)=>entry.id === enrollment?.studentId) ?? data.students?.find((entry)=>entry.cpf === person.cpf);
    const client = student ? undefined : data.accounts.find((entry)=>entry.profile.cpf === person.cpf);
    const value = Number(price.replace(',', '.'));
    const changes = {
        groupId: groupId !== item.eventId ? groupId : undefined,
        price: canPrice && value !== item.unitPrice ? value : undefined,
        payment: canPayment && payment && payment !== order.payment ? payment : undefined
    };
    const sensitive = Object.values(changes).some((entry)=>entry !== undefined);
    const pickGroup = (id)=>{
        setGroupId(id);
        const next = data.groups.find((group)=>group.id === id);
        if (canPrice && next) setPrice(next.price.toFixed(2));
    };
    const hint = 'text-xs text-[var(--muted)]';
    const formId = 'editar-inscricao';
    if (editingPerson && student) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$StudentsPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["StudentDialog"], {
        data: data,
        student: student,
        onClose: ()=>setEditingPerson(false),
        onSaved: (message)=>{
            setEditingPerson(false);
            setPersonMessage(message);
        }
    }, void 0, false, {
        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
        lineNumber: 188,
        columnNumber: 40
    }, this);
    if (editingPerson && client) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$ClientForm$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ClientDialog"], {
        data: data,
        client: client,
        onClose: ()=>setEditingPerson(false),
        onSaved: (message)=>{
            setEditingPerson(false);
            setPersonMessage(message);
        }
    }, void 0, false, {
        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
        lineNumber: 189,
        columnNumber: 39
    }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$AdminDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AdminDialog"], {
        title: "Editar inscrição",
        subtitle: `${person.name} · ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["orderCode"])(order.id)} · ${labels[status]}`,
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
                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                    lineNumber: 191,
                    columnNumber: 15
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    form: formId,
                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"],
                    disabled: action.busy || sensitive && reason.trim().length < 3 || !sensitive && !note.trim(),
                    children: "Salvar alterações"
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                    lineNumber: 191,
                    columnNumber: 117
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
            lineNumber: 191,
            columnNumber: 13
        }, this),
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
            id: formId,
            className: "grid gap-5",
            onSubmit: (event)=>{
                event.preventDefault();
                void action.run(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$commerce$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["editEnrollment"])(order.id, person.cpf, {
                        ...changes,
                        note,
                        reason
                    })).then((done)=>{
                    if (done) onSaved(`Inscrição de ${person.name} atualizada: ${done.join(', ')}.`);
                });
            },
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                    className: "grid gap-2 rounded-xl border border-[var(--line)] p-4",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex flex-wrap items-center justify-between gap-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                            className: "font-bold",
                                            children: "Dados do aluno"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 194,
                                            columnNumber: 81
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: hint,
                                            children: [
                                                "CPF ",
                                                (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["maskCpf"])(person.cpf),
                                                " · ",
                                                person.phone ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatPhone"])(person.phone) : 'sem WhatsApp',
                                                person.partner ? ` · par: ${person.partner}` : ''
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 194,
                                            columnNumber: 126
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 194,
                                    columnNumber: 76
                                }, this),
                                student || client ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"]} min-h-11 gap-2`,
                                    onClick: ()=>{
                                        setPersonMessage('');
                                        setEditingPerson(true);
                                    },
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faUser"],
                                            "aria-hidden": "true"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 195,
                                            columnNumber: 162
                                        }, this),
                                        student ? 'Editar aluno' : 'Editar cliente'
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 195,
                                    columnNumber: 32
                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: hint,
                                    children: "O cadastro do aluno nasce na confirmação do pagamento."
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 195,
                                    columnNumber: 271
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                            lineNumber: 194,
                            columnNumber: 9
                        }, this),
                        personMessage && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            role: "status",
                            className: "text-sm font-semibold text-[var(--accent)]",
                            children: personMessage
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                            lineNumber: 196,
                            columnNumber: 27
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                    lineNumber: 193,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                    className: "grid gap-1.5 text-sm font-semibold",
                    children: [
                        "Turma",
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                            value: groupId,
                            disabled: started || multiple,
                            onChange: (event)=>pickGroup(Number(event.target.value)),
                            children: groups.map((group)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                    value: group.id,
                                    children: [
                                        group.title,
                                        " · ",
                                        group.city,
                                        group.id === item.eventId ? ' (atual)' : ''
                                    ]
                                }, group.id, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 199,
                                    columnNumber: 166
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                            lineNumber: 199,
                            columnNumber: 9
                        }, this),
                        (started || multiple) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: `${hint} font-normal`,
                            children: multiple ? 'Pedido com outras pessoas: a turma não pode ser trocada só para esta.' : 'Já há presença, ingressos ou formatura nesta turma. Use a situação “Transferido” e faça uma nova inscrição.'
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                            lineNumber: 200,
                            columnNumber: 35
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                    lineNumber: 198,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "grid gap-4 sm:grid-cols-2",
                    children: [
                        status === 'PENDENTE' ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "grid gap-1.5",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Field"], {
                                    label: "Valor por pessoa (R$)",
                                    type: "number",
                                    min: "0.01",
                                    step: "0.01",
                                    inputMode: "decimal",
                                    value: price,
                                    disabled: !canPrice,
                                    onChange: (event)=>setPrice(event.target.value)
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 203,
                                    columnNumber: 64
                                }, this),
                                !canPrice && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: hint,
                                    children: order.gateway ? 'Já existe cobrança no Asaas com este valor.' : 'Exige a permissão Financeiro.'
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 204,
                                    columnNumber: 25
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                            lineNumber: 203,
                            columnNumber: 34
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "grid gap-1.5 text-sm",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "font-semibold",
                                    children: "Valor"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 205,
                                    columnNumber: 51
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "min-h-11 content-center font-bold tabular-nums",
                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["brl"])(item.unitPrice)
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 205,
                                    columnNumber: 95
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: hint,
                                    children: "Valor já pago. Para devolver, use o estorno no Financeiro."
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 205,
                                    columnNumber: 188
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                            lineNumber: 205,
                            columnNumber: 13
                        }, this),
                        status === 'PAGO' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                            className: "grid gap-1.5 text-sm font-semibold",
                            children: [
                                "Forma de pagamento",
                                canPayment ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                                    value: payment,
                                    onChange: (event)=>setPayment(event.target.value),
                                    children: editablePayments.map((entry)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: entry,
                                            children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$types$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["staffPaymentLabels"][entry]
                                        }, entry, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 207,
                                            columnNumber: 170
                                        }, this))
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 207,
                                    columnNumber: 25
                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "min-h-11 content-center",
                                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$StudentsPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["paymentLabel"])(order)
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 208,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: `${hint} font-normal`,
                                            children: order.gateway || !order.payment ? 'Pago pelo site: a forma vem do gateway.' : order.payment === 'CORTESIA' ? 'Cortesia não muda de forma.' : 'Exige a permissão Financeiro.'
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 208,
                                            columnNumber: 87
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 208,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                            lineNumber: 206,
                            columnNumber: 31
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                    lineNumber: 202,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                    className: "grid gap-1.5 text-sm font-semibold",
                    children: [
                        enrollment ? 'Nova anotação de acompanhamento' : 'Anotação da reserva',
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                            className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"]} min-h-20`,
                            maxLength: 1000,
                            value: note,
                            onChange: (event)=>setNote(event.target.value),
                            placeholder: enrollment ? 'Opcional. Fica no histórico do aluno.' : 'Opcional. Vira anotação do aluno na confirmação.'
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                            lineNumber: 212,
                            columnNumber: 9
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                    lineNumber: 211,
                    columnNumber: 7
                }, this),
                sensitive && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Field"], {
                    label: "Motivo da alteração",
                    required: true,
                    minLength: 3,
                    maxLength: 300,
                    value: reason,
                    onChange: (event)=>setReason(event.target.value),
                    placeholder: "Ex.: turma escolhida por engano"
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                    lineNumber: 214,
                    columnNumber: 21
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                    error: action.error
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                    lineNumber: 215,
                    columnNumber: 7
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
            lineNumber: 192,
            columnNumber: 5
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
        lineNumber: 190,
        columnNumber: 10
    }, this);
}
function EnrollmentDialog({ data, onClose, onDone }) {
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    const groups = data.groups.filter(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$adminPeople$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isCurrent"]).sort((a, b)=>a.title.localeCompare(b.title, 'pt-BR'));
    const [groupId, setGroupId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    const [studentId, setStudentId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [query, setQuery] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [payment, setPayment] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [courtesy, setCourtesy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({
        reason: 'INDICACAO'
    });
    const courtesyReady = payment !== 'CORTESIA' || (courtesy.exemptTickets && (courtesy.note ?? '').trim().length < 10 ? false : courtesy.reason === 'INDICACAO' ? Boolean(courtesy.referrerStudentId || (courtesy.referrerName ?? '').trim().length >= 3) : ![
        'OUTRO',
        'ADMINISTRATIVA'
    ].includes(courtesy.reason) || (courtesy.note ?? '').trim().length >= 5);
    const [release, setRelease] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [asking, setAsking] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [newStudent, setNewStudent] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [newClient, setNewClient] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [note, setNote] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const group = groups.find((item)=>item.id === groupId);
    const student = data.students?.find((item)=>item.id === studentId);
    const late = group ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$catalog$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["signupExpired"])(group) : false;
    const token = late && release?.groupId === group?.id ? release?.token : undefined;
    const enrolledHere = (id)=>data.enrollments.some((item)=>item.studentId === id && item.groupId === groupId && item.status === 'ATIVA');
    // Busca alunos e também clientes que ainda não são alunos (o cadastro da pessoa começa em Clientes).
    const students = data.students ?? [];
    const found = [
        ...students.filter((item)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$search$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["studentMatches"])(query, item)).map((item)=>({
                key: item.id,
                name: item.name,
                cpf: item.cpf,
                phone: item.phone,
                email: item.email,
                city: item.city,
                student: item.id,
                client: ''
            })),
        ...data.accounts.filter((item)=>!students.some((other)=>other.clientId === item.id || item.profile.cpf && other.cpf === item.profile.cpf) && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$search$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["accountMatches"])(query, item)).map((item)=>({
                key: item.id,
                name: item.profile.name || 'Sem nome',
                cpf: item.profile.cpf,
                phone: item.profile.phone,
                email: item.profile.email,
                city: item.profile.city,
                student: '',
                client: item.id
            }))
    ].sort((a, b)=>a.name.localeCompare(b.name, 'pt-BR'));
    const [limit, setLimit] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(8);
    const [active, setActive] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    const options = found.slice(0, limit);
    const pick = (item)=>item.student ? setStudentId(item.student) : setNewStudent(item.client);
    // Teclado na lista: ↑ ↓ escolhem, Enter seleciona.
    const keys = (event)=>{
        if (!options.length) return;
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            setActive((current)=>(current + (event.key === 'ArrowDown' ? 1 : options.length - 1)) % options.length);
        }
        if (event.key === 'Enter') {
            event.preventDefault();
            pick(options[Math.min(active, options.length - 1)]);
        }
    };
    const total = !group || payment === 'CORTESIA' ? 0 : group.price;
    const formId = 'nova-inscricao';
    const submit = (event)=>{
        event.preventDefault();
        if (!group || !student || !payment) return;
        void action.run(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$commerce$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["enrollByStaff"])(group.id, student.id, payment, token, payment === 'CORTESIA' ? courtesy : undefined)).then((result)=>{
            if (result) onDone(result);
        });
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$AdminDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AdminDialog"], {
                wide: true,
                title: "Nova inscrição",
                subtitle: "Escolha a turma e o aluno, e registre como a inscrição será paga.",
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
                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                            lineNumber: 263,
                            columnNumber: 15
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            form: formId,
                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"],
                            disabled: action.busy || !group || !student || !payment || !courtesyReady || late && !token || student && enrolledHere(student.id),
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                    icon: payment === 'LINK' ? __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faLink"] : __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faUserPlus"],
                                    className: "mr-2",
                                    "aria-hidden": "true"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 263,
                                    columnNumber: 295
                                }, this),
                                payment === 'LINK' ? 'Reservar e gerar link' : 'Inscrever e confirmar pagamento'
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                            lineNumber: 263,
                            columnNumber: 117
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                    lineNumber: 263,
                    columnNumber: 13
                }, this),
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                    id: formId,
                    onSubmit: submit,
                    className: "grid gap-5",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("fieldset", {
                            className: "grid gap-3",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("legend", {
                                    className: "mb-2 font-display text-lg font-black",
                                    children: "1. Turma"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 265,
                                    columnNumber: 40
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                                    value: groupId || '',
                                    required: true,
                                    onChange: (event)=>{
                                        setGroupId(Number(event.target.value));
                                        setRelease(null);
                                    },
                                    "aria-label": "Turma",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "",
                                            disabled: true,
                                            children: "Selecione a turma"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 267,
                                            columnNumber: 11
                                        }, this),
                                        groups.map((item)=>{
                                            const free = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$catalog$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["groupAvailability"])(data, item);
                                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: item.id,
                                                disabled: free < 1,
                                                children: [
                                                    item.title,
                                                    " · ",
                                                    item.city,
                                                    " · ",
                                                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["brl"])(item.price),
                                                    free < 1 ? ' · lotada' : ` · ${free} vagas`,
                                                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$catalog$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["signupExpired"])(item) ? ' · inscrições encerradas' : ''
                                                ]
                                            }, item.id, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                lineNumber: 268,
                                                columnNumber: 84
                                            }, this);
                                        })
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 266,
                                    columnNumber: 9
                                }, this),
                                group && late && (token ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    role: "status",
                                    className: "flex items-start gap-2 rounded-xl border border-gaucho-green/20 bg-green-50 px-4 py-3 text-sm font-semibold text-gaucho-green",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faLockOpen"],
                                            className: "mt-0.5",
                                            "aria-hidden": "true"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 271,
                                            columnNumber: 168
                                        }, this),
                                        "Inscrição fora do prazo liberada para um aluno, por 15 minutos."
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 271,
                                    columnNumber: 13
                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300/60 bg-amber-50 px-4 py-3 text-sm text-amber-900",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "flex min-w-0 flex-1 items-start gap-2",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                                    icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faLock"],
                                                    className: "mt-0.5",
                                                    "aria-hidden": "true"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 272,
                                                    columnNumber: 216
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                            className: "block",
                                                            children: "Turma em andamento · inscrições encerradas"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                            lineNumber: 272,
                                                            columnNumber: 293
                                                        }, this),
                                                        "O prazo foi até a ",
                                                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$catalog$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["signupLesson"])(group),
                                                        "ª aula, em ",
                                                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$catalog$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["deadlineLabel"])(group),
                                                        "."
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 272,
                                                    columnNumber: 287
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 272,
                                            columnNumber: 163
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"],
                                            onClick: ()=>setAsking(true),
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                                    icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faLockOpen"],
                                                    className: "mr-2",
                                                    "aria-hidden": "true"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 272,
                                                    columnNumber: 520
                                                }, this),
                                                "Liberar inscrição"
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 272,
                                            columnNumber: 444
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 272,
                                    columnNumber: 13
                                }, this))
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                            lineNumber: 265,
                            columnNumber: 7
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("fieldset", {
                            className: "grid gap-3",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("legend", {
                                    className: "mb-2 font-display text-lg font-black",
                                    children: "2. Aluno"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 275,
                                    columnNumber: 40
                                }, this),
                                student ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gaucho-green/30 bg-green-50/60 px-4 py-3 text-sm",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                    className: "block",
                                                    children: student.name
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 277,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "text-[var(--muted)]",
                                                    children: [
                                                        "CPF ",
                                                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["maskCpf"])(student.cpf),
                                                        " · ",
                                                        student.phone ? student.phone.replace(/^(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3') : 'sem WhatsApp',
                                                        student.partner ? ` · par: ${student.partner}` : ''
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 277,
                                                    columnNumber: 56
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 277,
                                            columnNumber: 11
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                                            onClick: ()=>setStudentId(''),
                                            children: "Trocar aluno"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 278,
                                            columnNumber: 11
                                        }, this),
                                        enrolledHere(student.id) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "w-full font-bold text-red-700",
                                            children: "Este aluno já está inscrito nesta turma."
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 279,
                                            columnNumber: 40
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 276,
                                    columnNumber: 20
                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex flex-wrap gap-3",
                                            onKeyDown: keys,
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Search"], {
                                                    value: query,
                                                    onChange: (value)=>{
                                                        setQuery(value);
                                                        setActive(0);
                                                        setLimit(8);
                                                    },
                                                    label: "Buscar aluno ou cliente",
                                                    placeholder: "Nome, CPF, telefone ou e-mail"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 281,
                                                    columnNumber: 66
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"],
                                                    onClick: ()=>setNewClient(true),
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faUserPlus"],
                                                            className: "mr-2",
                                                            "aria-hidden": "true"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                            lineNumber: 281,
                                                            columnNumber: 313
                                                        }, this),
                                                        "Novo aluno"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 281,
                                                    columnNumber: 234
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 281,
                                            columnNumber: 11
                                        }, this),
                                        query.trim() && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            role: "status",
                                            className: "text-xs text-[var(--muted)]",
                                            children: [
                                                found.length === 1 ? '1 cadastro encontrado' : `${found.length} cadastros encontrados`,
                                                found.length > options.length ? ` · mostrando ${options.length}` : '',
                                                options.length ? '. Use ↑ ↓ e Enter para escolher.' : ''
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 282,
                                            columnNumber: 28
                                        }, this),
                                        options.length ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                                            role: "listbox",
                                            "aria-label": "Alunos e clientes",
                                            className: "divide-y divide-[var(--line)] overflow-hidden rounded-xl border border-[var(--line)]",
                                            children: options.map((item, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        role: "option",
                                                        "aria-selected": index === active,
                                                        onMouseEnter: ()=>setActive(index),
                                                        onClick: ()=>pick(item),
                                                        className: `flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm hover:bg-[var(--soft)] ${index === active ? 'bg-[var(--soft)]' : ''}`,
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "min-w-0",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                                        children: item.name
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                                        lineNumber: 283,
                                                                        columnNumber: 545
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        className: "block text-xs text-[var(--muted)]",
                                                                        children: [
                                                                            "CPF ",
                                                                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["maskCpf"])(item.cpf),
                                                                            " · ",
                                                                            item.phone ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatPhone"])(item.phone) : 'sem WhatsApp',
                                                                            item.email && !item.email.endsWith('.invalid') ? ` · ${item.email}` : '',
                                                                            item.city ? ` · ${item.city}` : ''
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                                        lineNumber: 283,
                                                                        columnNumber: 563
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                                lineNumber: 283,
                                                                columnNumber: 519
                                                            }, this),
                                                            item.client ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chip"]} ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"].warn}`,
                                                                children: "Cliente · cadastrar como aluno"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                                lineNumber: 283,
                                                                columnNumber: 835
                                                            }, this) : groupId > 0 && enrolledHere(item.student) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chip"]} ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"].off}`,
                                                                children: "Já inscrito"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                                lineNumber: 283,
                                                                columnNumber: 962
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                        lineNumber: 283,
                                                        columnNumber: 225
                                                    }, this)
                                                }, item.key, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 283,
                                                    columnNumber: 206
                                                }, this))
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 283,
                                            columnNumber: 29
                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Empty"], {
                                            children: [
                                                students.length || data.accounts.length ? 'Nenhum aluno ou cliente com esse nome, CPF, telefone ou e-mail.' : 'Nenhum aluno cadastrado ainda.',
                                                " Use “Novo aluno” ou “Novo cliente”."
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 284,
                                            columnNumber: 15
                                        }, this),
                                        found.length > options.length && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"]} w-fit`,
                                            onClick: ()=>setLimit((current)=>current + 8),
                                            children: [
                                                "Mostrar mais ",
                                                Math.min(8, found.length - options.length)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 285,
                                            columnNumber: 45
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 280,
                                    columnNumber: 18
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                            lineNumber: 275,
                            columnNumber: 7
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("fieldset", {
                            className: "grid gap-3",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("legend", {
                                    className: "mb-2 font-display text-lg font-black",
                                    children: "3. Pagamento"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 289,
                                    columnNumber: 40
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                    className: `flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gaucho-green/40 ${payment === 'LINK' ? 'border-gaucho-green bg-gaucho-green/10' : 'border-[var(--line)] hover:bg-[var(--soft)]'}`,
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            type: "radio",
                                            name: "pagamento",
                                            className: "sr-only",
                                            checked: payment === 'LINK',
                                            onChange: ()=>setPayment('LINK'),
                                            required: true
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 291,
                                            columnNumber: 11
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faLink"],
                                            className: "mt-1 text-[var(--accent)]",
                                            "aria-hidden": "true"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 291,
                                            columnNumber: 144
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                    className: "block",
                                                    children: "Link de pagamento"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 292,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "text-[var(--muted)]",
                                                    children: "A vaga fica reservada por 7 dias. O aluno paga depois e a inscrição é confirmada na baixa, em Financeiro."
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 292,
                                                    columnNumber: 59
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 292,
                                            columnNumber: 11
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 290,
                                    columnNumber: 9
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "text-xs font-bold uppercase tracking-wider text-[var(--muted)]",
                                    children: "Ou pagamento avulso, recebido agora"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 294,
                                    columnNumber: 9
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "grid grid-cols-2 gap-2 sm:grid-cols-3",
                                    children: Object.keys(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$types$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["staffPaymentLabels"]).map((key)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            className: `flex cursor-pointer flex-col items-center gap-2 rounded-xl border px-3 py-3 text-center text-sm font-bold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gaucho-green/40 ${payment === key ? 'border-gaucho-green bg-gaucho-green/10 text-gaucho-green' : 'border-[var(--line)] hover:bg-[var(--soft)]'}`,
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                    type: "radio",
                                                    name: "pagamento",
                                                    value: key,
                                                    checked: payment === key,
                                                    onChange: ()=>setPayment(key),
                                                    className: "sr-only"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 296,
                                                    columnNumber: 11
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                                    icon: payIcons[key],
                                                    className: "text-lg",
                                                    "aria-hidden": "true"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 296,
                                                    columnNumber: 141
                                                }, this),
                                                __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$types$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["staffPaymentLabels"][key]
                                            ]
                                        }, key, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 295,
                                            columnNumber: 128
                                        }, this))
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 295,
                                    columnNumber: 9
                                }, this),
                                payment === 'CORTESIA' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "grid gap-3 rounded-xl border border-[var(--line)] p-4 text-sm",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            className: "grid gap-1.5 font-semibold",
                                            children: [
                                                "Motivo da cortesia",
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                                                    value: courtesy.reason,
                                                    onChange: (event)=>setCourtesy({
                                                            reason: event.target.value
                                                        }),
                                                    children: Object.keys(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$commerce$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["courtesyReasonLabels"]).map((key)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: key,
                                                            children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$commerce$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["courtesyReasonLabels"][key]
                                                        }, key, false, {
                                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                            lineNumber: 299,
                                                            columnNumber: 298
                                                        }, this))
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 299,
                                                    columnNumber: 75
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 299,
                                            columnNumber: 11
                                        }, this),
                                        courtesy.reason === 'INDICACAO' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    className: "grid gap-1.5 font-semibold",
                                                    children: [
                                                        "Quem indicou (aluno cadastrado)",
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                                                            value: courtesy.referrerStudentId ?? '',
                                                            onChange: (event)=>setCourtesy((current)=>({
                                                                        ...current,
                                                                        referrerStudentId: event.target.value || undefined
                                                                    })),
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                    value: "",
                                                                    children: "Não está cadastrado"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                                    lineNumber: 301,
                                                                    columnNumber: 275
                                                                }, this),
                                                                students.filter((item)=>item.id !== student?.id).sort((a, b)=>a.name.localeCompare(b.name, 'pt-BR')).map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                        value: item.id,
                                                                        children: item.name
                                                                    }, item.id, false, {
                                                                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                                        lineNumber: 301,
                                                                        columnNumber: 436
                                                                    }, this))
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                            lineNumber: 301,
                                                            columnNumber: 90
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 301,
                                                    columnNumber: 13
                                                }, this),
                                                !courtesy.referrerStudentId && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    className: "grid gap-1.5 font-semibold",
                                                    children: [
                                                        "Nome de quem indicou",
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                                                            value: courtesy.referrerName ?? '',
                                                            maxLength: 120,
                                                            onChange: (event)=>setCourtesy((current)=>({
                                                                        ...current,
                                                                        referrerName: event.target.value
                                                                    }))
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                            lineNumber: 302,
                                                            columnNumber: 111
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-xs font-normal text-[var(--muted)]",
                                                            children: "Fica como indicação pendente de vínculo até o cadastro de quem indicou."
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                            lineNumber: 302,
                                                            columnNumber: 290
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 302,
                                                    columnNumber: 45
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-xs text-[var(--muted)]",
                                                    children: "Indicação não é par nem padrinho: é só o registro de quem trouxe o aluno."
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 303,
                                                    columnNumber: 13
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 300,
                                            columnNumber: 47
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            className: "grid gap-1.5 font-semibold",
                                            children: [
                                                "Observação",
                                                [
                                                    'OUTRO',
                                                    'ADMINISTRATIVA'
                                                ].includes(courtesy.reason) ? ' (obrigatória)' : '',
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                                                    value: courtesy.note ?? '',
                                                    maxLength: 300,
                                                    onChange: (event)=>setCourtesy((current)=>({
                                                                ...current,
                                                                note: event.target.value
                                                            }))
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 305,
                                                    columnNumber: 146
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 305,
                                            columnNumber: 11
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-xs text-[var(--muted)]",
                                            children: [
                                                "O valor original da inscrição",
                                                group ? ` (${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["brl"])(group.price)})` : '',
                                                " e quem autorizou ficam registrados."
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 306,
                                            columnNumber: 11
                                        }, this),
                                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$workflow$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["grantsOf"])(data).includes('financeiro') && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            className: "flex min-h-11 items-start gap-3 rounded-lg bg-[var(--soft)] p-3",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                    type: "checkbox",
                                                    className: "mt-0.5 size-4 accent-[#005b25]",
                                                    checked: Boolean(courtesy.exemptTickets),
                                                    onChange: (event)=>setCourtesy((current)=>({
                                                                ...current,
                                                                exemptTickets: event.target.checked
                                                            }))
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 307,
                                                    columnNumber: 136
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                            className: "block",
                                                            children: "Isentar também a venda de ingressos"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                            lineNumber: 307,
                                                            columnNumber: 350
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-xs text-[var(--muted)]",
                                                            children: "O compromisso de venda vai a zero. Sem marcar, o aluno segue com o compromisso dos ingressos. Descreva a regra na observação (pelo menos 10 caracteres)."
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                            lineNumber: 307,
                                                            columnNumber: 410
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                    lineNumber: 307,
                                                    columnNumber: 344
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 307,
                                            columnNumber: 53
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 298,
                                    columnNumber: 36
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[var(--soft)] px-4 py-3",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-sm text-[var(--muted)]",
                                            children: group ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                                children: [
                                                    "Inscrição em ",
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                        className: "text-[var(--ink)]",
                                                        children: group.title
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                        lineNumber: 309,
                                                        columnNumber: 184
                                                    }, this),
                                                    payment ? ` · ${payment === 'LINK' ? 'link de pagamento' : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$types$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["staffPaymentLabels"][payment]}` : ''
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                                lineNumber: 309,
                                                columnNumber: 169
                                            }, this) : 'Selecione a turma para ver o valor.'
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 309,
                                            columnNumber: 114
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                            className: "font-display text-2xl tabular-nums",
                                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["brl"])(total)
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                            lineNumber: 309,
                                            columnNumber: 380
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                                    lineNumber: 309,
                                    columnNumber: 9
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                            lineNumber: 289,
                            columnNumber: 7
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                            error: action.error,
                            message: note
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                            lineNumber: 311,
                            columnNumber: 7
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                    lineNumber: 264,
                    columnNumber: 5
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                lineNumber: 262,
                columnNumber: 12
            }, this),
            asking && group && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ReleaseDialog"], {
                group: group,
                onClose: ()=>setAsking(false),
                onReleased: (value)=>{
                    setRelease({
                        groupId: group.id,
                        token: value
                    });
                    setAsking(false);
                }
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                lineNumber: 314,
                columnNumber: 23
            }, this),
            newClient && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$ClientForm$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ClientDialog"], {
                data: data,
                context: "inscricao",
                onClose: ()=>setNewClient(false),
                onExisting: (id)=>{
                    setNewClient(false);
                    const student = (data.students ?? []).find((item)=>item.clientId === id);
                    if (student) setStudentId(student.id);
                    else setNewStudent(id);
                },
                onSaved: (message, id, result)=>{
                    setNewClient(false);
                    setNote(message);
                    if (result?.studentId) setStudentId(result.studentId);
                    else setNewStudent(id);
                }
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                lineNumber: 316,
                columnNumber: 17
            }, this),
            newStudent !== false && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$StudentsPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["StudentDialog"], {
                data: data,
                clientId: newStudent || undefined,
                onClose: ()=>setNewStudent(false),
                onSaved: (message, id)=>{
                    setNewStudent(false);
                    setStudentId(id);
                    setNote(message);
                }
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
                lineNumber: 319,
                columnNumber: 28
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/EnrollmentsPanel.tsx",
        lineNumber: 262,
        columnNumber: 10
    }, this);
}
})];

//# sourceMappingURL=src_app_%28admin%29_admin__components_EnrollmentsPanel_tsx_0axhkzmu1_0xr._.js.map