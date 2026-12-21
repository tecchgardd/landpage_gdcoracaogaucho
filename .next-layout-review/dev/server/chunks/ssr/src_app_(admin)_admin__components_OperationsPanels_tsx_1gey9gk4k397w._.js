module.exports=["[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GraduationPanel",
    ()=>GraduationPanel,
    "IncidentPanel",
    ()=>IncidentPanel,
    "TermPanel",
    ()=>TermPanel,
    "TermTextEditor",
    ()=>TermTextEditor
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/utils/hosts.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/react-fontawesome/index.es.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@fortawesome/free-solid-svg-icons/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/local/LocalUi.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$adminPeople$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/adminPeople.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$catalog$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/catalog.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$course$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/course.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$workflow$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/workflow.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termSigning$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/termSigning.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$documents$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/documents.ts [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termText$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/termText.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$messages$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/messages.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$AdminDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/AdminDialog.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$InPersonTermDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/InPersonTermDialog.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$TermControlPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/TermControlPanel.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$SettingsCard$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/SettingsCard.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DeliveryDialogs$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/DeliveryDialogs.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$deadlines$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/deadlines.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/CourseKit.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$RowMenu$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/(admin)/admin/_components/RowMenu.tsx [app-ssr] (ecmascript)");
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
const dateOnly = (value)=>new Date(value).toLocaleDateString('pt-BR', {
        timeZone: 'America/Sao_Paulo'
    });
const groupsOf = (data)=>data.groups.filter(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$adminPeople$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isCurrent"]).sort((a, b)=>a.title.localeCompare(b.title, 'pt-BR'));
const active = (data, groupId)=>data.enrollments.filter((item)=>item.status === 'ATIVA' && (!groupId || item.groupId === groupId)).sort((a, b)=>a.participant.name.localeCompare(b.participant.name, 'pt-BR'));
// Inscrito depois do prazo (liberação da equipe) ou depois do fim do dia da aula-limite.
const lateJoin = (data, enrollment)=>{
    const group = data.groups.find((item)=>item.id === enrollment.groupId);
    const deadline = group ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$catalog$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["signupDeadline"])(group) : null;
    return Boolean(enrollment.lateSignup || deadline && Date.parse(enrollment.joinedAt) > deadline.getTime());
};
function GroupPicker({ groups, value, onChange, children }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "flex flex-wrap items-end gap-3",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                className: "grid min-w-0 flex-1 basis-64 gap-1.5 text-sm font-semibold",
                children: [
                    "Turma",
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                        value: value,
                        onChange: (event)=>onChange(Number(event.target.value)),
                        children: groups.map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                value: item.id,
                                children: [
                                    item.title,
                                    " · ",
                                    item.city
                                ]
                            }, item.id, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 33,
                                columnNumber: 263
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 33,
                        columnNumber: 141
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 33,
                columnNumber: 58
            }, this),
            children
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
        lineNumber: 33,
        columnNumber: 10
    }, this);
}
function TermPanel({ data }) {
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    const groups = groupsOf(data);
    const [picked, setPicked] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    const group = groups.find((item)=>item.id === picked) ?? groups.find((item)=>active(data, item.id).length) ?? groups[0];
    const current = data.terms.at(-1);
    const missingLate = active(data).filter((item)=>!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$workflow$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["currentAcceptance"])(data, item) && lateJoin(data, item));
    const students = group ? active(data, group.id) : [];
    const signed = students.filter((item)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$workflow$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["currentAcceptance"])(data, item)).length;
    const [sending, setSending] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [collecting, setCollecting] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])();
    const [managing, setManaging] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])();
    const [summary, setSummary] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const late = active(data).filter((item)=>item.termPlan?.alertTeam && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$deadlines$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["termOverdue"])(data, item));
    const open = (enrollment)=>void action.run(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$course$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["openOnlineTerm"])(enrollment.id), `Assinatura online liberada para ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["firstName"])(enrollment.participant.name)}. O termo já aparece na Minha Conta.`);
    const undo = (enrollment)=>{
        const reason = window.prompt(`Desfazer o registro em papel de ${enrollment.participant.name}? O termo volta a ficar pendente e o aluno poderá assinar online na Minha Conta.

Informe o motivo (fica na auditoria):`);
        if (reason === null) return;
        void action.run(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$course$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["undoPaperTerm"])(enrollment.id, reason), `Registro em papel de ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["firstName"])(enrollment.participant.name)} desfeito. O aluno já pode assinar online.`);
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "grid gap-4",
        children: [
            missingLate.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                role: "alert",
                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["card"]} grid gap-3 border-amber-300/70 bg-amber-50/70 p-4 sm:p-5`,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "flex items-start gap-2 font-bold text-amber-900",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faTriangleExclamation"],
                                className: "mt-1",
                                "aria-hidden": "true"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 60,
                                columnNumber: 70
                            }, this),
                            missingLate.length === 1 ? '1 aluno inscrito fora do prazo ainda não tem termo de compromisso.' : `${missingLate.length} alunos inscritos fora do prazo ainda não têm termo de compromisso.`
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 60,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                        className: "grid gap-2",
                        children: missingLate.map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                className: "flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--surface)] px-3 py-2 text-sm",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                children: item.participant.name
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                                lineNumber: 61,
                                                columnNumber: 194
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "block text-xs text-[var(--muted)]",
                                                children: [
                                                    data.groups.find((entry)=>entry.id === item.groupId)?.title,
                                                    " · inscrito em ",
                                                    dateOnly(item.joinedAt)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                                lineNumber: 61,
                                                columnNumber: 224
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                        lineNumber: 61,
                                        columnNumber: 188
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "flex flex-wrap gap-2",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PrintLink"], {
                                                compact: true,
                                                href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["docHref"])('termo', {
                                                    id: item.id
                                                }),
                                                label: "Gerar termo"
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                                lineNumber: 61,
                                                columnNumber: 430
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["small"],
                                                disabled: !current,
                                                onClick: ()=>setManaging(item),
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faGear"],
                                                        "aria-hidden": "true"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                                        lineNumber: 61,
                                                        columnNumber: 606
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "max-sm:sr-only",
                                                        children: "Gerenciar termo"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                                        lineNumber: 61,
                                                        columnNumber: 658
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                                lineNumber: 61,
                                                columnNumber: 512
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                        lineNumber: 61,
                                        columnNumber: 391
                                    }, this)
                                ]
                            }, item.id, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 61,
                                columnNumber: 59
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 61,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 59,
                columnNumber: 32
            }, this),
            late.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                role: "alert",
                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["card"]} grid gap-3 border-red-300/70 bg-red-50/70 p-4 sm:p-5`,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "flex items-start gap-2 font-bold text-red-900",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faTriangleExclamation"],
                                className: "mt-1",
                                "aria-hidden": "true"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 64,
                                columnNumber: 68
                            }, this),
                            late.length === 1 ? '1 aluno passou do prazo para aceitar o termo.' : `${late.length} alunos passaram do prazo para aceitar o termo.`
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 64,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                        className: "grid gap-2",
                        children: late.map((item)=>{
                            const turma = data.groups.find((entry)=>entry.id === item.groupId)?.title ?? '';
                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                className: "flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--surface)] px-3 py-2 text-sm",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                children: item.participant.name
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                                lineNumber: 65,
                                                columnNumber: 277
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "block text-xs text-[var(--muted)]",
                                                children: [
                                                    turma,
                                                    " · venceu ",
                                                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$deadlines$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["dueLabel"])(item.termPlan)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                                lineNumber: 65,
                                                columnNumber: 307
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                        lineNumber: 65,
                                        columnNumber: 271
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SendButtons"], {
                                        compact: true,
                                        phone: item.participant.phone,
                                        email: item.participant.email,
                                        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$messages$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["renderMessage"])(data, 'termo-pendente', {
                                            nome: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["firstName"])(item.participant.name),
                                            turma,
                                            prazo: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$deadlines$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["dueLabel"])(item.termPlan)
                                        }),
                                        target: {
                                            enrollmentId: item.id
                                        }
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                        lineNumber: 65,
                                        columnNumber: 416
                                    }, this)
                                ]
                            }, item.id, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 65,
                                columnNumber: 142
                            }, this);
                        })
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 65,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 63,
                columnNumber: 25
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                error: action.error,
                message: action.message || summary
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 67,
                columnNumber: 5
            }, this),
            group ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["card"]} grid gap-4 p-4 sm:p-6`,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(GroupPicker, {
                        groups: groups,
                        value: group.id,
                        onChange: setPicked,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"],
                                disabled: !students.length || !current,
                                onClick: ()=>{
                                    setSummary('');
                                    setSending(true);
                                },
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faFileSignature"],
                                        className: "mr-2",
                                        "aria-hidden": "true"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                        lineNumber: 69,
                                        columnNumber: 210
                                    }, this),
                                    "Enviar termo com prazo"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 69,
                                columnNumber: 74
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PrintLink"], {
                                href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["docHref"])('termo', {
                                    turma: group.id
                                }),
                                label: `Gerar termos da turma (${students.length})`
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 69,
                                columnNumber: 319
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 69,
                        columnNumber: 7
                    }, this),
                    (()=>{
                        const view = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termSigning$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["termOverview"])(data, group);
                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dl", {
                            "aria-label": "Situação do termo na turma",
                            className: "grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                                    label: "Inscritos",
                                    value: view.enrolled
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 70,
                                    columnNumber: 173
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                                    label: "Assinados",
                                    value: view.signed,
                                    tone: "ok"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 70,
                                    columnNumber: 221
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                                    label: "Pendentes",
                                    value: view.pending,
                                    tone: view.pending ? 'warn' : undefined
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 70,
                                    columnNumber: 277
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                                    label: "Aguardando atualização",
                                    value: view.outdated,
                                    tone: view.outdated ? 'warn' : undefined
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 70,
                                    columnNumber: 365
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                                    label: "Aptos aos ingressos",
                                    value: view.apt,
                                    tone: view.apt ? 'ok' : undefined
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 70,
                                    columnNumber: 468
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                                    label: "Com pendência",
                                    value: view.blocked,
                                    tone: view.blocked ? 'bad' : undefined
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 70,
                                    columnNumber: 556
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                            lineNumber: 70,
                            columnNumber: 64
                        }, this);
                    })(),
                    !current && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-900",
                        children: [
                            "Publique o texto do termo em ",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["appHref"])('/admin/configuracoes/termo'),
                                className: "underline",
                                children: "Configurações › Termo de compromisso"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 71,
                                columnNumber: 128
                            }, this),
                            " antes de enviar, gerar e registrar assinaturas."
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 71,
                        columnNumber: 20
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 68,
                columnNumber: 14
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Empty"], {
                children: "Nenhuma turma em andamento."
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 72,
                columnNumber: 18
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$TermControlPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["TermDashboard"], {
                data: data,
                onCollect: setCollecting
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 73,
                columnNumber: 5
            }, this),
            managing && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$TermControlPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["TermStudentDialog"], {
                data: data,
                enrollment: managing,
                onClose: ()=>setManaging(undefined),
                onCollect: ()=>{
                    setCollecting(managing);
                    setManaging(undefined);
                }
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 74,
                columnNumber: 18
            }, this),
            collecting && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$InPersonTermDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["InPersonTermDialog"], {
                data: data,
                enrollment: collecting,
                onClose: ()=>setCollecting(undefined)
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 75,
                columnNumber: 20
            }, this),
            sending && group && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$DeliveryDialogs$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["TermSendDialog"], {
                data: data,
                groups: groups,
                groupId: group.id,
                onClose: ()=>setSending(false),
                onDone: (text, id)=>{
                    setPicked(id);
                    setSummary(text);
                }
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 76,
                columnNumber: 26
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["card"]} flex flex-wrap items-center justify-between gap-3 p-4`,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-sm text-[var(--muted)]",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                className: "text-[var(--ink)]",
                                children: "Texto do termo"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 77,
                                columnNumber: 133
                            }, this),
                            " · ",
                            current ? `versão ${current.version} de ${dateOnly(current.at)}` : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "font-semibold text-red-700",
                                children: "nenhum publicado"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 77,
                                columnNumber: 255
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 77,
                        columnNumber: 90
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["appHref"])('/admin/configuracoes/termo'),
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"],
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faGear"],
                                className: "mr-2",
                                "aria-hidden": "true"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 77,
                                columnNumber: 401
                            }, this),
                            "Editar em Configurações"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 77,
                        columnNumber: 328
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 77,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
        lineNumber: 58,
        columnNumber: 10
    }, this);
}
function TermTextEditor({ data }) {
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    const current = data.terms.at(-1);
    const signed = (version)=>data.enrollments.filter((item)=>item.terms.some((entry)=>entry.version === version)).length;
    const publish = (event)=>{
        event.preventDefault();
        const text = String(new FormData(event.currentTarget).get('term'));
        if (current && signed(current.version) && !window.confirm(`Publicar a versão ${current.version + 1}? Quem assinou a versão ${current.version} precisará assinar de novo.`)) return;
        void action.run(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$workflow$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["publishTerm"])(text), 'Nova versão publicada. Quem assinou a anterior precisa assinar de novo.');
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                onSubmit: publish,
                className: "min-w-0",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$SettingsCard$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SettingsCard"], {
                    title: "Texto do termo",
                    subtitle: current ? `Versão ${current.version} em vigor desde ${dateOnly(current.at)}.` : 'Nenhuma versão publicada: os alunos ainda não conseguem assinar.',
                    bodyClassName: "grid gap-3",
                    actions: current ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chip"]} ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"].ok}`,
                        children: [
                            "Versão ",
                            current.version
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 95,
                        columnNumber: 28
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chip"]} ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"].bad}`,
                        children: "Sem termo"
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 95,
                        columnNumber: 102
                    }, this),
                    footer: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"] + ' min-h-11 gap-2',
                                disabled: action.busy,
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faFileSignature"],
                                        "aria-hidden": "true"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                        lineNumber: 96,
                                        columnNumber: 90
                                    }, this),
                                    "Publicar nova versão"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 96,
                                columnNumber: 19
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "min-w-0 basis-full sm:flex-1 sm:basis-0",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                                    error: action.error,
                                    message: action.message
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 96,
                                    columnNumber: 237
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 96,
                                columnNumber: 180
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 96,
                        columnNumber: 17
                    }, this),
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                            className: "grid gap-1.5 text-sm font-semibold",
                            children: [
                                "Texto integral da nova versão",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                    "aria-label": "Texto integral da nova versão",
                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                                    name: "term",
                                    rows: 16,
                                    required: true,
                                    minLength: 20,
                                    defaultValue: current?.text || __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termText$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["defaultTermText"]
                                }, current?.version ?? 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 97,
                                    columnNumber: 92
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                            lineNumber: 97,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "text-xs text-[var(--muted)]",
                            children: [
                                "Este texto entra na seção 3 da arte oficial; nome, CPF, telefone, curso, turma, datas e local já são preenchidos do cadastro. Linhas que começam com ",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                    children: "- "
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 98,
                                    columnNumber: 201
                                }, this),
                                " viram itens, ",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                    children: "> "
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 98,
                                    columnNumber: 230
                                }, this),
                                " vira observação em destaque e ",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                    children: "**texto**"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 98,
                                    columnNumber: 279
                                }, this),
                                " fica em negrito. Marcadores: ",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                    children: '{{turma.inicio}}'
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 98,
                                    columnNumber: 331
                                }, this),
                                ", ",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                    children: '{{turma.termino}}'
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 98,
                                    columnNumber: 366
                                }, this),
                                ", ",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                    children: '{{turma.aulas}}'
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 98,
                                    columnNumber: 402
                                }, this),
                                ", ",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                    children: '{{turma.cotaExtenso}}'
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 98,
                                    columnNumber: 436
                                }, this),
                                ", ",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                    children: '{{turma.aulaCota}}'
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 98,
                                    columnNumber: 476
                                }, this),
                                ", ",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                    children: '{{turma.aulaFinal}}'
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 98,
                                    columnNumber: 513
                                }, this),
                                ", ",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                    children: '{{turma.nome}}'
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 98,
                                    columnNumber: 551
                                }, this),
                                ", ",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                    children: '{{aluno.nome}}'
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 98,
                                    columnNumber: 584
                                }, this),
                                "."
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                            lineNumber: 98,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "text-xs text-[var(--muted)]",
                            children: "Publicar cria uma nova versão. Quem assinou a versão anterior precisa assinar de novo; as assinaturas antigas e os ingressos já entregues continuam valendo."
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                            lineNumber: 99,
                            columnNumber: 9
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                    lineNumber: 94,
                    columnNumber: 7
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 93,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$SettingsCard$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SettingsCard"], {
                title: "Versões publicadas",
                subtitle: `${data.terms.length} ${data.terms.length === 1 ? 'versão' : 'versões'}`,
                className: "xl:sticky xl:top-6",
                bodyClassName: "!p-0",
                children: data.terms.length ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                    className: "divide-y divide-[var(--line)] text-sm",
                    children: data.terms.slice().reverse().map((term)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                            className: "flex items-center justify-between gap-3 px-4 py-3 sm:px-6",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "min-w-0",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                            children: [
                                                "Versão ",
                                                term.version
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                            lineNumber: 104,
                                            columnNumber: 35
                                        }, this),
                                        term.version === current?.version && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chip"]} ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"].ok} ml-2`,
                                            children: "Em vigor"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                            lineNumber: 104,
                                            columnNumber: 101
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "block text-xs text-[var(--muted)]",
                                            children: dateOnly(term.at)
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                            lineNumber: 104,
                                            columnNumber: 162
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 104,
                                    columnNumber: 9
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "shrink-0 text-xs font-semibold tabular-nums text-[var(--muted)]",
                                    children: [
                                        signed(term.version),
                                        " ",
                                        signed(term.version) === 1 ? 'aceite' : 'aceites'
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 105,
                                    columnNumber: 9
                                }, this)
                            ]
                        }, term.version, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                            lineNumber: 103,
                            columnNumber: 124
                        }, this))
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                    lineNumber: 103,
                    columnNumber: 28
                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "px-4 py-6 text-center text-sm text-[var(--muted)] sm:px-6",
                    children: "Nenhuma versão publicada ainda."
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                    lineNumber: 106,
                    columnNumber: 22
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 102,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
        lineNumber: 92,
        columnNumber: 10
    }, this);
}
function IncidentPanel({ data, view }) {
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    const [contact, setContact] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [picked, setTab] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('faltas');
    const tab = view ?? picked;
    const groups = new Map(data.groups.map((group)=>[
            group.id,
            group
        ]));
    const absent = active(data).map((item)=>{
        const group = groups.get(item.groupId);
        const limit = group?.rules.absenceAlert || 3;
        return {
            item,
            group,
            limit,
            count: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$workflow$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["attendanceCount"])(item, 'FALTA')
        };
    }).filter((row)=>row.group && row.count >= row.limit).sort((a, b)=>b.count - a.count);
    const unpaid = active(data).map((item)=>{
        const open = data.tickets.filter((ticket)=>ticket.enrollmentId === item.id && (ticket.finance === 'ABERTO' || ticket.finance === 'RESERVADO') && ticket.kind !== 'CORTESIA');
        return {
            item,
            group: groups.get(item.groupId),
            open,
            value: open.reduce((sum, ticket)=>sum + ticket.price, 0)
        };
    }).filter((row)=>row.open.length).sort((a, b)=>b.open.length - a.open.length);
    const openIncidents = data.incidents.filter((item)=>!item.decision);
    const lastContact = (enrollment)=>enrollment.contacts?.[0];
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "grid gap-4",
        children: [
            !view && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dl", {
                        className: "grid grid-cols-1 gap-3 min-[360px]:grid-cols-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>setTab('faltas'),
                                className: "text-left",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                                    label: "Alunos com faltas",
                                    value: absent.length,
                                    tone: absent.length ? 'bad' : undefined
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 124,
                                    columnNumber: 84
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 124,
                                columnNumber: 7
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>setTab('ingressos'),
                                className: "text-left",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                                    label: "Com ingressos sem baixa",
                                    value: unpaid.length,
                                    tone: unpaid.length ? 'warn' : undefined
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 125,
                                    columnNumber: 87
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 125,
                                columnNumber: 7
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>setTab('registros'),
                                className: "text-left",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                                    label: "Ocorrências abertas",
                                    value: openIncidents.length
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 126,
                                    columnNumber: 87
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 126,
                                columnNumber: 7
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 123,
                        columnNumber: 17
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        role: "tablist",
                        "aria-label": "Acompanhamento",
                        className: "grid grid-cols-3 rounded-lg bg-[var(--soft)] p-1 text-sm font-bold",
                        children: [
                            [
                                'faltas',
                                'Faltas'
                            ],
                            [
                                'ingressos',
                                'Ingressos sem baixa'
                            ],
                            [
                                'registros',
                                'Registros'
                            ]
                        ].map(([key, label])=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                role: "tab",
                                "aria-selected": tab === key,
                                onClick: ()=>setTab(key),
                                className: `rounded-md px-3 py-2 ${tab === key ? 'bg-[var(--surface)] shadow-sm' : 'text-[var(--muted)]'}`,
                                children: label
                            }, key, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 129,
                                columnNumber: 130
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 128,
                        columnNumber: 5
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 123,
                columnNumber: 15
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                error: action.error,
                message: action.message
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 131,
                columnNumber: 5
            }, this),
            tab === 'faltas' && (absent.length ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["card"]} overflow-x-auto p-3 sm:p-0`,
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                    "aria-label": "Alunos com faltas",
                    className: "cg-mobile-table w-full min-w-[52rem] text-sm",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                            className: "text-left text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                className: "border-b border-[var(--line)]",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: "py-3 pl-5",
                                        children: "Aluno"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                        lineNumber: 133,
                                        columnNumber: 149
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: "px-3",
                                        children: "Turma"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                        lineNumber: 133,
                                        columnNumber: 185
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: "px-3 text-center",
                                        children: "Faltas"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                        lineNumber: 133,
                                        columnNumber: 216
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: "px-3",
                                        children: "Último contato"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                        lineNumber: 133,
                                        columnNumber: 260
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: "pr-5 text-right",
                                        children: "Ações"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                        lineNumber: 133,
                                        columnNumber: 300
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 133,
                                columnNumber: 103
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                            lineNumber: 133,
                            columnNumber: 7
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                            className: "divide-y divide-[var(--line)]",
                            children: absent.map(({ item, group, count, limit })=>{
                                const last = lastContact(item);
                                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                    className: "align-middle",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Aluno",
                                            className: "py-3 pl-5",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                    href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["appHref"])(`/admin/alunos/${item.id}`),
                                                    className: "font-bold text-[var(--accent)] hover:underline",
                                                    children: item.participant.name
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                                    lineNumber: 135,
                                                    columnNumber: 54
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "block text-xs text-[var(--muted)]",
                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$adminPeople$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["situationOf"])(item, group) === 'ACOMPANHAMENTO' ? 'Em acompanhamento' : `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$workflow$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["attendanceCount"])(item, 'PRESENTE')} presença(s)`
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                                    lineNumber: 135,
                                                    columnNumber: 192
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                            lineNumber: 135,
                                            columnNumber: 9
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Turma",
                                            className: "px-3",
                                            children: group?.title
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                            lineNumber: 136,
                                            columnNumber: 9
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Faltas",
                                            className: "px-3 text-center",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chip"]} ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"].bad}`,
                                                children: [
                                                    count,
                                                    " de ",
                                                    limit,
                                                    "+"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                                lineNumber: 137,
                                                columnNumber: 62
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                            lineNumber: 137,
                                            columnNumber: 9
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Último contato",
                                            className: "px-3 text-xs",
                                            children: last ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                                children: [
                                                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["localDate"])(last.at),
                                                    " · ",
                                                    last.channel.toLowerCase(),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "block text-[var(--muted)]",
                                                        children: last.reason
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                                        lineNumber: 138,
                                                        columnNumber: 127
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                                lineNumber: 138,
                                                columnNumber: 74
                                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "text-[var(--muted)]",
                                                children: "Nenhum"
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                                lineNumber: 138,
                                                columnNumber: 197
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                            lineNumber: 138,
                                            columnNumber: 9
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Ações",
                                            className: "pr-3 text-right",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$RowMenu$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["RowMenu"], {
                                                label: `Ações de ${item.participant.name}`,
                                                title: item.participant.name,
                                                items: [
                                                    {
                                                        label: 'Registrar contato',
                                                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faCommentDots"],
                                                        strong: true,
                                                        onSelect: ()=>setContact({
                                                                enrollment: item,
                                                                reason: `Faltas: ${count}`
                                                            })
                                                    }
                                                ],
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SendButtons"], {
                                                    row: true,
                                                    phone: item.participant.phone,
                                                    email: item.participant.email,
                                                    ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$messages$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["renderMessage"])(data, 'faltas-contato', {
                                                        nome: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["firstName"])(item.participant.name),
                                                        turma: group?.title
                                                    }),
                                                    target: {
                                                        enrollmentId: item.id
                                                    }
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                                    lineNumber: 141,
                                                    columnNumber: 12
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                                lineNumber: 139,
                                                columnNumber: 60
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                            lineNumber: 139,
                                            columnNumber: 9
                                        }, this)
                                    ]
                                }, item.id, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 134,
                                    columnNumber: 144
                                }, this);
                            })
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                            lineNumber: 134,
                            columnNumber: 7
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                    lineNumber: 132,
                    columnNumber: 101
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 132,
                columnNumber: 43
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Empty"], {
                children: "Nenhum aluno atingiu o limite de faltas da turma (padrão: 3)."
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 143,
                columnNumber: 26
            }, this)),
            tab === 'ingressos' && (unpaid.length ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["card"]} overflow-x-auto p-3 sm:p-0`,
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                    "aria-label": "Ingressos sem baixa",
                    className: "cg-mobile-table w-full min-w-[52rem] text-sm",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                            className: "text-left text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                className: "border-b border-[var(--line)]",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: "py-3 pl-5",
                                        children: "Aluno"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                        lineNumber: 145,
                                        columnNumber: 149
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: "px-3",
                                        children: "Turma"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                        lineNumber: 145,
                                        columnNumber: 185
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: "px-3 text-center",
                                        children: "Sem baixa"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                        lineNumber: 145,
                                        columnNumber: 216
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: "px-3 text-right",
                                        children: "Valor"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                        lineNumber: 145,
                                        columnNumber: 263
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: "pr-5 text-right",
                                        children: "Ações"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                        lineNumber: 145,
                                        columnNumber: 305
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 145,
                                columnNumber: 103
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                            lineNumber: 145,
                            columnNumber: 7
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                            className: "divide-y divide-[var(--line)]",
                            children: unpaid.map(({ item, group, open, value })=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                    className: "align-middle",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Aluno",
                                            className: "py-3 pl-5",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                children: item.participant.name
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                                lineNumber: 147,
                                                columnNumber: 54
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                            lineNumber: 147,
                                            columnNumber: 9
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Turma",
                                            className: "px-3",
                                            children: group?.title
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                            lineNumber: 148,
                                            columnNumber: 9
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Sem baixa",
                                            className: "px-3 text-center",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chip"]} ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"].warn}`,
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faTicket"],
                                                        "aria-hidden": "true"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                                        lineNumber: 149,
                                                        columnNumber: 107
                                                    }, this),
                                                    open.length
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                                lineNumber: 149,
                                                columnNumber: 65
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                            lineNumber: 149,
                                            columnNumber: 9
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Valor",
                                            className: "px-3 text-right font-bold tabular-nums",
                                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["brl"])(value)
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                            lineNumber: 150,
                                            columnNumber: 9
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            "data-label": "Ações",
                                            className: "pr-3 text-right",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$RowMenu$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["RowMenu"], {
                                                label: `Ações de ${item.participant.name}`,
                                                title: item.participant.name,
                                                items: [
                                                    {
                                                        label: 'Registrar contato',
                                                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faCommentDots"],
                                                        strong: true,
                                                        onSelect: ()=>setContact({
                                                                enrollment: item,
                                                                reason: `Ingressos sem baixa: ${open.length}`
                                                            })
                                                    },
                                                    {
                                                        label: 'Ir para Ingressos',
                                                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faTicket"],
                                                        href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["appHref"])('/admin/solicitacoes-baixa')
                                                    }
                                                ],
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SendButtons"], {
                                                    row: true,
                                                    phone: item.participant.phone,
                                                    email: item.participant.email,
                                                    ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$messages$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["renderMessage"])(data, 'ingressos-sem-baixa', {
                                                        nome: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["firstName"])(item.participant.name),
                                                        quantidade: open.length,
                                                        valor: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["brl"])(value)
                                                    }),
                                                    target: {
                                                        enrollmentId: item.id
                                                    }
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                                    lineNumber: 154,
                                                    columnNumber: 12
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                                lineNumber: 151,
                                                columnNumber: 60
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                            lineNumber: 151,
                                            columnNumber: 9
                                        }, this)
                                    ]
                                }, item.id, true, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 146,
                                    columnNumber: 102
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                            lineNumber: 146,
                            columnNumber: 7
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                    lineNumber: 144,
                    columnNumber: 104
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 144,
                columnNumber: 46
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Empty"], {
                children: "Todos os ingressos entregues estão com baixa."
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 156,
                columnNumber: 26
            }, this)),
            tab === 'registros' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Records, {
                data: data
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 157,
                columnNumber: 29
            }, this),
            contact && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(ContactDialog, {
                enrollment: contact.enrollment,
                reason: contact.reason,
                onClose: ()=>setContact(null)
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 158,
                columnNumber: 17
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
        lineNumber: 122,
        columnNumber: 10
    }, this);
}
function ContactDialog({ enrollment, reason: initial, onClose }) {
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    const [channel, setChannel] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('WHATSAPP');
    const [reason, setReason] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(initial);
    const [note, setNote] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const formId = 'registrar-contato';
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$AdminDialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AdminDialog"], {
        title: "Registrar contato",
        subtitle: enrollment.participant.name,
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
                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                    lineNumber: 169,
                    columnNumber: 15
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    form: formId,
                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"],
                    disabled: action.busy || reason.trim().length < 3,
                    children: "Registrar"
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                    lineNumber: 169,
                    columnNumber: 117
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
            lineNumber: 169,
            columnNumber: 13
        }, this),
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
            id: formId,
            className: "grid gap-4",
            onSubmit: (event)=>{
                event.preventDefault();
                void action.run(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$course$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["registerContact"])(enrollment.id, channel, reason, note)).then((ok)=>{
                    if (ok) onClose();
                });
            },
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                    className: "grid gap-1.5 text-sm font-semibold",
                    children: [
                        "Canal",
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                            value: channel,
                            onChange: (event)=>setChannel(event.target.value),
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                    value: "WHATSAPP",
                                    children: "WhatsApp"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 171,
                                    columnNumber: 182
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                    value: "TELEFONE",
                                    children: "Telefone"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 171,
                                    columnNumber: 224
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                    value: "EMAIL",
                                    children: "E-mail"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 171,
                                    columnNumber: 266
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                    value: "PRESENCIAL",
                                    children: "Pessoalmente"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                    lineNumber: 171,
                                    columnNumber: 303
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                            lineNumber: 171,
                            columnNumber: 66
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                    lineNumber: 171,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Field"], {
                    label: "Motivo",
                    required: true,
                    value: reason,
                    onChange: (event)=>setReason(event.target.value)
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                    lineNumber: 172,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                    className: "grid gap-1.5 text-sm font-semibold",
                    children: [
                        "O que o aluno respondeu",
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                            rows: 3,
                            maxLength: 1000,
                            value: note,
                            onChange: (event)=>setNote(event.target.value)
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                            lineNumber: 173,
                            columnNumber: 84
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                    lineNumber: 173,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                    error: action.error
                }, void 0, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                    lineNumber: 174,
                    columnNumber: 7
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
            lineNumber: 170,
            columnNumber: 5
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
        lineNumber: 168,
        columnNumber: 10
    }, this);
}
function Records({ data }) {
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    const enrollments = active(data);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "grid gap-4",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Panel"], {
                title: "Registrar ocorrência",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                        className: "grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] sm:items-end",
                        onSubmit: (event)=>{
                            event.preventDefault();
                            const form = event.currentTarget;
                            const values = new FormData(form);
                            void action.run(async ()=>{
                                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$workflow$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["fileIncident"])(String(values.get('enrollment')), String(values.get('reason')));
                                form.reset();
                            }, 'Ocorrência aberta.');
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "grid gap-1.5 text-sm font-semibold",
                                children: [
                                    "Aluno",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                                        name: "enrollment",
                                        required: true,
                                        children: enrollments.map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: item.id,
                                                children: item.participant.name
                                            }, item.id, false, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                                lineNumber: 185,
                                                columnNumber: 151
                                            }, this))
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                        lineNumber: 185,
                                        columnNumber: 68
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 185,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Field"], {
                                name: "reason",
                                label: "O que aconteceu",
                                required: true
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 186,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"],
                                disabled: action.busy || !enrollments.length,
                                children: "Registrar"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 187,
                                columnNumber: 9
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 184,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                        error: action.error,
                        message: action.message
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 189,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 183,
                columnNumber: 5
            }, this),
            data.incidents.length ? data.incidents.slice().reverse().map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(IncidentLine, {
                    data: data,
                    id: item.id
                }, item.id, false, {
                    fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                    lineNumber: 191,
                    columnNumber: 75
                }, this)) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Empty"], {
                children: "Nenhuma ocorrência registrada."
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 191,
                columnNumber: 134
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
        lineNumber: 182,
        columnNumber: 10
    }, this);
}
function IncidentLine({ data, id }) {
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    const item = data.incidents.find((entry)=>entry.id === id);
    const enrollment = data.enrollments.find((entry)=>entry.id === item.enrollmentId);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["card"]} grid gap-3 p-4`,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "text-sm",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                        children: enrollment?.participant.name ?? 'Aluno'
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 200,
                        columnNumber: 28
                    }, this),
                    " · ",
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["localDate"])(item.createdAt),
                    " · ",
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chip"]} ${item.decision ? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"].off : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["tones"].warn}`,
                        children: item.decision === 'ARQUIVADA' ? 'Arquivada' : item.decision === 'ENCAMINHADA' ? 'Encaminhada' : 'Em análise'
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 200,
                        columnNumber: 109
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 200,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "text-sm",
                children: item.reason
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 201,
                columnNumber: 5
            }, this),
            item.resolution ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "text-sm text-[var(--muted)]",
                children: [
                    "Decisão: ",
                    item.resolution
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 202,
                columnNumber: 24
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                className: "grid gap-3 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-end",
                onSubmit: (event)=>{
                    event.preventDefault();
                    const values = new FormData(event.currentTarget);
                    void action.run(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$workflow$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["resolveIncident"])(item.id, values.get('decision'), String(values.get('resolution'))), 'Decisão registrada.');
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        className: "grid gap-1.5 text-sm font-semibold",
                        children: [
                            "Decisão",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["inputStyle"],
                                name: "decision",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "ARQUIVADA",
                                        children: "Arquivar"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                        lineNumber: 203,
                                        columnNumber: 115
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "ENCAMINHADA",
                                        children: "Encaminhar ao financeiro"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                        lineNumber: 203,
                                        columnNumber: 158
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 203,
                                columnNumber: 68
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 203,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Field"], {
                        name: "resolution",
                        label: "Justificativa",
                        required: true
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 204,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"],
                        disabled: action.busy,
                        children: "Registrar"
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 204,
                        columnNumber: 65
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 202,
                columnNumber: 100
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                error: action.error,
                message: action.message
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 206,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
        lineNumber: 199,
        columnNumber: 10
    }, this);
}
function GraduationPanel({ data }) {
    const groups = data.groups.filter((group)=>!group.details?.archived).sort((a, b)=>a.title.localeCompare(b.title, 'pt-BR'));
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "grid gap-4",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["card"]} flex flex-wrap items-center justify-between gap-3 p-4`,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-sm text-[var(--muted)]",
                        children: "Arte, texto, assinatura e nome do aluno vêm do modelo do certificado."
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 214,
                        columnNumber: 90
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$utils$2f$hosts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["appHref"])('/admin/configuracoes/certificado'),
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["secondary"],
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faGear"],
                                className: "mr-2",
                                "aria-hidden": "true"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 214,
                                columnNumber: 285
                            }, this),
                            "Modelo do certificado"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 214,
                        columnNumber: 206
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 214,
                columnNumber: 5
            }, this),
            groups.length ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                className: "grid gap-4 md:grid-cols-2",
                children: groups.map((group)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                        className: "min-w-0",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(GraduationCard, {
                            data: data,
                            group: group
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                            lineNumber: 215,
                            columnNumber: 124
                        }, this)
                    }, group.id, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 215,
                        columnNumber: 85
                    }, this))
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 215,
                columnNumber: 22
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Empty"], {
                children: "Nenhuma turma cadastrada."
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 215,
                columnNumber: 183
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
        lineNumber: 213,
        columnNumber: 10
    }, this);
}
function GraduationCard({ data, group }) {
    const action = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLocalAction"])();
    const people = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$course$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["graduates"])(data, group);
    const certificates = (data.certificates ?? []).filter((item)=>item.groupId === group.id);
    const students = certificates.filter((item)=>item.kind === 'ALUNO');
    const sponsors = certificates.filter((item)=>item.kind === 'PADRINHOS');
    const missing = people.filter((item)=>!students.some((entry)=>entry.enrollmentId === item.id)).length;
    const [summary, setSummary] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const run = ()=>{
        setSummary('');
        void action.run(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$course$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["issueGroupCertificates"])(group.id)).then((result)=>{
            if (result) setSummary(`${result.students} certificado(s) de aluno e ${result.sponsors} de padrinhos gerados.${result.skipped.length ? ` Sem presenças mínimas: ${result.skipped.join(', ')}.` : ''}`);
        });
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["card"]} grid h-full content-start gap-4 p-5`,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                className: "flex items-start gap-3",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "flex size-11 shrink-0 items-center justify-center rounded-xl bg-gaucho-gold/30 text-gaucho-ink",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faGraduationCap"],
                            "aria-hidden": "true"
                        }, void 0, false, {
                            fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                            lineNumber: 229,
                            columnNumber: 161
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 229,
                        columnNumber: 48
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "min-w-0",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                className: "font-display text-lg font-black leading-tight",
                                children: group.title
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 229,
                                columnNumber: 254
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-xs text-[var(--muted)]",
                                children: [
                                    group.city,
                                    " · ",
                                    group.details?.graduationDate ? `formatura em ${dateOnly(group.details.graduationDate)}` : 'data da formatura a definir'
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 229,
                                columnNumber: 334
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 229,
                        columnNumber: 229
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 229,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dl", {
                className: "grid grid-cols-3 gap-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                        label: "Formandos",
                        value: people.length
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 230,
                        columnNumber: 44
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                        label: "Alunos",
                        value: students.length,
                        tone: students.length ? 'ok' : undefined
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 230,
                        columnNumber: 92
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Stat"], {
                        label: "Padrinhos",
                        value: sponsors.length,
                        tone: sponsors.length ? 'ok' : undefined
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 230,
                        columnNumber: 181
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 230,
                columnNumber: 5
            }, this),
            certificates.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("details", {
                className: "rounded-xl border border-[var(--line)] p-3 text-sm",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("summary", {
                        className: "cursor-pointer font-bold",
                        children: [
                            "Para quem foi gerado (",
                            certificates.length,
                            ")"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 231,
                        columnNumber: 105
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                        className: "mt-2 grid gap-1",
                        children: certificates.map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                className: "flex items-start gap-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faCertificate"],
                                        className: `mt-1 ${item.kind === 'ALUNO' ? 'text-gaucho-green' : 'text-gaucho-gold'}`,
                                        "aria-hidden": "true"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                        lineNumber: 231,
                                        columnNumber: 316
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: [
                                            item.names.join(' e '),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "block text-xs text-[var(--muted)]",
                                                children: [
                                                    item.kind === 'ALUNO' ? 'Aluno' : 'Padrinhos',
                                                    " · ",
                                                    item.code
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                                lineNumber: 231,
                                                columnNumber: 492
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                        lineNumber: 231,
                                        columnNumber: 462
                                    }, this)
                                ]
                            }, item.id, true, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 231,
                                columnNumber: 263
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 231,
                        columnNumber: 205
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 231,
                columnNumber: 33
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Feedback"], {
                error: action.error,
                message: summary
            }, void 0, false, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 232,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mt-auto flex flex-wrap gap-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$local$2f$LocalUi$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["primary"],
                        disabled: action.busy || !people.length,
                        onClick: run,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$react$2d$fontawesome$2f$index$2e$es$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FontAwesomeIcon"], {
                                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$fortawesome$2f$free$2d$solid$2d$svg$2d$icons$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["faCertificate"],
                                className: "mr-2",
                                "aria-hidden": "true"
                            }, void 0, false, {
                                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                                lineNumber: 233,
                                columnNumber: 148
                            }, this),
                            students.length ? missing ? `Gerar os que faltam (${missing})` : 'Atualizar padrinhos' : `Gerar certificados (${people.length})`
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 233,
                        columnNumber: 51
                    }, this),
                    certificates.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PrintLink"], {
                        href: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f28$admin$292f$admin$2f$_components$2f$CourseKit$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["docHref"])('certificados', {
                            turma: group.id
                        }),
                        label: "Imprimir certificados"
                    }, void 0, false, {
                        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                        lineNumber: 233,
                        columnNumber: 393
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
                lineNumber: 233,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/(admin)/admin/_components/OperationsPanels.tsx",
        lineNumber: 228,
        columnNumber: 10
    }, this);
}
})];

//# sourceMappingURL=src_app_%28admin%29_admin__components_OperationsPanels_tsx_1gey9gk4k397w._.js.map