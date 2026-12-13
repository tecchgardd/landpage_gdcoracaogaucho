import { boldWidths, regularWidths } from './metrics';

// Documento oficial já montado: cada página é a arte de public/docs/modelos com os itens por cima, em pixels da
// arte (origem no canto superior esquerdo, `y` do texto é a linha de base). A tela (DocumentSheet) e o PDF (pdf.ts)
// desenham exatamente estes itens, então o que a pessoa lê é o que vai para o PDF.
export type Background = 'termo' | 'termo-continuacao' | 'ficha' | 'comprovante' | 'ingresso';
export type Run = { text: string; bold?: boolean };
export type Item =
  | { kind: 'text'; x: number; y: number; size: number; runs: Run[]; color?: string; align?: 'left' | 'center' | 'right'; width?: number }
  | { kind: 'qr'; x: number; y: number; size: number; value: string }
  | { kind: 'signature'; x: number; y: number; w: number; h: number }
  | { kind: 'check'; x: number; y: number; size: number; color?: string }
  | { kind: 'icon'; x: number; y: number; size: number }
  | { kind: 'box'; x: number; y: number; w: number; h: number; fill?: string; stroke?: string; radius?: number };
// printWidth: largura da página do PDF em pontos (padrão A4, 595,28); o ingresso sai no cupom térmico de 72 mm.
export type Page = { background: Background; width: number; height: number; items: Item[]; printWidth?: number };
export type OfficialDocument = { kind: 'termo' | 'ficha' | 'comprovante' | 'ingresso'; title: string; fileName: string; pages: Page[]; code?: string };

export const backgroundFile = (background: Background) => `/docs/modelos/${background}.jpg`;
export const ink = '#1d1a14';
export const wine = '#7a1a22';

// Só caracteres que a Helvetica do PDF consegue escrever (Latin-1 + aspas e travessões comuns).
const replacements: Record<string, string> = { '‘': "'", '’': "'", '“': '"', '”': '"', '–': '-', '—': '-', '…': '...', ' ': ' ', '•': '-' };
export function clean(value: unknown) {
  return String(value ?? '').normalize('NFC').replace(/[‘’“”–—… •]/g, char => replacements[char]).replace(/[^\x20-\x7e\xa0-\xff\n]/g, '').replace(/[ \t]+/g, ' ');
}
const widthOf = (char: string, bold?: boolean) => { const code = char.charCodeAt(0); return ((bold ? boldWidths : regularWidths)[code - 32] || 556) / 1000; };
export const textWidth = (text: string, size: number, bold?: boolean) => [...text].reduce((sum, char) => sum + widthOf(char, bold), 0) * size;
export const runsWidth = (runs: Run[], size: number) => runs.reduce((sum, run) => sum + textWidth(run.text, size, run.bold), 0);

// Maior corpo (até `size`, no mínimo `min`) em que o texto cabe na largura; se nem assim couber, corta com reticências.
export function fitLine(text: string, width: number, size: number, min = size * 0.72, bold?: boolean): { text: string; size: number } {
  const value = clean(text).replace(/\n/g, ' ').trim();
  let current = size;
  while (current > min && textWidth(value, current, bold) > width) current = Math.round((current - 0.25) * 100) / 100;
  if (textWidth(value, current, bold) <= width) return { text: value, size: current };
  let cut = value;
  while (cut.length > 1 && textWidth(`${cut}...`, current, bold) > width) cut = cut.slice(0, -1);
  return { text: `${cut.trimEnd()}...`, size: current };
}

// **negrito** dentro do texto do termo.
export function markup(text: string): Run[] {
  const runs: Run[] = [];
  clean(text).split(/(\*\*[^*]+\*\*)/).forEach(part => { if (!part) return; const bold = part.startsWith('**') && part.endsWith('**'); runs.push({ text: bold ? part.slice(2, -2) : part, bold }); });
  return runs;
}

// Quebra as linhas por palavra, respeitando o negrito de cada trecho.
export function wrap(runs: Run[], width: number, size: number): Run[][] {
  const words: Run[] = [];
  for (const run of runs) for (const piece of run.text.split(/(\s+)/)) if (piece) words.push({ text: piece, bold: run.bold });
  const lines: Run[][] = [];
  let line: Run[] = [], used = 0;
  for (const word of words) {
    const space = /^\s+$/.test(word.text);
    const w = textWidth(space ? ' ' : word.text, size, word.bold);
    if (space) { if (line.length) { line.push({ text: ' ', bold: word.bold }); used += w; } continue; }
    if (used + w > width && line.length) {
      while (line.length && line.at(-1)!.text === ' ') line.pop();
      lines.push(line); line = []; used = 0;
    }
    line.push(word); used += w;
  }
  while (line.length && line.at(-1)!.text === ' ') line.pop();
  if (line.length) lines.push(line);
  // Junta palavras vizinhas do mesmo estilo (menos itens para desenhar).
  return lines.map(items => items.reduce<Run[]>((acc, item) => { const last = acc.at(-1); if (last && Boolean(last.bold) === Boolean(item.bold)) last.text += item.text; else acc.push({ ...item }); return acc; }, []));
}

// Texto do termo publicado: parágrafos separados por linha em branco, "- " vira item com check e "> " vira a
// caixa de destaque. Os campos {{aluno.nome}} etc. já chegam preenchidos.
export type Block = { type: 'p' | 'item' | 'note'; runs: Run[] };
export function parseBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  const flush = () => { if (paragraph.length) { blocks.push({ type: 'p', runs: markup(paragraph.join(' ')) }); paragraph = []; } };
  for (const raw of clean(text).split('\n')) {
    const line = raw.trim();
    if (!line) { flush(); continue; }
    if (/^[-*] /.test(line)) { flush(); blocks.push({ type: 'item', runs: markup(line.slice(2)) }); continue; }
    if (line.startsWith('> ')) { flush(); blocks.push({ type: 'note', runs: markup(line.slice(2)) }); continue; }
    paragraph.push(line);
  }
  flush();
  return blocks;
}

export const fill = (template: string, values: Record<string, string>) => template.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (match, key: string) => values[key] ?? match);
