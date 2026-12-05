export async function printEventDocument(title: string, lines: string[], code?: string) {
  const page = window.open('', '_blank');
  if (!page) throw new Error('Permita a abertura da janela de impressão no navegador.');
  page.opener = null;
  const doc = page.document;
  doc.documentElement.lang = 'pt-BR';
  doc.title = title;
  const style = doc.createElement('style');
  style.textContent = `
    body { margin: 1.5rem; color: #17271e; font: 16px/1.45 system-ui, sans-serif; }
    main { box-sizing: border-box; max-width: 34rem; margin: auto; border: 1px solid #a0a69f; padding: 1.5rem; text-align: center; overflow-wrap: anywhere; break-inside: avoid; }
    h1 { font-size: 1.75rem; margin: .5rem 0; }
    p { margin: .25rem 0; }
    figure { margin: .75rem 0 0; }
    figcaption { font-size: .85rem; }
  `;
  doc.head.append(style);
  const content = doc.createElement('main');
  const brand = doc.createElement('p');
  brand.textContent = 'GD Coração Gaúcho';
  const heading = doc.createElement('h1');
  heading.textContent = title;
  content.append(brand, heading);
  for (const line of lines) {
    const paragraph = doc.createElement('p');
    paragraph.textContent = line;
    content.append(paragraph);
  }
  doc.body.append(content);

  try {
    if (code) {
      const { default: QRCode } = await import('qrcode');
      const figure = doc.createElement('figure');
      const qr = doc.createElement('img');
      qr.alt = 'QR do ingresso';
      qr.width = qr.height = 180;
      qr.src = await QRCode.toDataURL(code, { width: 360, margin: 4 });
      const caption = doc.createElement('figcaption');
      caption.textContent = code;
      figure.append(qr, caption);
      content.append(figure);
      await qr.decode();
    }
    if (!page.closed) {
      page.focus();
      page.print();
    }
  } catch {
    page.close();
    throw new Error('Não foi possível preparar a impressão. Tente novamente.');
  }
}
