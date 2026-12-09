// Auditoria responsiva (docs/mobile-responsiveness-audit.md): cada rota carregada uma vez e medida em todas as larguras.
// Uso: node seed-demo.cjs && node audit.cjs <rotulo> [filtro]; servidor em modo local (AUDIT_BASE_URL, padrão :3147).
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');
const B = process.env.AUDIT_BASE_URL || 'http://localhost:3147';
const OUT = (process.env.AUDIT_OUT || path.join(require('os').tmpdir(), 'auditoria-mobile')) + '/';
fs.mkdirSync(OUT, { recursive: true });
const tag = process.argv[2] || 'antes';
const only = process.argv[3] ? new RegExp(process.argv[3]) : null;
const widths = [320, 360, 375, 390, 393, 414, 430, 480, 600, 719, 720, 768, 820, 1024, 1280, 1440, 1920];
const shots = [360, 390, 1440];
const measure = () => {
  const vw = document.documentElement.clientWidth;
  const clipped = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/(auto|scroll|hidden|clip)/.test(s.overflowX)) return true; } return false; };
  const name = (el) => { let s = el.tagName.toLowerCase(); if (el.id) s += '#' + el.id; const c = (el.getAttribute('class') || '').split(/\s+/).filter(Boolean).slice(0, 4).join('.'); if (c) s += '.' + c; const t = (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30); return t ? `${s} "${t}"` : s; };
  const off = [];
  for (const el of document.body.querySelectorAll('*')) {
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
    const st = getComputedStyle(el); if (st.visibility === 'hidden' || st.position === 'fixed' && r.right <= vw + 1) continue;
    if ((r.right > vw + 1 || r.left < -1) && !clipped(el)) off.push({ el: name(el), right: Math.round(r.right), w: Math.round(r.width) });
  }
  // só os "mais externos": descarta descendentes de outro já listado
  const small = [];
  for (const el of document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=tab],summary')) {
    const r = el.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0) continue;
    if (el.closest('p,li p,.prose') && el.tagName === 'A') continue;
    if (r.height < 32 || r.width < 32) small.push(`${name(el)} ${Math.round(r.width)}x${Math.round(r.height)}`);
  }
  return { overflow: document.documentElement.scrollWidth - vw, off: off.slice(0, 6), small: small.slice(0, 8), smallCount: small.length };
};
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const report = [];
  const run = async (ctx, routes) => {
    for (const [label, path, prep] of routes) {
      if (only && !only.test(label)) continue;
      const page = await ctx.newPage(); const errors = [];
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
      page.on('pageerror', e => errors.push('pageerror: ' + e.message.slice(0, 160)));
      await page.setViewportSize({ width: 390, height: 844 });
      try { await page.goto(B + path, { waitUntil: 'networkidle', timeout: 180000 }); } catch (e) { report.push({ label, path, error: e.message.slice(0, 120) }); await page.close(); continue; }
      await page.waitForTimeout(1500);
      if (prep) try { await prep(page); await page.waitForTimeout(800); } catch (e) { errors.push('prep: ' + e.message.slice(0, 100)); }
      const result = { label, path, url: page.url().replace(B, ''), byWidth: {} };
      for (const w of widths) {
        await page.setViewportSize({ width: w, height: w < 720 ? 844 : w < 1024 ? 1180 : 900 });
        await page.waitForTimeout(350);
        const m = await page.evaluate(measure);
        result.byWidth[w] = m;
        if (shots.includes(w)) await page.screenshot({ path: `${OUT}${tag}-${label}-${w}.png` });
      }
      // orientação horizontal (celular deitado)
      await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(350);
      result.landscape = await page.evaluate(measure);
      result.errors = [...new Set(errors)].slice(0, 5);
      report.push(result); await page.close();
      const bad = widths.filter(w => result.byWidth[w].overflow > 0);
      console.log(`${label.padEnd(28)} overflow em: ${bad.join(',') || '-'}  toques<32@390: ${result.byWidth[390].smallCount}  erros: ${result.errors.length}`);
    }
  };
  const state = fs.readFileSync(OUT + 'estado-demo.json', 'utf8'); const demo = JSON.parse(state);
  const mine = demo.enrollments.find(e => e.accountId === 'aluno-demonstracao').id, other = demo.enrollments.find(e => e.accountId !== 'aluno-demonstracao').id;
  const seeded = async () => { const c = await browser.newContext(); await c.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, ['cg-fluxos-funcionais-v1', state]); return c; };
  const site = await seeded();
  const routes = [
    ['site-home', '/'], ['site-sobre', '/sobre'], ['site-curso', '/curso'], ['site-blog', '/blog'], ['site-termos', '/termos'], ['site-privacidade', '/privacidade'], ['site-cookies', '/cookies'],
    ['loja-vitrine', '/loja'], ['loja-produtos', '/loja?categoria=produtos'],
    ['loja-evento', '/loja/eventos/baile-coracao-gaucho'],
    ['loja-produto', '/loja/produtos/camiseta-coracao-gaucho'],
    ['loja-curso-online', '/loja/cursos/introducao-a-danca-gaucha'],
    ['loja-carrinho', '/carrinho'], ['auth-login', '/login'], ['auth-cadastro', '/cadastro'], ['auth-recuperar', '/recuperar-senha'],
        ['conta-inicio', '/minha-conta'], ['conta-pedidos', '/minha-conta/pedidos'], ['conta-ingressos', '/minha-conta/ingressos'], ['conta-inscricoes', '/minha-conta/inscricoes'],
    ['conta-inscricao', `/minha-conta/inscricoes/${mine}`],
    ['conta-termo', `/minha-conta/inscricoes/${mine}/termo`], ['conta-documentos', `/minha-conta/inscricoes/${mine}/documentos`],
    ['conta-pedido', '/minha-conta/pedidos/2'], ['conta-aula', '/aulas/introducao-a-danca-gaucha'],
    ['conta-cursos', '/minha-conta/cursos'], ['conta-perfil', '/minha-conta/perfil'], ['conta-dispositivos', '/minha-conta/dispositivos'],
    ['loja-inscricao', '/inscricao?turma=201'], ['loja-checkout-local', '/checkout/local/3'],
    ['loja-checkout', '/checkout'], ['loja-sucesso', '/checkout/sucesso'], ['loja-cancelado', '/checkout/cancelado'], ['manutencao', '/manutencao?area=loja'],
  ];
  await run(site, routes);
  const admin = await seeded();
  const adminRoutes = [];
  const keys = ['', 'clientes', 'turmas', 'inscricoes', 'alunos', 'crachas', 'termos', 'solicitacoes-baixa', 'ocorrencias', 'formaturas', 'check-in', 'eventos', 'eventos/ingressos', 'eventos/mesas', 'financeiro/resumo', 'financeiro/lancamentos', 'financeiro', 'loja', 'loja/produtos', 'loja/estoque', 'loja/pedidos', 'automacoes', 'relatorios', 'acessos', 'configuracoes/usuarios', 'configuracoes/perfis', 'configuracoes/empresa', 'configuracoes/mensagens', 'configuracoes/termo', 'configuracoes/certificado', 'configuracoes/site'];
  for (const k of keys) adminRoutes.push([`admin-${k.replace(/\//g, '_') || 'inicio'}`, `/admin/${k}`]);
  adminRoutes.push(['admin-aluno', `/admin/alunos/${other}`]);
  adminRoutes.push(['admin-atendimento', '/admin/atendimento'], ['admin-documentos', '/admin/documentos?tipo=validar']);
  await run(admin, adminRoutes);
  const fresh = await browser.newContext(); await run(fresh, [['admin-login', '/admin'], ['auth-login-vazio', '/login']]);
  fs.writeFileSync(`${OUT}${tag}.json`, JSON.stringify(report, null, 1));
  await browser.close();
})();
