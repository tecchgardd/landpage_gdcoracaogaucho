import { clean, fitLine, markup, runsWidth, wine, wrap, type Block, type Item, type OfficialDocument, type Page, type Run } from './layout';

// Os documentos oficiais sobre as artes aprovadas de public/docs. As coordenadas são pixels da arte original
// (termo e ficha 1055 x 1491, comprovante 748 x 1013, ingresso 1024 x 1536), medidas sobre os campos impressos.
const TERM = { width: 1055, height: 1491 };
const FORM = { width: 1055, height: 1491 };
const TICKET = { width: 1024, height: 1536 };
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
  student: { name: string; cpf: string; rg: string; birth: string; gender: string; street: string; number: string; neighborhood: string; city: string; state: string; cep: string; phone: string; email: string };
  course: { level?: 'INICIANTE' | 'INTERMEDIARIO' | 'AVANCADO'; group: string; start: string; end: string; lessons: string; place: string; days: string; time: string };
  enrollment: { date: string; confirmed: boolean; code: string; qr: string };
  company: { whatsapp: string; instagram: string; site: string; city: string };
  signature?: boolean;
};
const months = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
// "dd/mm/aaaa" nas linhas "____, ___ de ______ de 20__" da arte.
function dateLine(city: string, date: string, at: { city: [number, number]; day: [number, number]; month: [number, number]; year: [number, number] }, base: number): Item[] {
  const [day, month, year] = date.split('/');
  if (!day || !month || !year) return onLine(city, at.city[0], base, at.city[1] - at.city[0], 12, 'center');
  return [...onLine(city, at.city[0], base, at.city[1] - at.city[0], 12, 'center'), ...onLine(day, at.day[0], base, at.day[1] - at.day[0], 12, 'center'),
    ...onLine(months[Number(month) - 1] ?? month, at.month[0], base, at.month[1] - at.month[0], 12, 'center'), ...onLine(year.slice(2), at.year[0], base, at.year[1] - at.year[0], 12, 'center')];
}
// Contatos do grupo no rodapé escuro das duas metades, ao lado dos ícones da arte.
function formFooter(company: FormValues['company'], spots: Array<[number, number]>): Item[] {
  return [company.whatsapp, company.instagram, company.site].flatMap((text, index) => {
    const fitted = fitLine(text, spots[index][1] - spots[index][0], 12, 7.5);
    return fitted.text ? [{ kind: 'text', x: spots[index][0], y: 1437, size: fitted.size, runs: [{ text: fitted.text }], color: '#fbf1e1' } as Item] : [];
  });
}

// Ficha de Inscrição e Compromisso (arte de 1055 x 1491): à esquerda a ficha, à direita o termo de compromisso
// resumido. Os dados do(a) responsável ficam em branco (preenchidos à mão quando o aluno é menor de idade).
export function enrollmentFormDocument(values: FormValues): OfficialDocument {
  const { student, course, enrollment, company } = values;
  const gender = student.gender.trim().toUpperCase().slice(0, 1);
  const items: Item[] = [
    // 1. Dados do(a) aluno(a)
    ...onLine(student.name, 142, 366, 346), ...onLine(student.cpf, 75, 391, 191), ...onLine(student.rg, 312, 391, 176),
    ...onLine(student.birth, 165, 417, 143), ...mark(gender === 'M', 404.5, 411), ...mark(gender === 'F', 462, 411),
    ...onLine(student.street, 107, 443, 268), ...onLine(student.number, 412, 443, 76), ...onLine(student.neighborhood, 87, 467, 187), ...onLine(student.city, 345, 467, 143),
    ...onLine(student.state, 67, 491, 38, 12, 'center'), ...onLine(student.cep, 157, 491, 117),
    // 3. Informações do curso e 4. Horário
    ...mark(course.level === 'INICIANTE', 104.5, 719), ...mark(course.level === 'INTERMEDIARIO', 206.5, 719), ...mark(course.level === 'AVANCADO', 339, 719),
    ...onLine(course.group, 92, 745, 221), ...onLine(course.start, 178, 767, 135), ...onLine(course.end, 345, 767, 133), ...onLine(course.place, 145, 790, 333),
    ...onLine(course.days, 155, 867, 329), ...onLine(course.time, 130, 890, 222),
    // 5. Contato
    ...onLine(student.phone, 176, 966, 308), ...onLine(student.email, 92, 988, 392),
    // 6. Documentos e aceites; no canto do quadro da assinatura, o QR da matrícula (o mesmo da chamada).
    { kind: 'box', x: 55, y: 1201, w: 44, h: 44, fill: '#ffffff', radius: 3 }, { kind: 'qr', x: 56, y: 1202, size: 42, value: enrollment.qr },
    ...mark(Boolean(values.signature), 55, 1068), ...mark(Boolean(values.signature), 55, 1129),
    ...dateLine(company.city, enrollment.date, { city: [37, 196], day: [207, 244], month: [272, 390], year: [436, 482] }, 1172),
    { kind: 'text', x: 264, y: 1189, size: 10.5, align: 'center', color: wine, runs: [{ text: `Inscrição ${enrollment.code} · ` }, { text: enrollment.confirmed ? 'confirmada' : 'aguardando pagamento', bold: true }] },
    // Termo (metade direita): 1. Identificação e 2. Dados do curso.
    ...onLine(student.name, 662, 428, 358), ...onLine(student.cpf, 595, 451, 161), ...onLine(student.phone, 887, 451, 133),
    ...onLine(course.group, 611, 550, 219), ...onLine(course.start, 673, 572, 136), ...onLine(course.end, 885, 572, 135), ...onLine(course.lessons, 660, 595, 51, 12, 'center'), ...onLine(course.place, 664, 618, 353),
    ...dateLine(company.city, enrollment.date, { city: [642, 781], day: [791, 827], month: [854, 945], year: [985, 1017] }, 1108),
    ...(values.signature ? [{ kind: 'signature', x: 106, y: 1200, w: 360, h: 44 } as Item, { kind: 'signature', x: 600, y: 1148, w: 384, h: 54 } as Item] : []),
    ...formFooter(company, [[110, 194], [241, 324], [362, 502]]), ...formFooter(company, [[581, 662], [708, 790], [826, 954]])
  ];
  return { kind: 'ficha', title: 'Ficha de Inscrição', fileName: `ficha-de-inscricao-${slug(student.name)}.pdf`, pages: [{ background: 'ficha', ...FORM, items }], code: enrollment.code };
}

