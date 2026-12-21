(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,"[project]/src/app/_shared/services/documents/reportPdf.ts [app-client] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "reportPdf",
    ()=>reportPdf
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$pdf$2d$lib$2f$es$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/pdf-lib/es/index.js [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$pdf$2d$lib$2f$es$2f$api$2f$PDFDocument$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__PDFDocument$3e$__ = __turbopack_context__.i("[project]/node_modules/pdf-lib/es/api/PDFDocument.js [app-client] (ecmascript) <export default as PDFDocument>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$pdf$2d$lib$2f$es$2f$api$2f$StandardFonts$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/pdf-lib/es/api/StandardFonts.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$pdf$2d$lib$2f$es$2f$api$2f$colors$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/pdf-lib/es/api/colors.js [app-client] (ecmascript)");
;
// PDF do relatório: A4 deitado, cabeçalho com o grupo, filtros e data, tabela paginada com o cabeçalho repetido.
// Helvetica padrão (WinAnsi): caracteres fora dela (emoji, por exemplo) viram "?".
const extra = new Set('—–…“”‘’•€'.split(''));
const safe = (value)=>[
        ...value.replace(/[\r\n\t]+/g, ' ')
    ].map((char)=>char.charCodeAt(0) <= 0xff || extra.has(char) ? char : '?').join('');
const green = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$pdf$2d$lib$2f$es$2f$api$2f$colors$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rgb"])(0, 0.357, 0.145), ink = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$pdf$2d$lib$2f$es$2f$api$2f$colors$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rgb"])(0.09, 0.11, 0.1), muted = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$pdf$2d$lib$2f$es$2f$api$2f$colors$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rgb"])(0.42, 0.4, 0.36), line = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$pdf$2d$lib$2f$es$2f$api$2f$colors$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rgb"])(0.86, 0.83, 0.77), zebra = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$pdf$2d$lib$2f$es$2f$api$2f$colors$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rgb"])(0.98, 0.96, 0.92);
function fit(text, font, size, width) {
    const value = safe(text);
    if (font.widthOfTextAtSize(value, size) <= width) return value;
    let low = 0, high = value.length;
    while(low < high){
        const mid = Math.ceil((low + high) / 2);
        if (font.widthOfTextAtSize(value.slice(0, mid) + '…', size) <= width) low = mid;
        else high = mid - 1;
    }
    return value.slice(0, low) + '…';
}
async function reportPdf(report, company, now = new Date()) {
    const pdf = await __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$pdf$2d$lib$2f$es$2f$api$2f$PDFDocument$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__PDFDocument$3e$__["PDFDocument"].create();
    pdf.setTitle(`${report.title} · ${company}`);
    pdf.setAuthor(company);
    pdf.setCreator('Coração Gaúcho');
    pdf.setProducer('Coração Gaúcho');
    const regular = await pdf.embedFont(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$pdf$2d$lib$2f$es$2f$api$2f$StandardFonts$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["StandardFonts"].Helvetica), bold = await pdf.embedFont(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$pdf$2d$lib$2f$es$2f$api$2f$StandardFonts$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["StandardFonts"].HelveticaBold);
    const W = 841.89, H = 595.28, margin = 32, usable = W - margin * 2;
    const size = report.columns.length > 14 ? 6 : report.columns.length > 9 ? 7 : 8, rowHeight = size * 2.1, padding = 4;
    // Largura de cada coluna pelo conteúdo (cabeçalho e amostra das linhas), limitada e ajustada à página.
    const natural = report.columns.map((column, index)=>Math.min(170, Math.max(bold.widthOfTextAtSize(safe(column), size), ...report.rows.slice(0, 300).map((row)=>regular.widthOfTextAtSize(safe(row[index] ?? ''), size))) + padding * 2));
    const total = natural.reduce((sum, value)=>sum + value, 0);
    const widths = natural.map((value)=>value * usable / total);
    const generated = `Gerado em ${now.toLocaleString('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        dateStyle: 'short',
        timeStyle: 'short'
    })}`;
    let page = pdf.addPage([
        W,
        H
    ]), y = 0, number = 0;
    const header = (first)=>{
        number += 1;
        y = H - margin;
        if (first) {
            page.drawText(safe(company.toUpperCase()), {
                x: margin,
                y: y - 8,
                size: 8,
                font: bold,
                color: green
            });
            page.drawText(safe(`Relatório de ${report.title.toLowerCase()}`), {
                x: margin,
                y: y - 28,
                size: 18,
                font: bold,
                color: ink
            });
            page.drawText(fit(report.filters, regular, 9, usable - 150), {
                x: margin,
                y: y - 44,
                size: 9,
                font: regular,
                color: muted
            });
            page.drawText(safe(`${report.rows.length} ${report.rows.length === 1 ? 'registro' : 'registros'} · ${generated}`), {
                x: margin,
                y: y - 57,
                size: 8,
                font: regular,
                color: muted
            });
            y -= 72;
        } else y -= 6;
        page.drawRectangle({
            x: margin,
            y: y - rowHeight,
            width: usable,
            height: rowHeight,
            color: green
        });
        let x = margin;
        report.columns.forEach((column, index)=>{
            page.drawText(fit(column, bold, size, widths[index] - padding * 2), {
                x: x + padding,
                y: y - rowHeight + size * 0.65,
                size,
                font: bold,
                color: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$pdf$2d$lib$2f$es$2f$api$2f$colors$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rgb"])(1, 1, 1)
            });
            x += widths[index];
        });
        y -= rowHeight;
        page.drawText(safe(`Página ${number}`), {
            x: W - margin - 40,
            y: 18,
            size: 7,
            font: regular,
            color: muted
        });
    };
    header(true);
    if (!report.rows.length) page.drawText('Nenhum registro com estes filtros.', {
        x: margin + padding,
        y: y - 16,
        size: 9,
        font: regular,
        color: muted
    });
    report.rows.forEach((row, index)=>{
        if (y - rowHeight < margin + 12) {
            page = pdf.addPage([
                W,
                H
            ]);
            header(false);
        }
        if (index % 2) page.drawRectangle({
            x: margin,
            y: y - rowHeight,
            width: usable,
            height: rowHeight,
            color: zebra
        });
        let x = margin;
        row.forEach((value, column)=>{
            page.drawText(fit(value ?? '', regular, size, widths[column] - padding * 2), {
                x: x + padding,
                y: y - rowHeight + size * 0.65,
                size,
                font: regular,
                color: ink
            });
            x += widths[column];
        });
        page.drawLine({
            start: {
                x: margin,
                y: y - rowHeight
            },
            end: {
                x: margin + usable,
                y: y - rowHeight
            },
            thickness: 0.4,
            color: line
        });
        y -= rowHeight;
    });
    return pdf.save();
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
})]);

//# sourceMappingURL=src_app__shared_services_documents_reportPdf_ts_0ixtrjd5jylu0._.js.map