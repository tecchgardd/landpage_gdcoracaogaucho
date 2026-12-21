(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,"[project]/src/app/_shared/utils/dateInput.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "applyDateEdit",
    ()=>applyDateEdit,
    "brToIso",
    ()=>brToIso,
    "dateProblem",
    ()=>dateProblem,
    "dateToIso",
    ()=>dateToIso,
    "daysInMonth",
    ()=>daysInMonth,
    "isValidIsoDate",
    ()=>isValidIsoDate,
    "isoToBr",
    ()=>isoToBr,
    "maskDigits",
    ()=>maskDigits
]);
// Datas digitadas como DD/MM/AAAA e guardadas como AAAA-MM-DD, sem passar por Date/fuso:
// o dia informado é o dia gravado.
const pad = (value)=>String(value).padStart(2, '0');
const maskDigits = (digits)=>digits.slice(0, 2) + (digits.length > 2 ? `/${digits.slice(2, 4)}` : '') + (digits.length > 4 ? `/${digits.slice(4, 8)}` : '');
const isoToBr = (iso)=>{
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? '');
    return match ? `${match[3]}/${match[2]}/${match[1]}` : '';
};
const daysInMonth = (year, month)=>[
        31,
        year % 4 === 0 && year % 100 !== 0 || year % 400 === 0 ? 29 : 28,
        31,
        30,
        31,
        30,
        31,
        31,
        30,
        31,
        30,
        31
    ][month - 1] ?? 0;
