(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,"[project]/src/app/_shared/services/account/cepService.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "findAddressByCep",
    ()=>findAddressByCep
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/mode.ts [app-client] (ecmascript)");
;
async function findAddressByCep(value, signal) {
    const cep = value.replace(/\D/g, '');
    if (cep.length !== 8) throw new Error('Informe os 8 números do CEP.');
    // Demonstração só no navegador: sem consulta externa. Nos modos api e server o ViaCEP responde.
    if (__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["browserDataMode"]) return {
        cep,
        address: '',
        neighborhood: '',
        city: '',
        state: ''
    };
    const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`, {
        signal
    });
    if (!response.ok) throw new Error('Não foi possível consultar o CEP.');
    const data = await response.json();
    if (data.erro) throw new Error('CEP não encontrado.');
    return {
        cep: data.cep ?? cep,
        address: data.logradouro ?? '',
        neighborhood: data.bairro ?? '',
        city: data.localidade ?? '',
        state: data.uf ?? ''
    };
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/services/account/clientInviteClient.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "acceptClientInvite",
    ()=>acceptClientInvite,
    "openClientInvite",
    ()=>openClientInvite,
    "sendClientInvite",
    ()=>sendClientInvite
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$clients$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/clients.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/mode.ts [app-client] (ecmascript)");
;
;
// Convite de acesso do cliente nos dois modos: no servidor, POST /api/clientes/convite (o token nunca passa pelos
// comandos do painel nem pelo banco); na demonstração, as mesmas regras direto no navegador, sem envio de e-mail.
async function post(body) {
    const response = await fetch('/api/clientes/convite', {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        referrerPolicy: 'no-referrer',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
    });
    const payload = await response.json().catch(()=>({}));
    if (!response.ok) throw new __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["LocalError"](payload.message || 'Não foi possível concluir. Tente de novo.', response.status, payload.code);
    window.dispatchEvent(new Event('cg-local-changed'));
    return payload;
}
async function sendClientInvite(clientId, options = {}) {
    if (__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["serverDataMode"]) return post({
        action: 'enviar',
        clientId,
        ...options.share ? {
            share: true
        } : {}
    });
    const plan = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$clients$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["inviteClient"])(clientId);
    return {
        clientId: plan.clientId,
        email: plan.email,
        expiresAt: plan.expiresAt,
        delivered: false,
        error: 'Demonstração: o e-mail não é enviado.',
        link: plan.link,
        message: plan.message
    };
}
const openClientInvite = (token)=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["serverDataMode"] ? post({
        action: 'abrir',
        token
    }) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$clients$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["openInvite"])(token);
const acceptClientInvite = (token, password)=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["serverDataMode"] ? post({
        action: 'aceitar',
        token,
        password
    }) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$clients$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["acceptInviteCommand"])(token, password);
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/services/account/termAcceptanceClient.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "requestTermAcceptance",
    ()=>requestTermAcceptance,
    "termLink",
    ()=>termLink,
    "uploadPhysicalTerm",
    ()=>uploadPhysicalTerm
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/mode.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/termAcceptance.ts [app-client] (ecmascript)");
;
;
// Chamadas do aceite do termo nos dois modos: no servidor, as rotas de /api/termos/* (o token e o código nunca passam
// pelos comandos do painel); na demonstração, as mesmas regras direto no navegador.
async function post(url, body) {
    const response = await fetch(url, {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        referrerPolicy: 'no-referrer',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
    });
    const payload = await response.json().catch(()=>({}));
    if (!response.ok) throw new __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["LocalError"](payload.message || 'Não foi possível concluir. Tente de novo.', response.status, payload.code);
    window.dispatchEvent(new Event('cg-local-changed'));
    return payload;
}
const termLink = {
    open: (token)=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["serverDataMode"] ? post('/api/termos/aceite', {
            action: 'abrir',
            token
        }) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["openTermRequest"])(token),
    code: (token)=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["serverDataMode"] ? post('/api/termos/aceite', {
            action: 'codigo',
            token
        }) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sendTermCode"])(token),
    confirm: (input)=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["serverDataMode"] ? post('/api/termos/aceite', {
            action: 'confirmar',
            ...input
        }).then((result)=>result.code) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["confirmTermAcceptance"])(input),
    refuse: (token, reason)=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["serverDataMode"] ? post('/api/termos/aceite', {
            action: 'recusar',
            token,
            reason,
            confirm: true
        }) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["refuseTermByLink"])(token, reason)
};
async function requestTermAcceptance(enrollmentIds, channel) {
    if (__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["serverDataMode"]) return post('/api/termos/solicitacoes', {
        enrollmentIds,
        channel
    });
    const plan = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createTermRequests"])({
        enrollmentIds,
        channel
    });
    return {
        created: plan.created.map((item)=>({
                ...item,
                delivered: false,
                manual: true
            })),
        skipped: plan.skipped
    };
}
const readDataUrl = (file)=>new Promise((resolve, reject)=>{
        const reader = new FileReader();
        reader.onload = ()=>resolve(String(reader.result));
        reader.onerror = ()=>reject(new __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["LocalError"]('Não foi possível ler o arquivo.'));
        reader.readAsDataURL(file);
    });
async function uploadPhysicalTerm(input) {
    if (!__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["serverDataMode"]) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$termAcceptance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["attachPhysicalTerm"])({
        enrollmentId: input.enrollmentId,
        signedOn: input.signedOn,
        note: input.note,
        name: input.file.name,
        dataUrl: await readDataUrl(input.file)
    });
    const form = new FormData();
    form.set('enrollmentId', input.enrollmentId);
    form.set('signedOn', input.signedOn);
    form.set('note', input.note);
    form.set('arquivo', input.file);
    const response = await fetch('/api/termos/fisico', {
        method: 'POST',
        credentials: 'same-origin',
        body: form
    });
    const payload = await response.json().catch(()=>({}));
    if (!response.ok) throw new __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["LocalError"](payload.message || 'Não foi possível anexar o termo.', response.status, payload.code);
    window.dispatchEvent(new Event('cg-local-changed'));
    return payload.id ?? '';
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/services/documents/layout.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "backgroundFile",
    ()=>backgroundFile,
    "clean",
    ()=>clean,
    "fill",
    ()=>fill,
    "fitLine",
    ()=>fitLine,
    "ink",
    ()=>ink,
    "markup",
    ()=>markup,
    "parseBlocks",
    ()=>parseBlocks,
    "runsWidth",
    ()=>runsWidth,
    "textWidth",
    ()=>textWidth,
    "wine",
    ()=>wine,
    "wrap",
    ()=>wrap
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$metrics$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/documents/metrics.ts [app-client] (ecmascript)");
;
const backgroundFile = (background)=>`/docs/modelos/${background}.jpg`;
const ink = '#1d1a14';
const wine = '#7a1a22';
// Só caracteres que a Helvetica do PDF consegue escrever (Latin-1 + aspas e travessões comuns).
const replacements = {
    '‘': "'",
    '’': "'",
    '“': '"',
    '”': '"',
    '–': '-',
    '—': '-',
    '…': '...',
    ' ': ' ',
    '•': '-'
};
function clean(value) {
    return String(value ?? '').normalize('NFC').replace(/[‘’“”–—… •]/g, (char)=>replacements[char]).replace(/[^\x20-\x7e\xa0-\xff\n]/g, '').replace(/[ \t]+/g, ' ');
}
const widthOf = (char, bold)=>{
    const code = char.charCodeAt(0);
    return ((bold ? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$metrics$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["boldWidths"] : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$metrics$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["regularWidths"])[code - 32] || 556) / 1000;
};
const textWidth = (text, size, bold)=>[
        ...text
    ].reduce((sum, char)=>sum + widthOf(char, bold), 0) * size;
const runsWidth = (runs, size)=>runs.reduce((sum, run)=>sum + textWidth(run.text, size, run.bold), 0);
function fitLine(text, width, size, min = size * 0.72, bold) {
    const value = clean(text).replace(/\n/g, ' ').trim();
    let current = size;
    while(current > min && textWidth(value, current, bold) > width)current = Math.round((current - 0.25) * 100) / 100;
    if (textWidth(value, current, bold) <= width) return {
        text: value,
        size: current
    };
    let cut = value;
    while(cut.length > 1 && textWidth(`${cut}...`, current, bold) > width)cut = cut.slice(0, -1);
    return {
        text: `${cut.trimEnd()}...`,
        size: current
    };
}
function markup(text) {
    const runs = [];
    clean(text).split(/(\*\*[^*]+\*\*)/).forEach((part)=>{
        if (!part) return;
        const bold = part.startsWith('**') && part.endsWith('**');
        runs.push({
            text: bold ? part.slice(2, -2) : part,
            bold
        });
    });
    return runs;
}
function wrap(runs, width, size) {
    const words = [];
    for (const run of runs)for (const piece of run.text.split(/(\s+)/))if (piece) words.push({
        text: piece,
        bold: run.bold
    });
    const lines = [];
    let line = [], used = 0;
    for (const word of words){
        const space = /^\s+$/.test(word.text);
        const w = textWidth(space ? ' ' : word.text, size, word.bold);
        if (space) {
            if (line.length) {
                line.push({
                    text: ' ',
                    bold: word.bold
                });
                used += w;
            }
            continue;
        }
        if (used + w > width && line.length) {
            while(line.length && line.at(-1).text === ' ')line.pop();
            lines.push(line);
            line = [];
            used = 0;
        }
        line.push(word);
        used += w;
    }
    while(line.length && line.at(-1).text === ' ')line.pop();
    if (line.length) lines.push(line);
    // Junta palavras vizinhas do mesmo estilo (menos itens para desenhar).
    return lines.map((items)=>items.reduce((acc, item)=>{
            const last = acc.at(-1);
            if (last && Boolean(last.bold) === Boolean(item.bold)) last.text += item.text;
            else acc.push({
                ...item
            });
            return acc;
        }, []));
}
function parseBlocks(text) {
    const blocks = [];
    let paragraph = [];
    const flush = ()=>{
        if (paragraph.length) {
            blocks.push({
                type: 'p',
                runs: markup(paragraph.join(' '))
            });
            paragraph = [];
        }
    };
    for (const raw of clean(text).split('\n')){
        const line = raw.trim();
        if (!line) {
            flush();
            continue;
        }
        if (/^[-*] /.test(line)) {
            flush();
            blocks.push({
                type: 'item',
                runs: markup(line.slice(2))
            });
            continue;
        }
        if (line.startsWith('> ')) {
            flush();
            blocks.push({
                type: 'note',
                runs: markup(line.slice(2))
            });
            continue;
        }
        paragraph.push(line);
    }
    flush();
    return blocks;
}
const fill = (template, values)=>template.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (match, key)=>values[key] ?? match);
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/services/documents/metrics.ts [app-client] (ecmascript)",((__turbopack_context__) => {


// Larguras da Helvetica (iguais às da Arial) dos caracteres 32 a 255, em milésimos do corpo. Geradas a partir do pdf-lib:
// a tela e o PDF quebram as linhas no mesmo ponto.
__turbopack_context__.s([
    "boldWidths",
    ()=>boldWidths,
    "regularWidths",
    ()=>regularWidths
]);
const regularWidths = [
    278,
    278,
    355,
    556,
    556,
    889,
    667,
    191,
    333,
    333,
    389,
    584,
    278,
    333,
    278,
    278,
    556,
    556,
    556,
    556,
    556,
    556,
    556,
    556,
    556,
    556,
    278,
    278,
    584,
    584,
    584,
    556,
    1015,
    667,
    667,
    722,
    722,
    667,
    611,
    778,
    722,
    278,
    500,
    667,
    556,
    833,
    722,
    778,
    667,
    778,
    722,
    667,
    611,
    722,
    667,
    944,
    667,
    667,
    611,
    278,
    278,
    278,
    469,
    556,
    333,
    556,
    556,
    500,
    556,
    556,
    278,
    556,
    556,
    222,
    222,
    500,
    222,
    833,
    556,
    556,
    556,
    556,
    333,
    500,
    278,
    556,
    500,
    722,
    500,
    500,
    500,
    334,
    260,
    334,
    584,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    278,
    333,
    556,
    556,
    556,
    556,
    260,
    556,
    333,
    737,
    370,
    556,
    584,
    333,
    737,
    333,
    400,
    584,
    333,
    333,
    333,
    556,
    537,
    278,
    333,
    333,
    365,
    556,
    834,
    834,
    834,
    611,
    667,
    667,
    667,
    667,
    667,
    667,
    1000,
    722,
    667,
    667,
    667,
    667,
    278,
    278,
    278,
    278,
    722,
    722,
    778,
    778,
    778,
    778,
    778,
    584,
    778,
    722,
    722,
    722,
    722,
    667,
    667,
    611,
    556,
    556,
    556,
    556,
    556,
    556,
    889,
    500,
    556,
    556,
    556,
    556,
    278,
    278,
    278,
    278,
    556,
    556,
    556,
    556,
    556,
    556,
    556,
    584,
    611,
    556,
    556,
    556,
    556,
    500,
    556,
    500
];
const boldWidths = [
    278,
    333,
    474,
    556,
    556,
    889,
    722,
    238,
    333,
    333,
    389,
    584,
    278,
    333,
    278,
    278,
    556,
    556,
    556,
    556,
    556,
    556,
    556,
    556,
    556,
    556,
    333,
    333,
    584,
    584,
    584,
    611,
    975,
    722,
    722,
    722,
    722,
    667,
    611,
    778,
    722,
    278,
    556,
    722,
    611,
    833,
    722,
    778,
    667,
    778,
    722,
    667,
    611,
    722,
    667,
    944,
    667,
    667,
    611,
    333,
    278,
    333,
    584,
    556,
    333,
    556,
    611,
    556,
    611,
    556,
    333,
    611,
    611,
    278,
    278,
    556,
    278,
    889,
    611,
    611,
    611,
    611,
    389,
    556,
    333,
    611,
    556,
    778,
    556,
    556,
    500,
    389,
    280,
    389,
    584,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    278,
    333,
    556,
    556,
    556,
    556,
    280,
    556,
    333,
    737,
    370,
    556,
    584,
    333,
    737,
    333,
    400,
    584,
    333,
    333,
    333,
    611,
    556,
    278,
    333,
    333,
    365,
    556,
    834,
    834,
    834,
    611,
    722,
    722,
    722,
    722,
    722,
    722,
    1000,
    722,
    667,
    667,
    667,
    667,
    278,
    278,
    278,
    278,
    722,
    722,
    778,
    778,
    778,
    778,
    778,
    584,
    778,
    722,
    722,
    722,
    722,
    667,
    667,
    611,
    556,
    556,
    556,
    556,
    556,
    556,
    889,
    556,
    556,
    556,
    556,
    556,
    278,
    278,
    278,
    278,
    611,
    611,
    611,
    611,
    611,
    611,
    611,
    584,
    611,
    611,
    611,
    611,
    611,
    556,
    611,
    556
];
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/services/documents/templates.ts [app-client] (ecmascript) <locals>",((__turbopack_context__) => {


__turbopack_context__.s([
    "TICKET_PRINT_MM",
    ()=>TICKET_PRINT_MM,
    "enrollmentFormDocument",
    ()=>enrollmentFormDocument,
    "receiptDocument",
    ()=>receiptDocument,
    "termDocument",
    ()=>termDocument,
    "termIntro",
    ()=>termIntro,
    "ticketDocument",
    ()=>ticketDocument
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/documents/layout.ts [app-client] (ecmascript)");
;
// Os documentos oficiais sobre as artes aprovadas de public/docs. As coordenadas são pixels da arte original
// (termo e ficha 1055 x 1491, comprovante 748 x 1013, ingresso 1024 x 1536), medidas sobre os campos impressos.
const TERM = {
    width: 1055,
    height: 1491
};
const FORM = {
    width: 1055,
    height: 1491
};
const TICKET = {
    width: 1024,
    height: 1536
};
const RECEIPT = {
    width: 748,
    height: 1013
};
const paper = '#fff8ea';
// Texto numa caixa da arte: centralizado na altura, encolhe até caber na largura.
function inBox(value, x, y, w, h, size, options = {}) {
    const pad = options.align === 'center' ? 4 : 9;
    const fitted = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["fitLine"])(value, w - pad * 2, size, size * 0.7, options.bold);
    if (!fitted.text) return [];
    return [
        {
            kind: 'text',
            x: options.align === 'center' ? x + w / 2 : x + pad,
            y: y + h / 2 + fitted.size * 0.36,
            size: fitted.size,
            runs: [
                {
                    text: fitted.text,
                    bold: options.bold
                }
            ],
            align: options.align,
            width: w - pad * 2
        }
    ];
}
// Texto sobre uma linha "_____" da ficha (a linha fica por baixo, como num formulário preenchido à mão).
function onLine(value, x, base, w, size = 13, align = 'left') {
    const fitted = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["fitLine"])(value, w, size, size * 0.68);
    return fitted.text ? [
        {
            kind: 'text',
            x: align === 'center' ? x + w / 2 : x,
            y: base,
            size: fitted.size,
            runs: [
                {
                    text: fitted.text
                }
            ],
            align,
            width: w
        }
    ] : [];
}
const mark = (on, x, y, size = 12)=>on ? [
        {
            kind: 'text',
            x,
            y: y + size * 0.36,
            size,
            runs: [
                {
                    text: 'X',
                    bold: true
                }
            ],
            align: 'center'
        }
    ] : [];
function electronicBlock(info) {
    const x = 232, y = 1092, w = 596, h = 150;
    const rows = [
        `Aluno(a): ${info.name} · CPF ${info.cpf}`,
        `Aceite em ${info.at} · ${info.method}`,
        `Identidade validada por ${info.identity} · versão ${info.version} do termo`,
        `Protocolo de formalização: ${info.protocol}`
    ];
    return [
        {
            kind: 'box',
            x,
            y,
            w,
            h,
            stroke: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["wine"],
            fill: '#fffdf8',
            radius: 10
        },
        ...inBox('DOCUMENTO ACEITO ELETRONICAMENTE', x, y + 6, w, 26, 15, {
            bold: true,
            align: 'center'
        }),
        ...rows.flatMap((row, index)=>inBox(row, x, y + 32 + index * 20, w, 20, 11.5, {
                align: 'center'
            })),
        ...inBox('Compromisso formalizado eletronicamente pelo(a) participante; as evidências estão guardadas no sistema.', x, y + 116, w, 22, 10, {
            align: 'center'
        })
    ];
}
function flow(blocks, width, size) {
    const lines = [];
    for (const block of blocks){
        const indent = block.type === 'item' ? 36 : block.type === 'note' ? 18 : 0;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["wrap"])(block.runs, width - indent - (block.type === 'note' ? 18 : 0), size).forEach((runs, index)=>lines.push({
                runs,
                x: indent,
                type: block.type,
                first: index === 0
            }));
    }
    return lines;
}
const lineGap = (line, previous, size)=>size * 1.38 + (previous && line.first && (line.type !== 'item' || previous.type !== 'item') ? size * 0.45 : 0);
function placeLines(lines, left, top, size, limit, bottom) {
    const items = [];
    let y = top, index = 0;
    for(; index < lines.length; index++){
        const line = lines[index], next = y + lineGap(line, lines[index - 1], size) - (index === 0 ? size * 0.45 : 0);
        if (next > bottom) break;
        y = next;
        if (line.type === 'item' && line.first) items.push({
            kind: 'check',
            x: left + 1,
            y: y - size * 0.95,
            size: size * 1.2
        });
        if (line.type === 'note') items.push({
            kind: 'box',
            x: left + 4,
            y: y - size * 1.05,
            w: limit(y) - left - 4,
            h: size * 1.4,
            fill: '#f3e3c3',
            radius: 0
        });
        items.push({
            kind: 'text',
            x: left + line.x,
            y,
            size,
            runs: line.runs,
            width: limit(y) - left - line.x
        });
    }
    return {
        items,
        rest: lines.slice(index),
        y
    };
}
const termIntro = ({ student, course, company })=>[
        {
            text: 'Eu, '
        },
        {
            text: student.name,
            bold: true
        },
        {
            text: ', inscrito(a) no CPF sob o nº '
        },
        {
            text: student.cpf,
            bold: true
        },
        {
            text: `, telefone ${student.phone}, declaro estar regularmente inscrito(a) no curso `
        },
        {
            text: course.name,
            bold: true
        },
        {
            text: ', turma '
        },
        {
            text: course.group,
            bold: true
        },
        {
            text: `, promovido pelo `
        },
        {
            text: company.name,
            bold: true
        },
        {
            text: '.'
        }
    ].map((run)=>({
            ...run,
            text: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["clean"])(run.text)
        }));
function termDocument(values, signature) {
    const { student, course, company } = values;
    const page = [];
    // Introdução em primeira pessoa (área da frase de abertura da arte).
    const intro = termIntro(values);
    let introSize = 15, introLines = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["wrap"])(intro, 870, introSize);
    while(introLines.length > 3 && introSize > 12){
        introSize -= 0.5;
        introLines = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["wrap"])(intro, 870, introSize);
    }
    const introTop = 317 - (introLines.length - 2) * introSize * 0.68;
    introLines.forEach((runs, index)=>page.push({
            kind: 'text',
            x: 527,
            y: introTop + index * introSize * 1.32,
            size: introSize,
            runs,
            align: 'center',
            width: 880
        }));
    // 1. Dados do(a) aluno(a) e 2. Dados do curso.
    page.push(...inBox(student.name, 217, 402, 768, 26, 15, {
        bold: true
    }), ...inBox(student.cpf, 126, 438, 372, 26, 15), ...inBox(student.phone, 703, 438, 282, 26, 15), ...inBox(course.name, 143, 540, 534, 27, 15), ...inBox(course.group, 767, 540, 218, 27, 15), ...inBox(course.start, 248, 579, 200, 31, 15, {
        align: 'center'
    }), ...inBox(course.end, 561, 579, 196, 31, 15, {
        align: 'center'
    }), ...inBox(course.lessons, 898, 580, 87, 28, 15, {
        align: 'center'
    }), ...inBox(course.place, 222, 621, 763, 27, 15));
    // 3. Compromissos: texto integral da versão publicada.
    let size = 14, lines = flow(values.blocks, 900, size);
    const capacity = (s)=>Math.floor((936 - 726) / (s * 1.38)) - 1;
    while(lines.length > capacity(size) && size > 12.5){
        size -= 0.25;
        lines = flow(values.blocks, 900, size);
    }
    const first = placeLines(lines, 84, 726, size, ()=>982, 936);
    page.push(...first.items);
    const pages = [];
    let rest = first.rest;
    if (rest.length) page.push({
        kind: 'text',
        x: 990,
        y: 938,
        size: 11,
        runs: [
            {
                text: 'continua na página seguinte',
                bold: true
            }
        ],
        align: 'right',
        color: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["wine"]
    });
    // 4. Aceite e autorização.
    if (signature) {
        page.push({
            kind: 'check',
            x: 80,
            y: 1030,
            size: 26,
            color: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["wine"]
        });
        page.push(...inBox(`${signature.place}, ${signature.dateLabel}`, 570, 1047, 418, 35, 15, {
            align: 'center'
        }));
        if (signature.electronic) page.push(...electronicBlock(signature.electronic));
        else if (signature.image) page.push({
            kind: 'signature',
            x: 300,
            y: 1114,
            w: 460,
            h: 100
        });
    }
    page.push(...inBox(student.name, 262, 1266, 300, 29, 14), ...inBox(student.cpf, 693, 1266, 242, 29, 14));
    page.push(...footer(values));
    pages.push({
        background: 'termo',
        ...TERM,
        items: page
    });
    // Continuação: mesmo cabeçalho e rodapé, o restante do texto dentro de uma moldura no papel.
    while(rest.length){
        const placed = placeLines(rest, 84, 352, size, (y)=>y > 1170 ? 870 : 980, 1280);
        const items = [
            {
                kind: 'box',
                x: 62,
                y: 330,
                w: 941,
                h: Math.max(160, placed.y + 26 - 330),
                stroke: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["wine"],
                radius: 14
            },
            {
                kind: 'text',
                x: 84,
                y: 318,
                size: 19,
                runs: [
                    {
                        text: '3. COMPROMISSOS DO(A) ALUNO(A) - continuação',
                        bold: true
                    }
                ],
                color: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["wine"]
            },
            ...placed.items,
            ...footer(values)
        ];
        pages.push({
            background: 'termo-continuacao',
            ...TERM,
            items
        });
        rest = placed.rest;
    }
    // Numeração discreta e o código de autenticação no pé de cada página.
    pages.forEach((item, index)=>item.items.push({
            kind: 'text',
            x: 527,
            y: 1482,
            size: 10,
            color: '#f3dcc0',
            align: 'center',
            runs: [
                {
                    text: [
                        values.code && `Autenticação ${values.code}`,
                        `Termo de compromisso · versão ${values.version}`,
                        pages.length > 1 && `página ${index + 1} de ${pages.length}`
                    ].filter(Boolean).join(' · ')
                }
            ]
        }));
    return {
        kind: 'termo',
        title: 'Termo de Compromisso',
        fileName: `termo-de-compromisso-${slug(student.name)}.pdf`,
        pages,
        code: values.code
    };
}
function footer(values) {
    const contact = (text, x, w)=>{
        const fitted = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["fitLine"])(text, w, 14, 9.5);
        return fitted.text ? [
            {
                kind: 'text',
                x,
                y: 1433,
                size: fitted.size,
                runs: [
                    {
                        text: fitted.text
                    }
                ],
                color: '#fbf1e1'
            }
        ] : [];
    };
    return [
        ...contact(values.company.whatsapp, 355, 104),
        ...contact(values.company.instagram, 523, 118),
        ...contact(values.company.site, 700, 182)
    ];
}
const months = [
    'janeiro',
    'fevereiro',
    'março',
    'abril',
    'maio',
    'junho',
    'julho',
    'agosto',
    'setembro',
    'outubro',
    'novembro',
    'dezembro'
];
// "dd/mm/aaaa" nas linhas "____, ___ de ______ de 20__" da arte.
function dateLine(city, date, at, base) {
    const [day, month, year] = date.split('/');
    if (!day || !month || !year) return onLine(city, at.city[0], base, at.city[1] - at.city[0], 12, 'center');
    return [
        ...onLine(city, at.city[0], base, at.city[1] - at.city[0], 12, 'center'),
        ...onLine(day, at.day[0], base, at.day[1] - at.day[0], 12, 'center'),
        ...onLine(months[Number(month) - 1] ?? month, at.month[0], base, at.month[1] - at.month[0], 12, 'center'),
        ...onLine(year.slice(2), at.year[0], base, at.year[1] - at.year[0], 12, 'center')
    ];
}
// Contatos do grupo no rodapé escuro das duas metades, ao lado dos ícones da arte.
function formFooter(company, spots) {
    return [
        company.whatsapp,
        company.instagram,
        company.site
    ].flatMap((text, index)=>{
        const fitted = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["fitLine"])(text, spots[index][1] - spots[index][0], 12, 7.5);
        return fitted.text ? [
            {
                kind: 'text',
                x: spots[index][0],
                y: 1437,
                size: fitted.size,
                runs: [
                    {
                        text: fitted.text
                    }
                ],
                color: '#fbf1e1'
            }
        ] : [];
    });
}
function enrollmentFormDocument(values) {
    const { student, course, enrollment, company } = values;
    const gender = student.gender.trim().toUpperCase().slice(0, 1);
    const items = [
        // 1. Dados do(a) aluno(a)
        ...onLine(student.name, 142, 366, 346),
        ...onLine(student.cpf, 75, 391, 191),
        ...onLine(student.rg, 312, 391, 176),
        ...onLine(student.birth, 165, 417, 143),
        ...mark(gender === 'M', 404.5, 411),
        ...mark(gender === 'F', 462, 411),
        ...onLine(student.street, 107, 443, 268),
        ...onLine(student.number, 412, 443, 76),
        ...onLine(student.neighborhood, 87, 467, 187),
        ...onLine(student.city, 345, 467, 143),
        ...onLine(student.state, 67, 491, 38, 12, 'center'),
        ...onLine(student.cep, 157, 491, 117),
        // 3. Informações do curso e 4. Horário
        ...mark(course.level === 'INICIANTE', 104.5, 719),
        ...mark(course.level === 'INTERMEDIARIO', 206.5, 719),
        ...mark(course.level === 'AVANCADO', 339, 719),
        ...onLine(course.group, 92, 745, 221),
        ...onLine(course.start, 178, 767, 135),
        ...onLine(course.end, 345, 767, 133),
        ...onLine(course.place, 145, 790, 333),
        ...onLine(course.days, 155, 867, 329),
        ...onLine(course.time, 130, 890, 222),
        // 5. Contato
        ...onLine(student.phone, 176, 966, 308),
        ...onLine(student.email, 92, 988, 392),
        // 6. Documentos e aceites; no canto do quadro da assinatura, o QR da matrícula (o mesmo da chamada).
        {
            kind: 'box',
            x: 55,
            y: 1201,
            w: 44,
            h: 44,
            fill: '#ffffff',
            radius: 3
        },
        {
            kind: 'qr',
            x: 56,
            y: 1202,
            size: 42,
            value: enrollment.qr
        },
        ...mark(Boolean(values.signature), 55, 1068),
        ...mark(Boolean(values.signature), 55, 1129),
        ...dateLine(company.city, enrollment.date, {
            city: [
                37,
                196
            ],
            day: [
                207,
                244
            ],
            month: [
                272,
                390
            ],
            year: [
                436,
                482
            ]
        }, 1172),
        {
            kind: 'text',
            x: 264,
            y: 1189,
            size: 10.5,
            align: 'center',
            color: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["wine"],
            runs: [
                {
                    text: `Inscrição ${enrollment.code} · `
                },
                {
                    text: enrollment.confirmed ? 'confirmada' : 'aguardando pagamento',
                    bold: true
                }
            ]
        },
        // Termo (metade direita): 1. Identificação e 2. Dados do curso.
        ...onLine(student.name, 662, 428, 358),
        ...onLine(student.cpf, 595, 451, 161),
        ...onLine(student.phone, 887, 451, 133),
        ...onLine(course.group, 611, 550, 219),
        ...onLine(course.start, 673, 572, 136),
        ...onLine(course.end, 885, 572, 135),
        ...onLine(course.lessons, 660, 595, 51, 12, 'center'),
        ...onLine(course.place, 664, 618, 353),
        ...dateLine(company.city, enrollment.date, {
            city: [
                642,
                781
            ],
            day: [
                791,
                827
            ],
            month: [
                854,
                945
            ],
            year: [
                985,
                1017
            ]
        }, 1108),
        ...values.signature ? [
            {
                kind: 'signature',
                x: 106,
                y: 1200,
                w: 360,
                h: 44
            },
            {
                kind: 'signature',
                x: 600,
                y: 1148,
                w: 384,
                h: 54
            }
        ] : [],
        ...formFooter(company, [
            [
                110,
                194
            ],
            [
                241,
                324
            ],
            [
                362,
                502
            ]
        ]),
        ...formFooter(company, [
            [
                581,
                662
            ],
            [
                708,
                790
            ],
            [
                826,
                954
            ]
        ])
    ];
    return {
        kind: 'ficha',
        title: 'Ficha de Inscrição',
        fileName: `ficha-de-inscricao-${slug(student.name)}.pdf`,
        pages: [
            {
                background: 'ficha',
                ...FORM,
                items
            }
        ],
        code: enrollment.code
    };
}
const TICKET_PRINT_MM = 72;
function ticketDocument(values) {
    const white = '#ffffff', title = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["fitLine"])(values.title.toUpperCase(), 600, 50, 26, true);
    const subtitle = values.subtitle ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["fitLine"])(values.subtitle, 600, 24, 15, true) : null;
    const center = (text, x, y, w, size, options = {})=>{
        const fitted = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["fitLine"])(text, w, size, options.min ?? size * 0.6, options.bold);
        return fitted.text ? [
            {
                kind: 'text',
                x,
                y,
                size: fitted.size,
                runs: [
                    {
                        text: fitted.text,
                        bold: options.bold
                    }
                ],
                align: 'center',
                color: options.color
            }
        ] : [];
    };
    const left = (text, x, y, w, size, bold = true)=>{
        const fitted = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["fitLine"])(text, w, size, size * 0.55, bold);
        return fitted.text ? [
            {
                kind: 'text',
                x,
                y,
                size: fitted.size,
                runs: [
                    {
                        text: fitted.text,
                        bold
                    }
                ]
            }
        ] : [];
    };
    const items = [
        {
            kind: 'text',
            x: 528,
            y: subtitle ? 540 : 556,
            size: title.size,
            runs: [
                {
                    text: title.text,
                    bold: true
                }
            ],
            align: 'center',
            color: white
        },
        ...subtitle ? [
            {
                kind: 'text',
                x: 528,
                y: 580,
                size: subtitle.size,
                runs: [
                    {
                        text: subtitle.text,
                        bold: true
                    }
                ],
                align: 'center',
                color: white
            }
        ] : [],
        ...left(values.dateLine.toUpperCase(), 240, 692, 268, 36),
        ...left(values.yearLine.toUpperCase(), 240, 738, 268, 36),
        ...left(values.timeLabel.toUpperCase(), 680, 690, 258, 24, false),
        ...left(values.time, 680, 738, 258, 42),
        ...left(values.place, 232, 817, 650, 25),
        ...left(values.attraction, 300, 926, 485, 36),
        ...center(values.highlights.filter(Boolean).join('  |  ').toUpperCase(), 512, 1015, 730, 22, {
            bold: true,
            color: white,
            min: 12
        }),
        {
            kind: 'box',
            x: 196,
            y: 1078,
            w: 228,
            h: 228,
            fill: white,
            radius: 6
        },
        {
            kind: 'qr',
            x: 200,
            y: 1082,
            size: 220,
            value: values.code
        },
        ...center(values.code, 310, 1322, 250, 17, {
            bold: true
        }),
        ...center('NÚMERO DO', 705, 1114, 250, 26, {
            bold: true
        }),
        ...center('INGRESSO', 705, 1148, 250, 26, {
            bold: true
        }),
        ...center(values.number ? `Nº ${values.number}` : 'S/N', 705, 1262, 270, 74, {
            bold: true
        }),
        ...center([
            values.holder,
            values.kind
        ].filter(Boolean).join(' · '), 705, 1324, 340, 17)
    ];
    const printWidth = TICKET_PRINT_MM / 25.4 * 72;
    return {
        kind: 'ingresso',
        title: 'Ingresso',
        fileName: `ingresso-${slug(values.number || values.code)}.pdf`,
        pages: [
            {
                background: 'ingresso',
                ...TICKET,
                items,
                printWidth
            }
        ],
        code: values.code
    };
}
function receiptDocument(values) {
    const rows = [
        values.course,
        values.student,
        values.partner,
        values.amount,
        values.date,
        values.method
    ];
    const items = rows.flatMap((value, index)=>inBox(value, 312, 301 + index * 43, 390, 30, 15, {
            bold: index === 3
        }));
    items.push({
        kind: 'box',
        x: 66,
        y: 597,
        w: 166,
        h: 151,
        fill: paper,
        radius: 6
    }, {
        kind: 'box',
        x: 74,
        y: 597,
        w: 151,
        h: 151,
        fill: '#ffffff',
        radius: 4
    }, {
        kind: 'qr',
        x: 77,
        y: 600,
        size: 145,
        value: values.qr
    }, ...inBox(values.code, 39, 781, 214, 34, 15, {
        bold: true,
        align: 'center'
    }));
    return {
        kind: 'comprovante',
        title: 'Comprovante de Compra',
        fileName: `comprovante-${slug(values.code)}.pdf`,
        pages: [
            {
                background: 'comprovante',
                ...RECEIPT,
                items
            }
        ],
        code: values.code
    };
}
const slug = (value)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["clean"])(value).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'documento';
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/services/media/policy.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "MEDIA_ROUTE",
    ()=>MEDIA_ROUTE,
    "extensionFor",
    ()=>extensionFor,
    "formatsFor",
    ()=>formatsFor,
    "imageTypes",
    ()=>imageTypes,
    "isStaffPhotoKey",
    ()=>isStaffPhotoKey,
    "mediaLimits",
    ()=>mediaLimits,
    "mediaProblem",
    ()=>mediaProblem,
    "mediaUrlFor",
    ()=>mediaUrlFor,
    "storedMediaUrl",
    ()=>storedMediaUrl,
    "storedStaffPhotoUrl",
    ()=>storedStaffPhotoUrl,
    "typesFor",
    ()=>typesFor,
    "videoTypes",
    ()=>videoTypes
]);
const mediaLimits = {
    files: 1000,
    bytes: 5 * 1024 * 1024
};
const imageTypes = [
    'image/jpeg',
    'image/png',
    'image/webp'
];
const videoTypes = [
    'video/mp4',
    'video/webm'
];
const formatsFor = (kind)=>kind === 'image' ? [
        'jpg',
        'jpeg',
        'png',
        'webp'
    ] : [
        'mp4',
        'webm'
    ];
const typesFor = (kind)=>kind === 'image' ? imageTypes : videoTypes;
const extensions = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'video/mp4': 'mp4',
    'video/webm': 'webm'
};
const extensionFor = (type)=>extensions[type];
function mediaProblem(file, kind, types) {
    const accepted = kind === 'image' ? imageTypes : videoTypes;
    if (!accepted.includes(file.type) || types && !types.includes(file.type)) return kind === 'image' ? 'Use uma imagem JPG, PNG ou WebP compatível com este campo.' : 'Use um vídeo MP4 ou WebM.';
    if (!Number.isInteger(file.size) || file.size <= 0) return 'O arquivo está vazio ou é inválido.';
    if (file.size > mediaLimits.bytes) return 'Cada arquivo pode ter até 5 MB.';
    return null;
}
const MEDIA_ROUTE = '/api/media/';
const mediaUrlFor = (key)=>MEDIA_ROUTE + key;
const isStaffPhotoKey = (key)=>/^privado\/(?:[a-z0-9_-]+\/)+equipe\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|jpeg|png|webp)$/i.test(key);
const storedStaffPhotoUrl = (value)=>value.startsWith(MEDIA_ROUTE) && isStaffPhotoKey(value.slice(MEDIA_ROUTE.length));
function storedMediaUrl(value, kind) {
    const match = /^\/api\/media\/public\/(?:[a-z0-9_-]+\/)+[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.([a-z0-9]+)$/i.exec(value);
    return Boolean(match && (kind ? formatsFor(kind) : [
        ...formatsFor('image'),
        ...formatsFor('video')
    ]).includes(match[1].toLowerCase()));
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/services/media/upload.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "getMediaUsage",
    ()=>getMediaUsage,
    "uploadMedia",
    ()=>uploadMedia
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$media$2f$policy$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/media/policy.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/mode.ts [app-client] (ecmascript)");
;
;
async function mediaRequest(body, signal) {
    const response = await fetch('/api/midias', {
        method: body ? 'POST' : 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: body ? {
            'Content-Type': 'application/json'
        } : {},
        body: body ? JSON.stringify(body) : undefined,
        signal: signal ?? AbortSignal.timeout(60_000)
    });
    const payload = await response.json().catch(()=>({}));
    if (!response.ok) throw new Error(payload.message || 'Não foi possível enviar o arquivo. Tente novamente.');
    return payload;
}
const getMediaUsage = ()=>mediaRequest();
async function demoStaffPhoto(file, signal) {
    signal?.throwIfAborted();
    const image = await createImageBitmap(file).catch(()=>{
        throw new Error('Não foi possível abrir a foto. Use JPG, PNG ou WebP.');
    });
    try {
        signal?.throwIfAborted();
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, 384 / Math.max(image.width, image.height));
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const drawing = canvas.getContext('2d');
        if (!drawing) throw new Error('Não foi possível preparar a foto.');
        drawing.drawImage(image, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL('image/webp', 0.82);
    } finally{
        image.close();
    }
}
function sendFile(ticket, file, onProgress, signal) {
    return new Promise((resolve, reject)=>{
        const request = new XMLHttpRequest();
        const abort = ()=>request.abort();
        const done = (error)=>{
            signal?.removeEventListener('abort', abort);
            error ? reject(error) : resolve();
        };
        request.open(ticket.method, ticket.url);
        for (const [name, value] of Object.entries(ticket.headers))request.setRequestHeader(name, value);
        request.timeout = 120_000;
        request.upload.onprogress = (event)=>{
            if (event.lengthComputable) onProgress(Math.min(95, Math.round(event.loaded / event.total * 95)));
        };
        request.onload = ()=>done(request.status >= 200 && request.status < 300 ? undefined : new Error('O armazenamento recusou o arquivo. Confira o formato ou tente novamente.'));
        request.onerror = ()=>done(new Error('Falha de conexão no envio. Seu arquivo anterior foi preservado.'));
        request.ontimeout = ()=>done(new Error('O envio demorou demais. Tente novamente.'));
        request.onabort = ()=>done(new DOMException('Envio cancelado.', 'AbortError'));
        if (signal?.aborted) return done(new DOMException('Envio cancelado.', 'AbortError'));
        signal?.addEventListener('abort', abort, {
            once: true
        });
        request.send(file);
    });
}
async function uploadMedia(file, kind, purpose, onProgress, signal) {
    const problem = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$media$2f$policy$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mediaProblem"])(file, kind);
    if (problem) throw new Error(problem);
    if (__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["browserDataMode"] && purpose === 'equipe' && kind === 'image') {
        const url = await demoStaffPhoto(file, signal);
        onProgress(100);
        return {
            asset: {
                id: crypto.randomUUID(),
                url,
                kind,
                bytes: file.size,
                name: file.name
            }
        };
    }
    let ticket;
    try {
        ticket = await mediaRequest({
            action: 'preparar',
            name: file.name,
            type: file.type,
            size: file.size,
            kind,
            purpose
        }, signal);
        await sendFile(ticket, file, onProgress, signal);
        onProgress(95);
        const result = await mediaRequest({
            action: 'concluir',
            id: ticket.id
        }, signal);
        onProgress(100);
        window.dispatchEvent(new Event('cg-media-changed'));
        return result;
    } catch (caught) {
        if (ticket) await mediaRequest({
            action: 'cancelar',
            id: ticket.id
        }).catch(()=>undefined);
        throw caught;
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/services/offline/model.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "OFFLINE_TTL_MS",
    ()=>OFFLINE_TTL_MS,
    "applyQueue",
    ()=>applyQueue,
    "buildSnapshot",
    ()=>buildSnapshot,
    "canOpenOffline",
    ()=>canOpenOffline,
    "expired",
    ()=>expired,
    "processQueue",
    ()=>processQueue,
    "studentByQr",
    ()=>studentByQr
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$pendencies$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/pendencies.ts [app-client] (ecmascript)");
;
const OFFLINE_TTL_MS = 72 * 3_600_000;
function buildSnapshot(data, groupId, staffUserId, now = new Date()) {
    const group = data.groups.find((item)=>item.id === groupId);
    if (!group) throw new Error('Turma não encontrada.');
    const enrollments = data.enrollments.filter((item)=>item.groupId === groupId && item.status === 'ATIVA');
    return {
        groupId,
        title: group.title,
        city: group.city,
        staffUserId,
        preparedAt: now.toISOString(),
        expiresAt: new Date(now.getTime() + OFFLINE_TTL_MS).toISOString(),
        lessons: group.lessons.map((lesson, index)=>({
                id: lesson.id,
                number: index + 1,
                date: lesson.date,
                status: lesson.status
            })),
        students: enrollments.map((item)=>{
            const restriction = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$pendencies$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["restrictionsOf"])(data, item);
            const blocked = restriction.regular ? '' : restriction.reasons.join(', ') || 'pendência';
            return {
                enrollmentId: item.id,
                name: item.participant.name,
                qr: (item.qr ?? '').toUpperCase(),
                blocked
            };
        }).sort((a, b)=>a.name.localeCompare(b.name, 'pt-BR')),
        attendance: Object.fromEntries(enrollments.map((item)=>[
                item.id,
                Object.fromEntries(Object.entries(item.attendance).map(([lesson, record])=>[
                        lesson,
                        record.state
                    ]))
            ]))
    };
}
const expired = (group, now = Date.now())=>new Date(group.expiresAt).getTime() <= now;
function applyQueue(group, ops) {
    const lessons = group.lessons.map((lesson)=>({
            ...lesson
        }));
    const attendance = Object.fromEntries(Object.entries(group.attendance).map(([id, marks])=>[
            id,
            {
                ...marks
            }
        ]));
    for (const op of ops.filter((item)=>item.groupId === group.groupId && item.status !== 'ENVIADA').sort((a, b)=>a.at.localeCompare(b.at))){
        if (op.kind === 'abrir-aula') {
            const lesson = lessons.find((item)=>item.id === op.lessonId);
            if (lesson?.status === 'AGENDADA') lesson.status = 'ABERTA';
        } else if (op.enrollmentId && op.state) (attendance[op.enrollmentId] ??= {})[op.lessonId] = op.state;
    }
    return {
        lessons,
        attendance
    };
}
function canOpenOffline(lessons, lessonId) {
    const index = lessons.findIndex((item)=>item.id === lessonId);
    return index >= 0 && lessons[index].status === 'AGENDADA' && lessons.slice(0, index).every((item)=>item.status === 'ENCERRADA');
}
const studentByQr = (group, code)=>{
    const clean = code.trim().toUpperCase();
    return clean ? group.students.find((item)=>item.qr && item.qr === clean) : undefined;
};
async function processQueue(ops, staffUserId, send, now = ()=>new Date()) {
    const changed = [];
    let stopped = false;
    for (const op of [
        ...ops
    ].filter((item)=>item.status === 'PENDENTE').sort((a, b)=>a.at.localeCompare(b.at))){
        if (op.staffUserId !== staffUserId) {
            changed.push({
                ...op,
                status: 'CONFLITO',
                message: 'Registrado com outro usuário da equipe. Entre com a mesma conta para enviar ou descarte.'
            });
            continue;
        }
        try {
            await send(op);
            changed.push({
                ...op,
                status: 'ENVIADA',
                sentAt: now().toISOString(),
                message: undefined
            });
        } catch (caught) {
            const error = caught;
            const status = typeof error?.status === 'number' ? error.status : 0;
            if (status === 0 || status >= 500 || status === 401 || status === 429) {
                changed.push({
                    ...op,
                    attempts: op.attempts + 1,
                    message: status === 401 ? 'Sessão expirada: entre de novo para enviar.' : error?.message || 'Sem conexão.'
                });
                stopped = true;
                break;
            }
            changed.push({
                ...op,
                status: 'CONFLITO',
                attempts: op.attempts + 1,
                message: error?.message || 'O servidor recusou este registro.'
            });
        }
    }
    return {
        changed,
        stopped
    };
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/services/offline/store.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "clearOffline",
    ()=>clearOffline,
    "discardOp",
    ()=>discardOp,
    "offlineChanged",
    ()=>offlineChanged,
    "offlineGroups",
    ()=>offlineGroups,
    "offlineOps",
    ()=>offlineOps,
    "prepareGroup",
    ()=>prepareGroup,
    "queueOp",
    ()=>queueOp,
    "refreshPrepared",
    ()=>refreshPrepared,
    "removeGroup",
    ()=>removeGroup,
    "retryOp",
    ()=>retryOp,
    "staffKey",
    ()=>staffKey,
    "syncNow",
    ()=>syncNow
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$workflow$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/workflow.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$offline$2f$model$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/offline/model.ts [app-client] (ecmascript)");
;
;
// Guarda da chamada offline no IndexedDB do navegador (turmas preparadas e fila de registros).
const DB = 'gd-offline';
const GROUPS = 'turmas';
const OPS = 'operacoes';
const KEEP_SENT = 50;
const offlineChanged = 'cg-offline-changed';
const available = ()=>typeof indexedDB !== 'undefined';
let opening = null;
function db() {
    return opening ??= new Promise((resolve, reject)=>{
        const request = indexedDB.open(DB, 1);
        request.onupgradeneeded = ()=>{
            request.result.createObjectStore(GROUPS, {
                keyPath: 'groupId'
            });
            request.result.createObjectStore(OPS, {
                keyPath: 'id'
            });
        };
        request.onsuccess = ()=>resolve(request.result);
        request.onerror = ()=>{
            opening = null;
            reject(request.error);
        };
    });
}
async function run(store, mode, work) {
    const database = await db();
    return new Promise((resolve, reject)=>{
        const transaction = database.transaction(store, mode);
        const request = work(transaction.objectStore(store));
        transaction.oncomplete = ()=>resolve(request ? request.result : undefined);
        transaction.onerror = ()=>reject(transaction.error);
    });
}
const notify = ()=>{
    if ("TURBOPACK compile-time truthy", 1) window.dispatchEvent(new Event(offlineChanged));
};
async function offlineGroups() {
    if (!available()) return [];
    const groups = await run(GROUPS, 'readonly', (store)=>store.getAll()) ?? [];
    const stale = groups.filter((group)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$offline$2f$model$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["expired"])(group));
    for (const group of stale)await run(GROUPS, 'readwrite', (store)=>{
        store.delete(group.groupId);
    });
    return groups.filter((group)=>!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$offline$2f$model$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["expired"])(group));
}
async function offlineOps() {
    if (!available()) return [];
    return (await run(OPS, 'readonly', (store)=>store.getAll()) ?? []).sort((a, b)=>a.at.localeCompare(b.at));
}
const staffKey = (data)=>data.staff?.userId ?? data.staff?.role ?? '';
async function prepareGroup(data, groupId, quiet = false) {
    const staffUserId = staffKey(data);
    if (!staffUserId) throw new Error('Entre no painel para preparar a turma.');
    const snapshot = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$offline$2f$model$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildSnapshot"])(data, groupId, staffUserId);
    await run(GROUPS, 'readwrite', (store)=>{
        store.put(snapshot);
    });
    if (!quiet) notify();
    return snapshot;
}
async function refreshPrepared(data) {
    if (!available()) return;
    for (const group of (await offlineGroups()))if (data.groups.some((item)=>item.id === group.groupId)) await prepareGroup(data, group.groupId, true);
    notify();
}
async function removeGroup(groupId) {
    await run(GROUPS, 'readwrite', (store)=>{
        store.delete(groupId);
    });
    notify();
}
const newId = ()=>(crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`).replace(/[^\w-]/g, '');
async function queueOp(op) {
    const full = {
        ...op,
        id: newId(),
        status: 'PENDENTE',
        attempts: 0,
        at: new Date().toISOString()
    };
    await run(OPS, 'readwrite', (store)=>{
        store.put(full);
    });
    notify();
    return full;
}
async function retryOp(id) {
    const op = (await offlineOps()).find((item)=>item.id === id);
    if (op) await run(OPS, 'readwrite', (store)=>{
        store.put({
            ...op,
            status: 'PENDENTE',
            message: undefined
        });
    });
    notify();
}
async function discardOp(id) {
    await run(OPS, 'readwrite', (store)=>{
        store.delete(id);
    });
    notify();
}
const send = (op)=>op.kind === 'abrir-aula' ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$workflow$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["changeLesson"])(op.groupId, op.lessonId, 'abrir') : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$workflow$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["registerAttendance"])(op.groupId, op.lessonId, op.identifier ?? '', op.state ?? 'PRESENTE', op.reason ?? '', {
        at: op.at,
        id: op.id
    });
