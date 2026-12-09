import { clean, fitLine, markup, runsWidth, wine, wrap, type Block, type Item, type OfficialDocument, type Page, type Run } from './layout';

// Os três documentos oficiais sobre as artes aprovadas de public/docs. As coordenadas são pixels da arte original
// (termo 1055 x 1491, ficha 746 x 1013, comprovante 748 x 1013), medidas sobre os campos impressos.
const TERM = { width: 1055, height: 1491 };
const FORM = { width: 746, height: 1013 };
const RECEIPT = { width: 748, height: 1013 };
const paper = '#fff8ea';

// Texto numa caixa da arte: centralizado na altura, encolhe até caber na largura.
function inBox(value: string, x: number, y: number, w: number, h: number, size: number, options: { bold?: boolean; align?: 'left' | 'center' } = {}): Item[] {
  const pad = options.align === 'center' ? 4 : 9;
  const fitted = fitLine(value, w - pad * 2, size, size * 0.7, options.bold);
  if (!fitted.text) return [];
  return [{ kind: 'text', x: options.align === 'center' ? x + w / 2 : x + pad, y: y + h / 2 + fitted.size * 0.36, size: fitted.size, runs: [{ text: fitted.text, bold: options.bold }], align: options.align, width: w - pad * 2 }];
}
// Texto sobre uma linha "_____" da ficha (a linha fica por baixo, como num formulário preenchido à mão).
function onLine(value: string, x: number, base: number, w: number, size = 13, align: 'left' | 'center' = 'left'): Item[] {
  const fitted = fitLine(value, w, size, size * 0.68);
  return fitted.text ? [{ kind: 'text', x: align === 'center' ? x + w / 2 : x, y: base, size: fitted.size, runs: [{ text: fitted.text }], align, width: w }] : [];
}
const mark = (on: boolean, x: number, y: number, size = 12): Item[] => on ? [{ kind: 'text', x, y: y + size * 0.36, size, runs: [{ text: 'X', bold: true }], align: 'center' }] : [];

export type TermValues = {
  version: number; code?: string;
  student: { name: string; cpf: string; phone: string; email: string };
  course: { name: string; group: string; start: string; end: string; lessons: string; place: string };
  company: { name: string; whatsapp: string; instagram: string; site: string; city: string };
  blocks: Block[];
};
// electronic: aceite eletrônico. No lugar da assinatura desenhada vai o bloco de formalização (nunca uma imagem de
// assinatura artificial, nem a menção a certificado ICP-Brasil).
export type TermSignature = { signedAt: string; place: string; dateLabel: string; image?: boolean; electronic?: { name: string; cpf: string; at: string; method: string; identity: string; version: number; protocol: string } };

function electronicBlock(info: NonNullable<TermSignature['electronic']>): Item[] {
  const x = 232, y = 1092, w = 596, h = 150;
  const rows = [`Aluno(a): ${info.name} · CPF ${info.cpf}`, `Aceite em ${info.at} · ${info.method}`, `Identidade validada por ${info.identity} · versão ${info.version} do termo`, `Protocolo de formalização: ${info.protocol}`];
  return [{ kind: 'box', x, y, w, h, stroke: wine, fill: '#fffdf8', radius: 10 },
    ...inBox('DOCUMENTO ACEITO ELETRONICAMENTE', x, y + 6, w, 26, 15, { bold: true, align: 'center' }),
    ...rows.flatMap((row, index) => inBox(row, x, y + 32 + index * 20, w, 20, 11.5, { align: 'center' })),
    ...inBox('Compromisso formalizado eletronicamente pelo(a) participante; as evidências estão guardadas no sistema.', x, y + 116, w, 22, 10, { align: 'center' })];
}

// Seção 3 (texto da versão): fonte entre 14 e 12,5 px da arte; o que não couber continua na página seguinte.
type Line = { runs: Run[]; x: number; type: Block['type']; first: boolean };
function flow(blocks: Block[], width: number, size: number): Line[] {
  const lines: Line[] = [];
  for (const block of blocks) {
    const indent = block.type === 'item' ? 36 : block.type === 'note' ? 18 : 0;
    wrap(block.runs, width - indent - (block.type === 'note' ? 18 : 0), size).forEach((runs, index) => lines.push({ runs, x: indent, type: block.type, first: index === 0 }));
  }
  return lines;
}
const lineGap = (line: Line, previous: Line | undefined, size: number) => size * 1.38 + (previous && line.first && (line.type !== 'item' || previous.type !== 'item') ? size * 0.45 : 0);
function placeLines(lines: Line[], left: number, top: number, size: number, limit: (y: number) => number, bottom: number) {
  const items: Item[] = [];
  let y = top, index = 0;
  for (; index < lines.length; index++) {
    const line = lines[index], next = y + lineGap(line, lines[index - 1], size) - (index === 0 ? size * 0.45 : 0);
    if (next > bottom) break;
    y = next;
    if (line.type === 'item' && line.first) items.push({ kind: 'check', x: left + 1, y: y - size * 0.95, size: size * 1.2 });
    if (line.type === 'note') items.push({ kind: 'box', x: left + 4, y: y - size * 1.05, w: limit(y) - left - 4, h: size * 1.4, fill: '#f3e3c3', radius: 0 });
    items.push({ kind: 'text', x: left + line.x, y, size, runs: line.runs, width: limit(y) - left - line.x });
  }
  return { items, rest: lines.slice(index), y };
}