function isValidIsoDate(iso) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!match) return false;
    const [year, month, day] = [
        Number(match[1]),
        Number(match[2]),
        Number(match[3])
    ];
    return year >= 1900 && year <= 2200 && month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month);
}
function brToIso(text) {
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
    if (!match) return null;
    const iso = `${match[3]}-${match[2]}-${match[1]}`;
    return isValidIsoDate(iso) ? iso : null;
}
const dateToIso = (date)=>`${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
function applyDateEdit(previous, raw, caret) {
    const pasted = /^\s*(\d{4})-(\d{2})-(\d{2})/.exec(raw);
    if (pasted) {
        const text = `${pasted[3]}/${pasted[2]}/${pasted[1]}`;
        return {
            text,
            caret: text.length
        };
    }
    let digits = raw.replace(/\D/g, '');
    let before = raw.slice(0, caret).replace(/\D/g, '').length;
    if (raw.length < previous.length && digits === previous.replace(/\D/g, '') && before > 0) {
        digits = digits.slice(0, before - 1) + digits.slice(before);
        before -= 1;
    }
    digits = digits.slice(0, 8);
    before = Math.min(before, digits.length);
    const text = maskDigits(digits);
    let position = 0;
    for(let count = 0; position < text.length && count < before; position++)if (/\d/.test(text[position])) count++;
    if (raw.length > previous.length && text[position] === '/') position++;
    return {
        text,
        caret: position
    };
}
function dateProblem(text, min, max) {
    if (text.length < 10) return '';
    const iso = brToIso(text);
    if (!iso) return 'Data inexistente. Confira o dia, o mês e o ano.';
    if (min && iso < min) return `A data deve ser a partir de ${isoToBr(min)}.`;
    if (max && iso > max) return `A data deve ser até ${isoToBr(max)}.`;
    return '';
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/utils/validators.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "birthDateFromBr",
    ()=>birthDateFromBr,
    "birthDateToBr",
    ()=>birthDateToBr,
    "formatCpf",
    ()=>formatCpf,
    "internationalPhone",
    ()=>internationalPhone,
    "isGenericCpf",
    ()=>isGenericCpf,
    "isGenericPhone",
    ()=>isGenericPhone,
    "isSuspiciousCpf",
    ()=>isSuspiciousCpf,
    "isValidBirthDate",
    ()=>isValidBirthDate,
    "isValidCepFormat",
    ()=>isValidCepFormat,
    "isValidCpf",
    ()=>isValidCpf,
    "isValidEmail",
    ()=>isValidEmail,
    "isValidPhone",
    ()=>isValidPhone,
    "maskBirthDate",
    ()=>maskBirthDate,
    "maskPhoneInput",
    ()=>maskPhoneInput,
    "nationalPhone",
    ()=>nationalPhone,
    "normalizePhone",
    ()=>normalizePhone,
    "onlyDigits",
    ()=>onlyDigits,
    "phoneLabel",
    ()=>phoneLabel
]);
const onlyDigits = (value)=>value.replace(/\D/g, '');
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function isValidEmail(value) {
    return EMAIL_PATTERN.test(value.trim());
}
function isValidPhone(value) {
    const digits = onlyDigits(value);
    if (digits.length < 10 || digits.length > 11) return false;
    const ddd = Number(digits.slice(0, 2));
    if (ddd < 11 || ddd > 99) return false;
    if (digits.length === 11 && digits[2] !== '9') return false;
    return true;
}
function isValidCpf(formatted) {
    const value = onlyDigits(formatted);
    if (!/^\d{11}$/.test(value) || /^(\d)\1{10}$/.test(value)) return false;
    const digit = (length)=>{
        const sum = value.slice(0, length).split('').reduce((total, number, index)=>total + Number(number) * (length + 1 - index), 0);
        const remainder = sum * 10 % 11;
        return remainder === 10 ? 0 : remainder;
    };
    return digit(9) === Number(value[9]) && digit(10) === Number(value[10]);
}
function isValidCepFormat(value) {
    return onlyDigits(value).length === 8;
}
function isValidBirthDate(value) {
    if (!value) return false;
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return false;
    const now = new Date();
    const minDate = new Date(now.getFullYear() - 120, now.getMonth(), now.getDate());
    return date <= now && date >= minDate;
}
const formatCpf = (value)=>onlyDigits(value ?? '').slice(0, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
function nationalPhone(value) {
    let digits = onlyDigits(value ?? '');
    if ((digits.length === 12 || digits.length === 13) && digits.startsWith('55')) digits = digits.slice(2);
    else if ((digits.length === 11 || digits.length === 12) && digits.startsWith('0')) digits = digits.slice(1);
    return digits;
}
const internationalPhone = (value)=>{
    const digits = nationalPhone(value);
    return isValidPhone(digits) ? `+55${digits}` : '';
};
const maskPhoneInput = (value)=>{
    const d = nationalPhone(value).slice(0, 11);
    return d.length > 10 ? d.replace(/^(\d{2})(\d{5})(\d{0,4})$/, '($1) $2-$3') : d.length > 6 ? d.replace(/^(\d{2})(\d{4})(\d{0,4})$/, '($1) $2-$3') : d.length > 2 ? d.replace(/^(\d{2})(\d{0,5})$/, '($1) $2') : d;
};
const phoneLabel = (value)=>{
    const digits = nationalPhone(value);
    return isValidPhone(digits) ? `+55 ${maskPhoneInput(digits)}` : '';
};
const normalizePhone = (value)=>nationalPhone(value);
const isGenericCpf = (value)=>/^(\d)\1{10}$/.test(onlyDigits(value));
const exampleCpfs = new Set([
    '12345678909',
    '01234567890',
    '98765432100'
]);
const isSuspiciousCpf = (value)=>exampleCpfs.has(onlyDigits(value));
function isGenericPhone(value) {
    const digits = normalizePhone(value);
    if (!isValidPhone(digits)) return true;
    const line = digits.slice(-8);
    return /^(\d)\1{7}$/.test(line) || '0123456789'.includes(line) || '9876543210'.includes(line);
}
const maskBirthDate = (value)=>onlyDigits(value).slice(0, 8).replace(/^(\d{2})(\d)/, '$1/$2').replace(/^(\d{2})\/(\d{2})(\d)/, '$1/$2/$3');
function birthDateFromBr(value) {
    const digits = onlyDigits(value);
    if (digits.length !== 8) return '';
    const iso = `${digits.slice(4)}-${digits.slice(2, 4)}-${digits.slice(0, 2)}`;
    const date = new Date(`${iso}T12:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === iso ? iso : 'invalida';
}
const birthDateToBr = (iso)=>iso && /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso.split('-').reverse().join('/') : '';
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/app/_shared/utils/xlsx.ts [app-client] (ecmascript)",((__turbopack_context__) => {


