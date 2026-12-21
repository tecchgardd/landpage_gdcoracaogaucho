(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,"[project]/src/app/_shared/services/documents/pdf.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "backgroundFile",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["backgroundFile"],
    "renderPdf",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$pdf$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["renderPdf"]
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$pdf$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/app/_shared/services/documents/pdf.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/documents/layout.ts [app-client] (ecmascript)");
}),"[project]/src/app/_shared/services/documents/pdf.ts [app-client] (ecmascript) <locals>",((__turbopack_context__) => {


__turbopack_context__.s([
    "renderPdf",
    ()=>renderPdf
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$qrcode$2f$lib$2f$browser$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/qrcode/lib/browser.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$pdf$2d$lib$2f$es$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/pdf-lib/es/index.js [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$pdf$2d$lib$2f$es$2f$api$2f$PDFDocument$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__PDFDocument$3e$__ = __turbopack_context__.i("[project]/node_modules/pdf-lib/es/api/PDFDocument.js [app-client] (ecmascript) <export default as PDFDocument>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$pdf$2d$lib$2f$es$2f$api$2f$StandardFonts$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/pdf-lib/es/api/StandardFonts.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$pdf$2d$lib$2f$es$2f$api$2f$colors$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/pdf-lib/es/api/colors.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/_shared/services/documents/layout.ts [app-client] (ecmascript)");
;
;
;
;
const hex = (value = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ink"])=>{
    const n = Number.parseInt(value.replace('#', ''), 16);
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$pdf$2d$lib$2f$es$2f$api$2f$colors$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rgb"])((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255);
};
async function renderPdf(doc, load, signaturePng, meta = {}) {
    const pdf = await __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$pdf$2d$lib$2f$es$2f$api$2f$PDFDocument$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__PDFDocument$3e$__["PDFDocument"].create();
    pdf.setTitle(doc.title);
    pdf.setAuthor('Grupo de Danças Coração Gaúcho');
    pdf.setCreator('Coração Gaúcho');
    pdf.setProducer('Coração Gaúcho');
    if (meta.subject) pdf.setSubject(meta.subject);
    if (meta.keywords) pdf.setKeywords(meta.keywords);
    // Data fixa para o mesmo documento gerar os mesmos bytes (o hash do termo assinado não depende da hora do download).
    pdf.setCreationDate(new Date(0));
    pdf.setModificationDate(new Date(0));
    const regular = await pdf.embedFont(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$pdf$2d$lib$2f$es$2f$api$2f$StandardFonts$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["StandardFonts"].Helvetica), bold = await pdf.embedFont(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$pdf$2d$lib$2f$es$2f$api$2f$StandardFonts$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["StandardFonts"].HelveticaBold);
    const backgrounds = new Map();
    const signature = signaturePng ? await pdf.embedPng(signaturePng) : undefined;
    for (const source of doc.pages){
        // A4 de largura (595,28 pt) ou a largura própria da página; a altura acompanha a proporção da arte.
        const W = source.printWidth ?? 595.28, scale = W / source.width, H = source.height * scale;
        const page = pdf.addPage([
            W,
            H
        ]);
        if (!backgrounds.has(source.background)) backgrounds.set(source.background, await pdf.embedJpg(await load(source.background)));
        page.drawImage(backgrounds.get(source.background), {
            x: 0,
            y: 0,
            width: W,
            height: H
        });
        for (const item of source.items)draw(page, item, scale, H, {
            regular,
            bold
        }, signature);
    }
    return pdf.save({
        useObjectStreams: false
    });
}
function draw(page, item, s, H, fonts, signature) {
    const X = (value)=>value * s, Y = (value)=>H - value * s;
    if (item.kind === 'text') {
        const total = item.runs.reduce((sum, run)=>sum + (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["textWidth"])(run.text, item.size, run.bold), 0);
        let x = item.align === 'center' ? item.x - total / 2 : item.align === 'right' ? item.x - total : item.x;
        for (const run of item.runs){
            page.drawText(run.text, {
                x: X(x),
                y: Y(item.y),
                size: item.size * s,
                font: run.bold ? fonts.bold : fonts.regular,
                color: hex(item.color)
            });
            x += (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$_shared$2f$services$2f$documents$2f$layout$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["textWidth"])(run.text, item.size, run.bold);
        }
    } else if (item.kind === 'box') {
        const r = Math.min(item.radius ?? 0, item.w / 2, item.h / 2), w = item.w, h = item.h;
        const style = {
            color: item.fill ? hex(item.fill) : undefined,
            borderColor: item.stroke ? hex(item.stroke) : undefined,
            borderWidth: item.stroke ? 1.1 : 0
        };
        if (!r) page.drawRectangle({
            x: X(item.x),
            y: Y(item.y + h),
            width: w * s,
            height: h * s,
            ...style
        });
        else page.drawSvgPath(`M ${r} 0 H ${w - r} Q ${w} 0 ${w} ${r} V ${h - r} Q ${w} ${h} ${w - r} ${h} H ${r} Q 0 ${h} 0 ${h - r} V ${r} Q 0 0 ${r} 0 Z`, {
            x: X(item.x),
            y: Y(item.y),
            scale: s,
            ...style
        });
    } else if (item.kind === 'qr') {
        const qr = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$qrcode$2f$lib$2f$browser$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].create(item.value, {
            errorCorrectionLevel: 'M'
        });
        const count = qr.modules.size, cell = item.size / (count + 2);
        for(let row = 0; row < count; row++)for(let col = 0; col < count; col++){
            if (!qr.modules.get(row, col)) continue;
            page.drawRectangle({
                x: X(item.x + (col + 1) * cell),
                y: Y(item.y + (row + 2) * cell),
                width: cell * s + 0.15,
                height: cell * s + 0.15,
                color: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$pdf$2d$lib$2f$es$2f$api$2f$colors$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rgb"])(0, 0, 0)
            });
        }
    } else if (item.kind === 'check') {
        // Mesmo ícone da arte: círculo vinho com o visto claro.
        const r = item.size / 2, cx = item.x + r, cy = item.y + r;
        page.drawCircle({
            x: X(cx),
            y: Y(cy),
            size: r * s,
            color: hex(item.color ?? '#8f1d27')
        });
        page.drawLine({
            start: {
                x: X(cx - r * 0.45),
                y: Y(cy + r * 0.02)
            },
            end: {
                x: X(cx - r * 0.1),
                y: Y(cy + r * 0.38)
            },
            thickness: r * s * 0.28,
            color: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$pdf$2d$lib$2f$es$2f$api$2f$colors$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rgb"])(1, 0.97, 0.92)
        });
        page.drawLine({
            start: {
                x: X(cx - r * 0.12),
                y: Y(cy + r * 0.38)
            },
            end: {
                x: X(cx + r * 0.5),
                y: Y(cy - r * 0.38)
            },
            thickness: r * s * 0.28,
            color: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$pdf$2d$lib$2f$es$2f$api$2f$colors$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rgb"])(1, 0.97, 0.92)
        });
    } else if (item.kind === 'signature' && signature) {
        const ratio = Math.min(item.w / signature.width, item.h / signature.height);
        const w = signature.width * ratio, h = signature.height * ratio;
        page.drawImage(signature, {
            x: X(item.x + (item.w - w) / 2),
            y: Y(item.y + (item.h + h) / 2),
            width: w * s,
            height: h * s
        });
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
})]);})()

//# sourceMappingURL=src_app__shared_services_documents_pdf_ts_0d76s9fckh1dj._.js.map