// Frase de abertura do termo, a mesma no documento, no PDF e no modo de leitura.
export const termIntro = ({ student, course, company }: TermValues): Run[] => [
    { text: 'Eu, ' }, { text: student.name, bold: true }, { text: ', inscrito(a) no CPF sob o nº ' }, { text: student.cpf, bold: true },
    { text: `, telefone ${student.phone}, declaro estar regularmente inscrito(a) no curso ` }, { text: course.name, bold: true },
    { text: ', turma ' }, { text: course.group, bold: true }, { text: `, promovido pelo ` }, { text: company.name, bold: true }, { text: '.' }
  ].map(run => ({ ...run, text: clean(run.text) }));

export function termDocument(values: TermValues, signature?: TermSignature): OfficialDocument {
  const { student, course, company } = values;
  const page: Item[] = [];
  // Introdução em primeira pessoa (área da frase de abertura da arte).
  const intro = termIntro(values);
  let introSize = 15, introLines = wrap(intro, 870, introSize);
  while (introLines.length > 3 && introSize > 12) { introSize -= 0.5; introLines = wrap(intro, 870, introSize); }
  const introTop = 317 - (introLines.length - 2) * introSize * 0.68;
  introLines.forEach((runs, index) => page.push({ kind: 'text', x: 527, y: introTop + index * introSize * 1.32, size: introSize, runs, align: 'center', width: 880 }));
  // 1. Dados do(a) aluno(a) e 2. Dados do curso.
  page.push(...inBox(student.name, 217, 402, 768, 26, 15, { bold: true }), ...inBox(student.cpf, 126, 438, 372, 26, 15), ...inBox(student.phone, 703, 438, 282, 26, 15),
    ...inBox(course.name, 143, 540, 534, 27, 15), ...inBox(course.group, 767, 540, 218, 27, 15), ...inBox(course.start, 248, 579, 200, 31, 15, { align: 'center' }),
    ...inBox(course.end, 561, 579, 196, 31, 15, { align: 'center' }), ...inBox(course.lessons, 898, 580, 87, 28, 15, { align: 'center' }), ...inBox(course.place, 222, 621, 763, 27, 15));
  // 3. Compromissos: texto integral da versão publicada.
  let size = 14, lines = flow(values.blocks, 900, size);
  const capacity = (s: number) => Math.floor((936 - 726) / (s * 1.38)) - 1;
  while (lines.length > capacity(size) && size > 12.5) { size -= 0.25; lines = flow(values.blocks, 900, size); }
  const first = placeLines(lines, 84, 726, size, () => 982, 936);
  page.push(...first.items);
  const pages: Page[] = [];
  let rest = first.rest;
  if (rest.length) page.push({ kind: 'text', x: 990, y: 938, size: 11, runs: [{ text: 'continua na página seguinte', bold: true }], align: 'right', color: wine });
  // 4. Aceite e autorização.
  if (signature) {
    page.push({ kind: 'check', x: 80, y: 1030, size: 26, color: wine });
    page.push(...inBox(`${signature.place}, ${signature.dateLabel}`, 570, 1047, 418, 35, 15, { align: 'center' }));
    if (signature.electronic) page.push(...electronicBlock(signature.electronic));
    else if (signature.image) page.push({ kind: 'signature', x: 300, y: 1114, w: 460, h: 100 });
  }
  page.push(...inBox(student.name, 262, 1266, 300, 29, 14), ...inBox(student.cpf, 693, 1266, 242, 29, 14));
  page.push(...footer(values));
  pages.push({ background: 'termo', ...TERM, items: page });
  // Continuação: mesmo cabeçalho e rodapé, o restante do texto dentro de uma moldura no papel.
  while (rest.length) {
    const placed = placeLines(rest, 84, 352, size, y => y > 1170 ? 870 : 980, 1280);
    const items: Item[] = [{ kind: 'box', x: 62, y: 330, w: 941, h: Math.max(160, placed.y + 26 - 330), stroke: wine, radius: 14 },
      { kind: 'text', x: 84, y: 318, size: 19, runs: [{ text: '3. COMPROMISSOS DO(A) ALUNO(A) - continuação', bold: true }], color: wine }, ...placed.items, ...footer(values)];
    pages.push({ background: 'termo-continuacao', ...TERM, items });
    rest = placed.rest;
  }
  // Numeração discreta e o código de autenticação no pé de cada página.
  pages.forEach((item, index) => item.items.push({ kind: 'text', x: 527, y: 1482, size: 10, color: '#f3dcc0', align: 'center',
    runs: [{ text: [values.code && `Autenticação ${values.code}`, `Termo de compromisso · versão ${values.version}`, pages.length > 1 && `página ${index + 1} de ${pages.length}`].filter(Boolean).join(' · ') }] }));
  return { kind: 'termo', title: 'Termo de Compromisso', fileName: `termo-de-compromisso-${slug(student.name)}.pdf`, pages, code: values.code };
}
function footer(values: TermValues): Item[] {
  const contact = (text: string, x: number, w: number): Item[] => { const fitted = fitLine(text, w, 14, 9.5); return fitted.text ? [{ kind: 'text', x, y: 1433, size: fitted.size, runs: [{ text: fitted.text }], color: '#fbf1e1' }] : []; };
  return [...contact(values.company.whatsapp, 355, 104), ...contact(values.company.instagram, 523, 118), ...contact(values.company.site, 700, 182)];
}