// Planilha .xlsx mínima (uma aba), sem biblioteca: ZIP sem compressão com o XML do Office Open XML.
// Texto vai como texto (preserva zeros à esquerda, como o nº 001 dos ingressos); números como número.
__turbopack_context__.s([
    "xlsxBytes",
    ()=>xlsxBytes
]);
const crcTable = Array.from({
    length: 256
}, (_, n)=>{
    let c = n;
    for(let k = 0; k < 8; k += 1)c = c & 1 ? 0xedb88320 ^ c >>> 1 : c >>> 1;
    return c >>> 0;
});
const crc32 = (bytes)=>{
    let c = 0xffffffff;
    for (const byte of bytes)c = crcTable[(c ^ byte) & 0xff] ^ c >>> 8;
    return (c ^ 0xffffffff) >>> 0;
};
const escape = (value)=>value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const column = (index)=>{
    let name = '';
    for(let n = index + 1; n > 0; n = Math.floor((n - 1) / 26))name = String.fromCharCode(65 + (n - 1) % 26) + name;
    return name;
};
function zip(files) {
    const encoder = new TextEncoder();
    const chunks = [], central = [];
    let offset = 0;
    for (const file of files){
        const name = encoder.encode(file.name), crc = crc32(file.data), size = file.data.length;
        const local = new DataView(new ArrayBuffer(30));
        [
            [
                0,
                0x04034b50,
                4
            ],
            [
                4,
                20,
                2
            ],
            [
                6,
                0x0800,
                2
            ],
            [
                8,
                0,
                2
            ],
            [
                10,
                0,
                2
            ],
            [
                12,
                0x21,
                2
            ],
            [
                14,
                crc,
                4
            ],
            [
                18,
                size,
                4
            ],
            [
                22,
                size,
                4
            ],
            [
                26,
                name.length,
                2
            ],
            [
                28,
                0,
                2
            ]
        ].forEach(([at, value, bytes])=>bytes === 4 ? local.setUint32(at, value, true) : local.setUint16(at, value, true));
        chunks.push(new Uint8Array(local.buffer), name, file.data);
        const entry = new DataView(new ArrayBuffer(46));
        [
            [
                0,
                0x02014b50,
                4
            ],
            [
                4,
                20,
                2
            ],
            [
                6,
                20,
                2
            ],
            [
                8,
                0x0800,
                2
            ],
            [
                10,
                0,
                2
            ],
            [
                12,
                0,
                2
            ],
            [
                14,
                0x21,
                2
            ],
            [
                16,
                crc,
                4
            ],
            [
                20,
                size,
                4
            ],
            [
                24,
                size,
                4
            ],
            [
                28,
                name.length,
                2
            ],
            [
                30,
                0,
                2
            ],
            [
                32,
                0,
                2
            ],
            [
                34,
                0,
                2
            ],
            [
                36,
                0,
                2
            ],
            [
                38,
                0,
                4
            ],
            [
                42,
                offset,
                4
            ]
        ].forEach(([at, value, bytes])=>bytes === 4 ? entry.setUint32(at, value, true) : entry.setUint16(at, value, true));
        central.push(new Uint8Array(entry.buffer), name);
        offset += 30 + name.length + size;
    }
    const centralSize = central.reduce((sum, item)=>sum + item.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    [
        [
            0,
            0x06054b50,
            4
        ],
        [
            4,
            0,
            2
        ],
        [
            6,
            0,
            2
        ],
        [
            8,
            files.length,
            2
        ],
        [
            10,
            files.length,
            2
        ],
        [
            12,
            centralSize,
            4
        ],
        [
            16,
            offset,
            4
        ],
        [
            20,
            0,
            2
        ]
    ].forEach(([at, value, bytes])=>bytes === 4 ? end.setUint32(at, value, true) : end.setUint16(at, value, true));
    const parts = [
        ...chunks,
        ...central,
        new Uint8Array(end.buffer)
    ];
    const out = new Uint8Array(parts.reduce((sum, item)=>sum + item.length, 0));
    let at = 0;
    for (const part of parts){
        out.set(part, at);
        at += part.length;
    }
    return out;
}
function xlsxBytes(sheetName, header, rows, moneyColumns = []) {
    const encoder = new TextEncoder();
    const money = new Set(moneyColumns);
    const cell = (value, row, index, bold = false)=>{
        const ref = `${column(index)}${row}`;
        if (value === null || value === undefined || value === '') return '';
        if (typeof value === 'number' && Number.isFinite(value)) return `<c r="${ref}"${money.has(index) ? ' s="2"' : ''}><v>${value}</v></c>`;
        return `<c r="${ref}" t="inlineStr"${bold ? ' s="1"' : ''}><is><t xml:space="preserve">${escape(String(value))}</t></is></c>`;
    };
    const lines = [
        header,
        ...rows
    ].map((values, line)=>`<row r="${line + 1}">${values.map((value, index)=>cell(value, line + 1, index, line === 0)).join('')}</row>`).join('');
    const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetData>${lines}</sheetData><autoFilter ref="A1:${column(Math.max(0, header.length - 1))}${rows.length + 1}"/></worksheet>`;
    const name = escape(sheetName.replace(/[\\/?*[\]:]/g, ' ').slice(0, 31) || 'Planilha');
    const files = {
        '[Content_Types].xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
        '_rels/.rels': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
        'xl/workbook.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${name}" sheetId="1" r:id="rId1"/></sheets><definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">'${name.replace(/'/g, "''")}'!$A$1:$${column(Math.max(0, header.length - 1))}$${rows.length + 1}</definedName></definedNames></workbook>`,
        'xl/_rels/workbook.xml.rels': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
        'xl/styles.xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs></styleSheet>',
        'xl/worksheets/sheet1.xml': sheet
    };
    return zip(Object.entries(files).map(([file, content])=>({
            name: file,
            data: encoder.encode(content)
        })));
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
})]);})()

//# sourceMappingURL=src_app__shared_utils_0o8k-6tk9v_td._.js.map