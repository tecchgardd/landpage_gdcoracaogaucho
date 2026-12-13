// Prepara as artes oficiais de public/docs para o preenchimento dinâmico (npm run docs:arte). A arte continua
// inteira: só saem os textos de exemplo que o sistema escreve com os dados reais (contatos do rodapé, datas
// "___/___/___", o texto da seção 3 do termo). Saída em public/docs/modelos (fundos usados pela tela e pelo PDF).
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const out = 'public/docs/modelos';
mkdirSync(out, { recursive: true });

async function load(file) {
  const { data, info } = await sharp(`public/docs/${file}`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, W: info.width, H: info.height };
}
const clamp = value => Math.max(0, Math.min(255, Math.round(value)));
const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
// Para a página de continuação: apaga os pixels que passam no teste com a média dos vizinhos que não passam.
function erase(img, [x0, y0, x1, y1], test) {
  const { data, W } = img;
  for (let round = 0; round < 40; round++) {
    let changed = 0;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = (y * W + x) * 3; if (!test(data[i], data[i + 1], data[i + 2])) continue;
      let r = 0, g = 0, b = 0, n = 0;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const j = ((y + dy) * W + x + dx) * 3; if (test(data[j], data[j + 1], data[j + 2])) continue; r += data[j]; g += data[j + 1]; b += data[j + 2]; n++; }
      if (n) { data[i] = r / n; data[i + 1] = g / n; data[i + 2] = b / n; changed++; }
    }
    if (!changed) break;
  }
}
// Tinta sobre o papel (inclui o serrilhado das letras); "black" poupa o vinho das faixas.
const dark = (r, g, b) => lum(r, g, b) < 212 || (r - g > 55 && g < 150);
const soft = (r, g, b) => lum(r, g, b) < 168 || (r - g > 70 && g < 120);
const black = (r, g, b) => lum(r, g, b) < 200 && Math.abs(r - g) < 45;
const light = (r, g, b) => lum(r, g, b) > 120;
const parchment = (r, g, b) => r >= 222 && g >= 196 && b >= 150 && r - b < 85;