export type FormValues = {
  student: { name: string; cpf: string; rg: string; birth: string; gender: string; address: string; city: string; state: string; cep: string; phone: string; email: string };
  partner?: { name: string; cpf: string; rg: string; birth: string; gender: string };
  course: { name: string; level?: 'INICIANTE' | 'INTERMEDIARIO' | 'AVANCADO'; group: string; start: string; days: string; time: string };
  enrollment: { date: string; confirmed: boolean; code: string; qr: string };
  signature?: boolean;
};
export function enrollmentFormDocument(values: FormValues): OfficialDocument {
  const { student, partner, course, enrollment } = values;
  const gender = (value: string) => value.trim().toUpperCase().startsWith('M') ? 'M' : value.trim().toUpperCase().startsWith('F') ? 'F' : '';
  const items: Item[] = [
    ...onLine(student.name, 170, 285, 515), ...onLine(student.cpf, 98, 307, 266), ...onLine(student.rg, 428, 307, 256),
    ...onLine(student.birth, 192, 331, 168, 12, 'center'), ...mark(gender(student.gender) === 'M', 465, 324), ...mark(gender(student.gender) === 'F', 537, 324),
    ...onLine(student.address, 128, 348, 557), ...onLine(student.city, 116, 370, 248), ...onLine(student.state, 426, 370, 44, 12, 'center'), ...onLine(student.cep, 545, 370, 140),
    ...(partner ? [...onLine(partner.name, 170, 448, 515), ...onLine(partner.cpf, 98, 470, 268), ...onLine(partner.rg, 430, 470, 254),
      ...onLine(partner.birth, 192, 494, 170, 12, 'center'), ...mark(gender(partner.gender) === 'M', 468, 487), ...mark(gender(partner.gender) === 'F', 539, 487)]
      : onLine('Inscrição individual', 170, 448, 515)),
    ...onLine(course.name, 103, 568, 256), ...mark(course.level === 'INICIANTE', 107, 588), ...mark(course.level === 'INTERMEDIARIO', 190, 588), ...mark(course.level === 'AVANCADO', 294, 588),
    ...onLine(course.group, 106, 611, 254), ...onLine(course.start, 532, 573, 158, 12, 'center'), ...onLine(course.days, 539, 590, 147), ...onLine(course.time, 489, 611, 197),
    ...onLine(student.phone, 159, 695, 127), ...onLine(student.email, 100, 718, 184),
    ...onLine(enrollment.date, 477, 695, 105, 12, 'center'), ...mark(!enrollment.confirmed, 410, 714), ...mark(enrollment.confirmed, 497, 714), ...onLine(enrollment.code, 469, 741, 110, 12),
    { kind: 'box', x: 604, y: 659, w: 100, h: 100, fill: '#ffffff', radius: 4 }, { kind: 'qr', x: 608, y: 663, size: 92, value: enrollment.qr },
    ...(values.signature ? [{ kind: 'signature', x: 135, y: 823, w: 190, h: 34 } as Item] : [])
  ];
  return { kind: 'ficha', title: 'Ficha de Inscrição', fileName: `ficha-de-inscricao-${slug(student.name)}.pdf`, pages: [{ background: 'ficha', ...FORM, items }], code: enrollment.code };
}

export type ReceiptValues = { course: string; student: string; partner: string; amount: string; date: string; method: string; code: string; qr: string };
export function receiptDocument(values: ReceiptValues): OfficialDocument {
  const rows = [values.course, values.student, values.partner, values.amount, values.date, values.method];
  const items: Item[] = rows.flatMap((value, index) => inBox(value, 312, 301 + index * 43, 390, 30, 15, { bold: index === 3 }));
  items.push({ kind: 'box', x: 66, y: 597, w: 166, h: 151, fill: paper, radius: 6 }, { kind: 'box', x: 74, y: 597, w: 151, h: 151, fill: '#ffffff', radius: 4 },
    { kind: 'qr', x: 77, y: 600, size: 145, value: values.qr }, ...inBox(values.code, 39, 781, 214, 34, 15, { bold: true, align: 'center' }));
  return { kind: 'comprovante', title: 'Comprovante de Compra', fileName: `comprovante-${slug(values.code)}.pdf`, pages: [{ background: 'comprovante', ...RECEIPT, items }], code: values.code };
}

const slug = (value: string) => clean(value).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'documento';
export { markup, runsWidth };