let syncing = null;
function syncNow(staffUserId) {
    return syncing ??= (async ()=>{
        try {
            const ops = await offlineOps();
            const { changed, stopped } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$offline$2f$model$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["processQueue"])(ops, staffUserId, send);
            for (const op of changed)await run(OPS, 'readwrite', (store)=>{
                store.put(op);
            });
            const sent = (await offlineOps()).filter((item)=>item.status === 'ENVIADA').sort((a, b)=>(b.sentAt ?? '').localeCompare(a.sentAt ?? ''));
            for (const old of sent.slice(KEEP_SENT))await run(OPS, 'readwrite', (store)=>{
                store.delete(old.id);
            });
            if (typeof localStorage !== 'undefined' && changed.some((item)=>item.status === 'ENVIADA')) localStorage.setItem('cg_offline_ultimo_envio', new Date().toISOString());
            notify();
            return {
                sent: changed.filter((item)=>item.status === 'ENVIADA').length,
                conflicts: changed.filter((item)=>item.status === 'CONFLITO').length,
                stopped
            };
        } finally{
            syncing = null;
        }
    })();
}
async function clearOffline() {
    if (available()) {
        await run(GROUPS, 'readwrite', (store)=>{
            store.clear();
        });
        await run(OPS, 'readwrite', (store)=>{
            store.clear();
        });
    }
    navigator.serviceWorker?.controller?.postMessage('limpar');
    notify();
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/services/site/siteContent.ts [app-client] (ecmascript)",((__turbopack_context__) => {


// Conteúdo editável da landing (Configurações › Site). Os valores abaixo são o texto original do site;
// o que a equipe salvar no painel substitui campo a campo, e o que ficar em branco volta ao original.
__turbopack_context__.s([
    "defaultCompany",
    ()=>defaultCompany,
    "defaultSiteContent",
    ()=>defaultSiteContent,
    "formatWhatsapp",
    ()=>formatWhatsapp,
    "isDataImage",
    ()=>isDataImage,
    "mergeCompany",
    ()=>mergeCompany,
    "mergeSiteContent",
    ()=>mergeSiteContent
]);
const defaultSiteContent = {
    hero: {
        eyebrow: 'Grupo de Danças • desde 2012',
        title: 'Tradição',
        script: 'que se dança',
        text: 'Há mais de 13 anos formando dançarinos, amizades e histórias.',
        highlight: 'Venha para o baile, entre numa turma ou comece hoje pelas aulas online.',
        poster: '/assets/bg-hero.png',
        video: '/videos/v1.mp4'
    },
    experiences: {
        script: 'e aí, tchê?',
        title: 'O que você quer viver?',
        dance: 'Ingresso pela loja, QR code direto na sua conta. É só chegar e dançar.',
        learn: 'No salão com a turma ou em casa no seu ritmo. Não precisa ter par nem experiência.',
        wear: 'Pilcha, acessórios e a camiseta oficial para levar o Coração Gaúcho com você.'
    },
    journey: {
        script: 'a jornada',
        title: 'Do primeiro passo\nà formatura.',
        steps: [
            {
                title: 'Inscrição',
                text: 'Taxa única, sem mensalidade. Não precisa ter par.'
            },
            {
                title: '10 aulas',
                text: 'Um encontro por semana, roupa confortável, no seu tempo.'
            },
            {
                title: 'Ritmos',
                text: 'Bugio, marchinha, vanera, chamamé, milonga, valsa e xote.'
            },
            {
                title: 'Formatura',
                text: 'O Baile de Formatura, com família e amigos na plateia.'
            }
        ],
        note: 'Prefere começar de casa?'
    },
    founders: {
        eyebrow: 'Quem conduz a roda',
        title: 'Mais que professores.',
        highlight: 'Família.',
        text: 'O professor Alan de Abreu conduz cada turma respeitando o tempo de cada aluno. Eliane transforma cada encontro num lugar leve, acolhedor e familiar. Juntos, mantêm viva a tradição gaúcha desde 2012.',
        photo: '/assets/Foto_sobre_1.jpg',
        photoAlt: 'Professor Alan de Abreu e Eliane dançando',
        signature: 'Alan & Eliane',
        stats: [
            {
                value: 13,
                suffix: '+',
                label: 'anos de história'
            },
            {
                value: 500,
                suffix: '+',
                label: 'alunos'
            },
            {
                value: 100,
                suffix: '+',
                label: 'eventos'
            },
            {
                value: 1000,
                suffix: '+',
                label: 'famílias'
            }
        ]
    },
    graduations: {
        script: 'formaturas',
        title: 'Cada turma, uma noite\ninesquecível.'
    },
    contact: {
        script: 'dúvida?',
        title: 'Chama no WhatsApp.',
        text: 'Nosso assistente responde na hora, a qualquer hora, e encaminha você para a pessoa certa do grupo. Escolha um assunto:',
        chat: [
            'Bah, seja bem-vindo ao Coração Gaúcho! 💚❤️💛 Como posso te ajudar?',
            'Quero aprender a dançar, mas não tenho par 😅',
            'Sem problema nenhum! No curso não precisa de par. Já te passo as próximas turmas e te coloco em contato com a equipe do grupo pra fazer a inscrição.'
        ]
    },
    social: {
        script: 'siga o fandango',
        instagramText: 'Bastidores, bailes e as turmas em ação.',
        youtubeText: 'Apresentações completas e vídeos dos bailes.'
    },
    footer: {
        about: 'Tradição gaúcha, cultura e dança que conectam gerações desde 2012.'
    }
};
const defaultCompany = {
    name: 'Grupo de Danças Coração Gaúcho',
    legalName: '',
    cnpj: '',
    email: 'contato@coracaogaucho.com.br',
    whatsapp: '554892210952',
    hours: 'Seg. a sex., 13h30–22h • Sáb., 8h–12h',
    address: '',
    city: 'Palhoça',
    state: 'SC',
    pixKey: '',
    instagramUrl: 'https://www.instagram.com/gdcoracaogaucho/',
    instagramHandle: '@gdcoracaogaucho',
    youtubeUrl: 'https://www.youtube.com/@nossoscaminhos_gdcoracaogaucho',
    youtubeHandle: 'Nossos Caminhos',
    logo: '/assets/logo.jpg',
    site: 'gdcoracaogaucho.com.br'
};
const filled = (base, saved)=>{
    const result = {
        ...base
    };
    for (const key of Object.keys(base)){
        const value = saved?.[key];
        const original = base[key];
        if (typeof original === 'string' && typeof value === 'string' && value.trim()) result[key] = value;
        else if (typeof original === 'number' && typeof value === 'number' && Number.isFinite(value)) result[key] = value;
        else if (Array.isArray(original) && Array.isArray(value) && value.length === original.length) result[key] = original.map((item, index)=>{
            const savedItem = value[index];
            if (item && typeof item === 'object') return filled(item, savedItem && typeof savedItem === 'object' && !Array.isArray(savedItem) ? savedItem : undefined);
            return typeof savedItem === typeof item && (typeof savedItem !== 'string' || savedItem.trim()) ? savedItem : item;
        });
    }
    return result;
};
function mergeSiteContent(saved) {
    const result = {};
    for (const section of Object.keys(defaultSiteContent))result[section] = filled(defaultSiteContent[section], saved?.[section]);
    return result;
}
const mergeCompany = (saved)=>filled(defaultCompany, saved);
const formatWhatsapp = (digits)=>{
    const d = digits.replace(/\D/g, '');
    const m = d.match(/^(\d{2})(\d{2})(\d{4,5})(\d{4})$/);
    return m ? `+${m[1]} ${m[2]} ${m[3]}-${m[4]}` : d;
};
const isDataImage = (src)=>src.startsWith('data:');
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/services/site/useSiteContent.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "sitePreviewMessage",
    ()=>sitePreviewMessage,
    "sitePreviewReady",
    ()=>sitePreviewReady,
    "useSiteContent",
    ()=>useSiteContent
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$whatsapp$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/components/site/whatsapp.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/mode.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$storage$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/local/storage.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$site$2f$siteContent$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/site/siteContent.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
const initial = {
    content: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$site$2f$siteContent$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["defaultSiteContent"],
    company: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$site$2f$siteContent$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["defaultCompany"]
};
let cache = {
    raw: null,
    state: initial
};
// No modo local, o que a equipe salva em Configurações › Site fica neste navegador.
// A primeira pintura usa o texto original (igual ao do servidor) e troca logo depois de montar.
function read() {
    const raw = localStorage.getItem(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$storage$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["localKey"]);
    if (raw === cache.raw) return cache.state;
    let state = initial;
    try {
        const data = raw ? JSON.parse(raw) : {};
        state = {
            content: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$site$2f$siteContent$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mergeSiteContent"])(data.siteContent),
            company: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$site$2f$siteContent$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mergeCompany"])(data.company)
        };
    } catch  {}
    cache = {
        raw,
        state
    };
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$whatsapp$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setWhatsappNumber"])(state.company.whatsapp);
    return state;
}
// Modo servidor: o conteúdo salvo pela equipe vem do banco (GET /api/public/site), uma vez por carregamento.
let remote;
function fetchRemote() {
    remote ??= fetch('/api/public/site', {
        credentials: 'same-origin'
    }).then((response)=>response.ok ? response.json() : {}).then((data)=>{
        const state = {
            content: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$site$2f$siteContent$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mergeSiteContent"])(data.siteContent ?? undefined),
            company: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$site$2f$siteContent$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mergeCompany"])(data.company ?? undefined)
        };
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$components$2f$site$2f$whatsapp$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setWhatsappNumber"])(state.company.whatsapp);
        return state;
    }).catch(()=>{
        remote = undefined;
        return initial;
    });
    return remote;
}
const sitePreviewMessage = 'cg-site-previa';
const sitePreviewReady = 'cg-site-previa-pronta';
let preview;
const previewListeners = new Set();
const inPreview = ()=>window.parent !== window && new URLSearchParams(window.location.search).has('previa');
function listenPreview() {
    if (window.cgPreview) return;
    window.cgPreview = true;
    window.addEventListener('message', (event)=>{
        if (event.origin !== window.location.origin || event.data?.type !== sitePreviewMessage) return;
        preview = {
            content: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$site$2f$siteContent$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mergeSiteContent"])(event.data.content),
            company: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$site$2f$siteContent$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mergeCompany"])(event.data.company)
        };
        previewListeners.forEach((listener)=>listener(preview));
    });
    window.parent.postMessage({
        type: sitePreviewReady
    }, window.location.origin);
}
function useSiteContent() {
    _s();
    const [state, setState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(initial);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useSiteContent.useEffect": ()=>{
            if (inPreview()) {
                listenPreview();
                if (preview) setState(preview);
                previewListeners.add(setState);
                return ({
                    "useSiteContent.useEffect": ()=>{
                        previewListeners.delete(setState);
                    }
                })["useSiteContent.useEffect"];
            }
            if (__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["serverDataMode"]) {
                let alive = true;
                void fetchRemote().then({
                    "useSiteContent.useEffect": (value)=>{
                        if (alive) setState(value);
                    }
                }["useSiteContent.useEffect"]);
                return ({
                    "useSiteContent.useEffect": ()=>{
                        alive = false;
                    }
                })["useSiteContent.useEffect"];
            }
            if (!__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$mode$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["localDataMode"]) return;
            const load = {
                "useSiteContent.useEffect.load": ()=>setState(read())
            }["useSiteContent.useEffect.load"];
            load();
            window.addEventListener(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$storage$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["localChanged"], load);
            window.addEventListener('storage', load);
            return ({
                "useSiteContent.useEffect": ()=>{
                    window.removeEventListener(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$local$2f$storage$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["localChanged"], load);
                    window.removeEventListener('storage', load);
                }
            })["useSiteContent.useEffect"];
        }
    }["useSiteContent.useEffect"], []);
    return state;
}
_s(useSiteContent, "lnPIySODGKsKWB519E38Gkn2q7w=");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
})]);})()

//# sourceMappingURL=src_app__shared_services_1m5tlx7nx2_ag._.js.map