// Apaga a tinta dentro do retângulo: o fundo local é estimado numa grade de 8 px (a metade mais clara de cada
// célula, ou a mais escura quando o texto é claro sobre fundo escuro) e o que destoa dele vira esse fundo.
function clean(img, [x0, y0, x1, y1], { inkOnLight = true, gap = 9, keepWine = false, grow = 2 } = {}) {
  const { data, W } = img, C = 8;
  const cols = Math.ceil((x1 - x0 + 1) / C), rows = Math.ceil((y1 - y0 + 1) / C);
  const cells = [];
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
    const list = [];
    for (let y = y0 + r * C; y < Math.min(y1 + 1, y0 + (r + 1) * C); y++) for (let x = x0 + q * C; x < Math.min(x1 + 1, x0 + (q + 1) * C); x++) { const i = (y * W + x) * 3; list.push([lum(data[i], data[i + 1], data[i + 2]), data[i], data[i + 1], data[i + 2]]); }
    list.sort((m, n) => inkOnLight ? n[0] - m[0] : m[0] - n[0]);
    const half = list.slice(0, Math.max(1, Math.floor(list.length * 0.45)));
    cells.push([0, 1, 2, 3].map(k => half.reduce((sum, item) => sum + item[k], 0) / half.length));
  }
  // Célula tomada pela tinta (sem papel limpo) herda a vizinha mais clara.
  for (let pass = 0; pass < 2; pass++) for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
    const c = cells[r * cols + q];
    for (const [dq, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = cells[(r + dr) * cols + q + dq]; if (q + dq < 0 || q + dq >= cols || !n) continue; if (inkOnLight ? n[0] - c[0] > 18 : c[0] - n[0] > 18) cells[r * cols + q] = c.map((v, k) => (v + n[k]) / 2); }
  }
  const at = (q, r) => cells[Math.min(rows - 1, Math.max(0, r)) * cols + Math.min(cols - 1, Math.max(0, q))];
  const mask = new Uint8Array((x1 - x0 + 1) * (y1 - y0 + 1)), w = x1 - x0 + 1;
  const ground = (x, y) => { const fx = (x - x0) / C - 0.5, fy = (y - y0) / C - 0.5, q = Math.floor(fx), r = Math.floor(fy), tx = fx - q, ty = fy - r;
    return [0, 1, 2, 3].map(k => (at(q, r)[k] * (1 - tx) + at(q + 1, r)[k] * tx) * (1 - ty) + (at(q, r + 1)[k] * (1 - tx) + at(q + 1, r + 1)[k] * tx) * ty); };
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = (y * W + x) * 3, l = lum(data[i], data[i + 1], data[i + 2]), g = ground(x, y);
    if (keepWine && data[i] - data[i + 1] > 70 && data[i + 1] < 90) continue;
    const tint = inkOnLight && (data[i] - data[i + 2]) - (g[1] - g[3]) > 14;
    if (tint || (inkOnLight ? g[0] - l > gap : l - g[0] > gap)) mask[(y - y0) * w + x - x0] = 1;
  }
  // O preenchimento usa a média dos pixels limpos de cada célula (mesmo tom do papel em volta, sem clarear).
  const near = (x, y) => { for (let dy = -grow; dy <= grow; dy++) for (let dx = -grow; dx <= grow; dx++) { const yy = y + dy - y0, xx = x + dx - x0; if (yy >= 0 && xx >= 0 && xx < w && yy <= y1 - y0 && mask[yy * w + xx]) return true; } return false; };
  const sums = cells.map(() => [0, 0, 0, 0, 0]);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (near(x, y)) continue;
    const c = sums[Math.floor((y - y0) / C) * cols + Math.floor((x - x0) / C)], i = (y * W + x) * 3;
    c[0] += data[i]; c[1] += data[i + 1]; c[2] += data[i + 2]; c[3]++; c[4] += lum(data[i], data[i + 1], data[i + 2]) ** 2;
  }
  const spread = sums.map(c => c[3] >= 6 ? Math.sqrt(Math.max(0, c[4] / c[3] - (lum(c[0] / c[3], c[1] / c[3], c[2] / c[3])) ** 2)) : 2);
  cells.forEach((cell, index) => { const c = sums[index]; if (c[3] >= 6) cells[index] = [cell[0], c[0] / c[3], c[1] / c[3], c[2] / c[3]]; });
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!near(x, y)) continue;
    const i = (y * W + x) * 3, g = ground(x, y);
    // Grão do papel: ruído suave (fixo, sem aleatoriedade entre execuções) com a variação medida em volta.
    const amp = Math.min(6, spread[Math.floor((y - y0) / C) * cols + Math.floor((x - x0) / C)] ?? 2);
    const n = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453 % 1 + Math.sin(Math.floor(x / 3) * 3.1 + Math.floor(y / 3) * 7.7) * 0.6) * amp;
    data[i] = clamp(g[1] + n); data[i + 1] = clamp(g[2] + n); data[i + 2] = clamp(g[3] + n);
  }
  // O brilho claro em volta das letras da arte também some.
  if (inkOnLight) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = (y * W + x) * 3, g = ground(x, y);
    if (lum(data[i], data[i + 1], data[i + 2]) - lum(g[1], g[2], g[3]) > 9) { data[i] = g[1]; data[i + 1] = g[2]; data[i + 2] = g[3]; }
  }
}
const save = (img, name, quality = 88) => sharp(img.data, { raw: { width: img.W, height: img.H, channels: 3 } }).jpeg({ quality, mozjpeg: true, chromaSubsampling: '4:4:4' }).toFile(`${out}/${name}`);

// Termo de compromisso (1055 x 1491).
const term = await load('Termo de Compromisso Coração Gaúcho-1.png');
const termContacts = [[352, 1412, 462, 1445], [519, 1412, 642, 1445], [697, 1412, 886, 1445]];
for (const rect of termContacts) clean(term, rect, { inkOnLight: false, gap: 20 });
clean(term, [90, 290, 978, 344]);           // introdução: o sistema escreve "Eu, <nome>, inscrito(a) no CPF..."
clean(term, [72, 723, 996, 941]); // seção 3: texto da versão publicada do termo
clean(term, [80, 712, 996, 722], { keepWine: true, grow: 1 });
clean(term, [254, 584, 443, 605]);          // início
clean(term, [567, 584, 752, 605]);          // término
clean(term, [577, 1052, 983, 1078]);        // local e data
await save(term, 'termo.jpg');