// Ingresso (arte de 1024 x 1536) no cupom da impressora térmica: 72 mm de largura impressa (bobina de 80 mm),
// cerca de 108 mm de altura. Cada ingresso tem o seu QR (código de validação), o código e o número do evento.
export const TICKET_PRINT_MM = 72;
export type TicketValues = {
  title: string; subtitle: string; dateLine: string; yearLine: string; timeLabel: string; time: string; place: string; attraction: string; highlights: string[];
  number: string; code: string; holder: string; kind: string;
};
export function ticketDocument(values: TicketValues): OfficialDocument {
  const white = '#ffffff', title = fitLine(values.title.toUpperCase(), 600, 50, 26, true);
  const subtitle = values.subtitle ? fitLine(values.subtitle, 600, 24, 15, true) : null;
  const center = (text: string, x: number, y: number, w: number, size: number, options: { bold?: boolean; color?: string; min?: number } = {}): Item[] => {
    const fitted = fitLine(text, w, size, options.min ?? size * 0.6, options.bold);
    return fitted.text ? [{ kind: 'text', x, y, size: fitted.size, runs: [{ text: fitted.text, bold: options.bold }], align: 'center', color: options.color }] : [];
  };
  const left = (text: string, x: number, y: number, w: number, size: number, bold = true): Item[] => {
    const fitted = fitLine(text, w, size, size * 0.55, bold);
    return fitted.text ? [{ kind: 'text', x, y, size: fitted.size, runs: [{ text: fitted.text, bold }] }] : [];
  };
  const items: Item[] = [
    { kind: 'text', x: 528, y: subtitle ? 540 : 556, size: title.size, runs: [{ text: title.text, bold: true }], align: 'center', color: white },
    ...(subtitle ? [{ kind: 'text', x: 528, y: 580, size: subtitle.size, runs: [{ text: subtitle.text, bold: true }], align: 'center', color: white } as Item] : []),
    ...left(values.dateLine.toUpperCase(), 240, 692, 268, 36), ...left(values.yearLine.toUpperCase(), 240, 738, 268, 36),
    ...left(values.timeLabel.toUpperCase(), 680, 690, 258, 24, false), ...left(values.time, 680, 738, 258, 42),
    ...left(values.place, 232, 817, 650, 25), ...left(values.attraction, 300, 926, 485, 36),
    ...center(values.highlights.filter(Boolean).join('  |  ').toUpperCase(), 512, 1015, 730, 22, { bold: true, color: white, min: 12 }),
    { kind: 'box', x: 196, y: 1078, w: 228, h: 228, fill: white, radius: 6 }, { kind: 'qr', x: 200, y: 1082, size: 220, value: values.code },
    ...center(values.code, 310, 1322, 250, 17, { bold: true }),
    ...center('NÚMERO DO', 705, 1114, 250, 26, { bold: true }), ...center('INGRESSO', 705, 1148, 250, 26, { bold: true }),
    ...center(values.number ? `Nº ${values.number}` : 'S/N', 705, 1262, 270, 74, { bold: true }),
    ...center([values.holder, values.kind].filter(Boolean).join(' · '), 705, 1324, 340, 17)
  ];
  const printWidth = TICKET_PRINT_MM / 25.4 * 72;
  return { kind: 'ingresso', title: 'Ingresso', fileName: `ingresso-${slug(values.number || values.code)}.pdf`, pages: [{ background: 'ingresso', ...TICKET, items, printWidth }], code: values.code };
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
