// Carteirinha do aluno em pé, com 54 mm de largura, em grade de 3 colunas no A4 com linha de corte: 3 linhas (9 por
// folha, 80 mm de altura) ou 4 linhas (12 por folha, 66 mm). Logo e cores do Coração Gaúcho, nome, o QR da matrícula
// (o mesmo que a chamada e o check-in de aula leem, sem CPF) e o curso da cidade; o topo e o QR se ajustam à altura.
// Medidas em milímetros: a impressão deve sair em "tamanho real" (100%).
export type BadgeItem = { name: string; qr: string; group: string; footer: string };
export const badgeLayouts = { 3: { rows: 3, height: 80 }, 4: { rows: 4, height: 66 } } as const;
export type BadgeRows = keyof typeof badgeLayouts;
export const badgeWidth = 54;
const badgeHeights = { min: 62, max: 86, standard: 66 } as const;
const columns = 3, gap = 4, margin = 8;

export const clampBadgeHeight = (value: number) => Math.min(badgeHeights.max, Math.max(badgeHeights.min, Math.round(Number.isFinite(value) ? value : badgeHeights.standard)));
const badgesPerSheet = (height: number) => columns * Math.max(1, Math.floor((297 - 2 * margin + gap) / (clampBadgeHeight(height) + gap)));

// Grade escolhida fica guardada neste navegador (preferência do painel, sem dado pessoal).
const rowsKey = 'cg-cracha-linhas';
export const storedBadgeRows = (): BadgeRows => { try { return window.localStorage.getItem(rowsKey) === '3' ? 3 : 4; } catch { return 4; } };
export const storeBadgeRows = (rows: BadgeRows) => { try { window.localStorage.setItem(rowsKey, String(rows)); } catch { /* sem armazenamento: vale só nesta tela */ } };

function styles(height: number) {
  const compact = height < 78;
  const top = compact ? 21 : 24;
  const qr = Math.min(27, Math.max(12, height - top - 32));
  return `
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html, body { margin: 0; padding: 0; background: #fff; }
  body { font-family: 'Barlow Condensed', 'Arial Narrow', Arial, sans-serif; color: #06110b; }
  .sheet { width: 210mm; height: 297mm; padding: ${margin}mm 18mm; display: grid; grid-template-columns: repeat(${columns}, ${badgeWidth}mm); grid-auto-rows: ${height}mm; column-gap: 6mm; row-gap: ${gap}mm; align-content: start; break-after: page; page-break-after: always; overflow: hidden; }
  .sheet:last-child { break-after: auto; page-break-after: auto; }
  .card { width: ${badgeWidth}mm; height: ${height}mm; overflow: hidden; background: #fff8ec; outline: .2mm dashed #06110b55; display: grid; grid-template-rows: ${top}mm minmax(0, 1fr) auto 1.6mm; text-align: center; }
  .top { background: #005b25; border-bottom: .9mm solid #f6c545; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${compact ? .5 : .9}mm; padding: 1.2mm 2mm; }
  .top span { width: ${compact ? 10 : 13}mm; height: ${compact ? 10 : 13}mm; flex: none; display: flex; align-items: center; justify-content: center; }
  .top img { width: 100%; height: 100%; object-fit: contain; transform: scale(1.55); }
  .top small { display: block; color: #fff8ec; font-size: 2.3mm; font-weight: 700; letter-spacing: .45mm; line-height: 1; text-transform: uppercase; }
  .top b { display: block; color: #f6c545; font-size: ${compact ? 3.7 : 4}mm; font-weight: 800; letter-spacing: .05mm; line-height: 1.05; text-transform: uppercase; white-space: nowrap; }
  .body { display: flex; flex-direction: column; align-items: center; justify-content: space-evenly; gap: 1mm; padding: 1.6mm 2.5mm .8mm; min-height: 0; }
  .info { width: 100%; }
  .label { font-size: 2.1mm; font-weight: 700; letter-spacing: .35mm; text-transform: uppercase; color: #cf1616; line-height: 1; }
  .name { margin-top: .8mm; width: 100%; font-size: 4.6mm; font-weight: 800; line-height: 1.05; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow-wrap: anywhere; }
  .name.long { font-size: ${compact ? 3.6 : 3.9}mm; } .name.longer { font-size: ${compact ? 3.1 : 3.3}mm; }
  .qr { display: flex; flex-direction: column; align-items: center; gap: .4mm; background: #fff; border-radius: 1.5mm; padding: .8mm .8mm .6mm; }
  .qr img { width: ${qr}mm; height: ${qr}mm; image-rendering: pixelated; }
  .qr i { font-style: normal; font-size: 1.8mm; font-weight: 700; letter-spacing: .25mm; text-transform: uppercase; line-height: 1; }
  .qr code { font-family: ui-monospace, Consolas, monospace; font-size: 1.3mm; max-width: ${Math.max(qr, 22)}mm; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1.1; }
  .footer { padding: 1.2mm 2.5mm 1.5mm; font-size: 3.2mm; font-weight: 800; line-height: 1.1; color: #005b25; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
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

export async function printStudentBadges(items: BadgeItem[], rows: BadgeRows = storedBadgeRows()) {
  if (!items.length) throw new Error('Selecione ao menos um aluno.');
  const height = clampBadgeHeight(badgeLayouts[rows].height), perSheet = badgesPerSheet(height);
  const page = window.open('', '_blank');
  if (!page) throw new Error('Permita a abertura da janela de impressão no navegador.');
  page.opener = null;
  const doc = page.document;
  doc.documentElement.lang = 'pt-BR';
  doc.title = items.length === 1 ? `Carteirinha · ${items[0].name}` : `Carteirinhas · ${items[0].group}`;
  const style = doc.createElement('style');
  style.textContent = styles(height);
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
      info.append(element(doc, 'div', 'label', 'Aluno(a)'), element(doc, 'div', `name${length > 30 ? ' longer' : length > 18 ? ' long' : ''}`, item.name.trim()));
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
