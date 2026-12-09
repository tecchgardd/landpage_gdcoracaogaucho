// Carteirinha do aluno em pé, 70 × 72 mm (justa na capa plástica do crachá), em grade de 2 colunas × 3 linhas no A4
// (6 por folha) com linha de corte. Logo e cores do Coração Gaúcho, nome, o QR da matrícula (o mesmo que a chamada e o
// check-in de aula leem, sem CPF) e o curso da cidade. Medidas em milímetros: imprima em "tamanho real" (100%).
export type BadgeItem = { name: string; qr: string; group: string; footer: string };
export const badgeSize = { width: 70, height: 72, columns: 2, rows: 3 } as const;
export const badgesPerSheet = badgeSize.columns * badgeSize.rows;
const gap = 4, margin = 10, top = 25, qr = 21;

function styles() {
  const { width, height, columns } = badgeSize;
  return `
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html, body { margin: 0; padding: 0; background: #fff; }
  body { font-family: 'Barlow Condensed', 'Arial Narrow', Arial, sans-serif; color: #06110b; }
  .sheet { width: 210mm; height: 297mm; padding: ${margin}mm 0; display: grid; grid-template-columns: repeat(${columns}, ${width}mm); grid-auto-rows: ${height}mm; column-gap: 8mm; row-gap: ${gap}mm; justify-content: center; align-content: start; break-after: page; page-break-after: always; overflow: hidden; }
  .sheet:last-child { break-after: auto; page-break-after: auto; }
  .card { width: ${width}mm; height: ${height}mm; overflow: hidden; background: #fff8ec; outline: .2mm dashed #06110b55; display: grid; grid-template-rows: ${top}mm minmax(0, 1fr) auto 1.8mm; text-align: center; }
  .top { background: #005b25; border-bottom: 1mm solid #f6c545; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1.4mm; padding: 2mm 2.5mm 1.4mm; }
  .top span { width: 12mm; height: 12mm; flex: none; overflow: visible; display: flex; align-items: center; justify-content: center; }
  .top img { width: 100%; height: 100%; object-fit: contain; transform: scale(1.35); }
  .top small { display: block; color: #fff8ec; font-size: 2.6mm; font-weight: 700; letter-spacing: .55mm; line-height: 1; text-transform: uppercase; }
  .top b { display: block; color: #f6c545; font-size: 5.2mm; font-weight: 800; letter-spacing: .08mm; line-height: 1.05; text-transform: uppercase; white-space: nowrap; }
  .body { display: flex; flex-direction: column; align-items: center; justify-content: space-evenly; gap: 1mm; padding: 1.4mm 3mm .6mm; min-height: 0; }
  .info { width: 100%; }
  .label { font-size: 2.4mm; font-weight: 700; letter-spacing: .4mm; text-transform: uppercase; color: #cf1616; line-height: 1; }
  .name { margin-top: .8mm; width: 100%; font-size: 5.2mm; font-weight: 800; text-transform: uppercase; line-height: 1.12; padding-bottom: .3mm; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow-wrap: anywhere; }
  .name.long { font-size: 4.2mm; } .name.longer { font-size: 3.6mm; }
  .qr { display: flex; flex-direction: column; align-items: center; gap: .4mm; background: #fff; border-radius: 1.5mm; padding: .8mm .8mm .6mm; }
  .qr img { width: ${qr}mm; height: ${qr}mm; image-rendering: pixelated; }
  .qr i { font-style: normal; font-size: 2mm; font-weight: 700; letter-spacing: .3mm; text-transform: uppercase; line-height: 1; }
  .qr code { font-family: ui-monospace, Consolas, monospace; font-size: 1.5mm; max-width: 44mm; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1.1; }
  .footer { padding: 1mm 3mm 1.4mm; font-size: 3.6mm; font-weight: 800; line-height: 1.1; color: #005b25; text-transform: uppercase; letter-spacing: .1mm; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .flag { display: grid; grid-template-columns: 1fr 1fr 1fr; } .flag em:nth-child(1) { background: #005b25; } .flag em:nth-child(2) { background: #cf1616; } .flag em:nth-child(3) { background: #f6c545; }
  @media screen { body { background: #d9d4c7; padding: 6mm 0; } .sheet { margin: 0 auto 6mm; background: #fff; box-shadow: 0 1mm 4mm #0003; } }
`;
}

function element<K extends keyof HTMLElementTagNameMap>(doc: Document, tag: K, className?: string, text?: string) {
  const node = doc.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export async function printStudentBadges(items: BadgeItem[]) {
  if (!items.length) throw new Error('Selecione ao menos um aluno.');
  const perSheet = badgesPerSheet;
  const page = window.open('', '_blank');
  if (!page) throw new Error('Permita a abertura da janela de impressão no navegador.');
  page.opener = null;
  const doc = page.document;
  doc.documentElement.lang = 'pt-BR';
  doc.title = items.length === 1 ? `Carteirinha · ${items[0].name}` : `Carteirinhas · ${items[0].group}`;
  const style = doc.createElement('style');
  style.textContent = styles();
  doc.head.append(style);
  try {
    const { default: QRCode } = await import('qrcode');
    // Logo sem fundo (traço branco e as cores da bandeira), que aparece sobre o verde do topo.
    const logo = new URL('/assets/logo4.png', window.location.origin).href;
    const images: HTMLImageElement[] = [];
    let sheet: HTMLElement | undefined;
    for (const [index, item] of items.entries()) {
      if (index % perSheet === 0) { sheet = element(doc, 'section', 'sheet'); doc.body.append(sheet); }
      const card = element(doc, 'article', 'card');
      card.setAttribute('aria-label', `Carteirinha de ${item.name}`);
      const top = element(doc, 'div', 'top'), badge = element(doc, 'span'), image = element(doc, 'img'), brand = element(doc, 'div');
      image.src = logo; image.alt = 'Coração Gaúcho'; images.push(image);
      badge.append(image); brand.append(element(doc, 'small', '', 'Curso de Danças'), element(doc, 'b', '', 'Coração Gaúcho'));
      top.append(badge, brand);
      const info = element(doc, 'div', 'info');
      const length = item.name.trim().length;
      info.append(element(doc, 'div', 'label', 'Aluno(a)'), element(doc, 'div', `name${length > 22 ? ' longer' : length > 16 ? ' long' : ''}`, item.name.trim()));
      const qr = element(doc, 'div', 'qr'), code = element(doc, 'img');
      code.alt = `QR de presença de ${item.name}`;
      // Margem de 2 módulos e correção M: lê bem na câmera do celular a partir de uns 15 mm.
      code.src = await QRCode.toDataURL(item.qr, { width: 512, margin: 2, errorCorrectionLevel: 'M' });
      images.push(code);
      qr.append(code, element(doc, 'i', '', 'Presença'), element(doc, 'code', '', item.qr));
      const body = element(doc, 'div', 'body'), flag = element(doc, 'div', 'flag');
      body.append(info, qr);
      flag.append(element(doc, 'em'), element(doc, 'em'), element(doc, 'em'));
      card.append(top, body, element(doc, 'div', 'footer', item.footer), flag);
      sheet!.append(card);
    }
    await Promise.all(images.map(item => item.decode().catch(() => undefined)));
    if (!page.closed) { page.focus(); page.print(); }
  } catch {
    page.close();
    throw new Error('Não foi possível preparar a impressão. Tente novamente.');
  }
}