// Página de continuação do termo: cabeçalho e rodapé da arte, papel liso no meio.
const base = await load('Termo de Compromisso Coração Gaúcho-1.png');
for (const rect of termContacts) clean(base, rect, { inkOnLight: false, gap: 20 });
{
  // Média do papel numa grade de 12 px (só pixels de papel), vizinhos preenchem as células vazias, depois interpolação.
  const { data, W } = base;
  const top = 286, bottom = 1338, C = 12;
  const kept = (x, y) => x >= 890 && y >= 1190;
  const cols = Math.ceil(W / C), rows = Math.ceil(bottom / C) + 2;
  const sum = new Float64Array(cols * rows * 3), count = new Float64Array(cols * rows);
  for (let y = top - 30; y < bottom + 8; y++) for (let x = 40; x < W; x++) {
    const i = (y * W + x) * 3;
    if (!parchment(data[i], data[i + 1], data[i + 2]) || (x > 815 && x < 1005 && y > 700 && y < 945)) continue;
    const c = Math.floor(y / C) * cols + Math.floor(x / C);
    sum[c * 3] += data[i]; sum[c * 3 + 1] += data[i + 1]; sum[c * 3 + 2] += data[i + 2]; count[c]++;
  }
  const cell = new Float64Array(cols * rows * 3), filled = new Uint8Array(cols * rows);
  for (let c = 0; c < cols * rows; c++) if (count[c] > 20) { for (let k = 0; k < 3; k++) cell[c * 3 + k] = sum[c * 3 + k] / count[c]; filled[c] = 1; }
  for (let round = 0; round < 60 && filled.includes(0); round++) {
    const next = filled.slice();
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
      const c = r * cols + q; if (filled[c]) continue;
      let n = 0; const acc = [0, 0, 0];
      for (const [dq, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const qq = q + dq, rr = r + dr; if (qq < 0 || rr < 0 || qq >= cols || rr >= rows || !filled[rr * cols + qq]) continue; for (let k = 0; k < 3; k++) acc[k] += cell[(rr * cols + qq) * 3 + k]; n++; }
      if (n) { for (let k = 0; k < 3; k++) cell[c * 3 + k] = acc[k] / n; next[c] = 1; }
    }
    filled.set(next);
  }
  // Suaviza a grade (3 passadas de média 3x3) para não aparecer o quadriculado.
  for (let pass = 0; pass < 3; pass++) {
    const copy = cell.slice();
    for (let r = 1; r < rows - 1; r++) for (let q = 1; q < cols - 1; q++) for (let k = 0; k < 3; k++) {
      let acc = 0; for (let dr = -1; dr <= 1; dr++) for (let dq = -1; dq <= 1; dq++) acc += copy[((r + dr) * cols + q + dq) * 3 + k];
      cell[(r * cols + q) * 3 + k] = acc / 9;
    }
  }
  const at = (q, r, k) => cell[(Math.min(rows - 1, Math.max(0, r)) * cols + Math.min(cols - 1, Math.max(0, q))) * 3 + k];
  for (let y = top; y < bottom; y++) for (let x = 40; x < W; x++) {
    if (kept(x, y)) continue;
    const fx = x / C - 0.5, fy = y / C - 0.5, q = Math.floor(fx), r = Math.floor(fy), tx = fx - q, ty = fy - r, i = (y * W + x) * 3;
    for (let k = 0; k < 3; k++) data[i + k] = (at(q, r, k) * (1 - tx) + at(q + 1, r, k) * tx) * (1 - ty) + (at(q, r + 1, k) * (1 - tx) + at(q + 1, r + 1, k) * tx) * ty;
  }
  // Ao lado da cuia: tira as bordas das caixas da arte (a bomba e a cuia ficam).
  const line = (r, g, b) => g < 95 && r - g > 45;
  erase(base, [890, 1190, 905, 1316], (r, g, b) => !parchment(r, g, b));
  erase(base, [905, 1255, 945, 1300], (r, g, b) => !parchment(r, g, b) && b > 60);
  erase(base, [996, 1190, 1010, 1292], line);
  // Emenda suave entre o papel liso e a área mantida da cuia.
  for (let y = 1190; y < bottom; y++) for (let x = 890; x < 896; x++) {
    const i = (y * W + x) * 3, t = (x - 889) / 7, j = (y * W + 889) * 3;
    for (let k = 0; k < 3; k++) data[i + k] = data[j + k] * (1 - t) + data[i + k] * t;
  }
}
await save(base, 'termo-continuacao.jpg');

// Ficha de inscrição + termo resumido, lado a lado na mesma folha (1055 x 1491, versão A com responsável).
// Saem os contatos de exemplo do rodapé das duas metades e as datas "___/___/___", que recebem os valores reais.
const form = await load('ficha-termo-coracao-gaucho.png');
for (const rect of [[108, 1420, 198, 1446], [236, 1420, 328, 1446], [356, 1420, 506, 1446], [578, 1420, 666, 1446], [704, 1420, 794, 1446], [822, 1420, 958, 1446]]) clean(form, rect, { inkOnLight: false, gap: 20 });
for (const rect of [[163, 404, 311, 422], [176, 755, 316, 773], [343, 755, 481, 773], [671, 560, 812, 578], [883, 560, 1022, 578], [170, 952, 222, 970]]) clean(form, rect);
await save(form, 'ficha.jpg', 90);

// Ingresso (1024 x 1536, preto e branco para a impressora térmica): título, data, horário, local, atração, destaques,
// QR e número de exemplo saem; a plataforma escreve os do evento e de cada ingresso.
// Fundo liso linha a linha: cada linha recebe a mediana dos pixels de fundo dela (escuros na faixa preta, claros no
// papel e no cinza do local), o que mantém o degradê e não deixa sombra das letras grandes do exemplo.
function flatten(img, [x0, y0, x1, y1], dark = false) {
  const { data, W } = img;
  let last = null;
  for (let y = y0; y <= y1; y++) {
    const row = [];
    for (let x = x0; x <= x1; x++) { const i = (y * W + x) * 3, l = lum(data[i], data[i + 1], data[i + 2]); if (dark ? l < 70 : l > 170) row.push([l, data[i], data[i + 1], data[i + 2]]); }
    if (row.length > (x1 - x0) * 0.08) { row.sort((m, n) => m[0] - n[0]); last = row[Math.floor(row.length * (dark ? 0.35 : 0.7))]; }
    if (!last) continue;
    for (let x = x0; x <= x1; x++) { const i = (y * W + x) * 3, grain = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453 % 1) * (dark ? 1 : 2); data[i] = clamp(last[1] + grain); data[i + 1] = clamp(last[2] + grain); data[i + 2] = clamp(last[3] + grain); }
  }
}
const ticket = await load('ingresso-coracao-gaucho.png');
flatten(ticket, [212, 486, 845, 592], true);   // título e subtítulo na faixa preta
flatten(ticket, [236, 652, 512, 748]);         // data
flatten(ticket, [676, 652, 945, 748]);         // horário
flatten(ticket, [330, 776, 890, 830]);         // local (cinza)
flatten(ticket, [226, 790, 330, 830]);
flatten(ticket, [430, 872, 788, 944]);         // atração
flatten(ticket, [268, 886, 430, 944]);
flatten(ticket, [140, 988, 886, 1024], true);  // destaques
flatten(ticket, [170, 1080, 450, 1325]);       // QR de exemplo
flatten(ticket, [585, 1068, 835, 1158]);       // rótulo "Código do ingresso"
flatten(ticket, [565, 1190, 845, 1282]);       // número 001
await save(ticket, 'ingresso.jpg', 90);

// Comprovante de compra (748 x 1013): os campos já são caixas vazias; o QR de exemplo fica coberto pelo real.
const receipt = await load('comprovante-compra-coracao-gaucho.png');
await save(receipt, 'comprovante.jpg', 90);
console.log('Modelos gerados em', out);
