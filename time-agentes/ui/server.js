#!/usr/bin/env node
'use strict';
/*
  Ponte local entre a Central de agentes (navegador) e o Claude Code.
  Uso (na raiz do projeto):  node ui/server.js
  Sem dependências: só o Node 18+.
*/
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');

const PORT = Number(process.env.PORT) || 3377;
const DIR = path.resolve(process.argv[2] || process.cwd());
const BIN = process.env.CLAUDE_BIN || 'claude';
const EXTRA = (process.env.CLAUDE_ARGS || '--permission-mode acceptEdits').split(/\s+/).filter(Boolean);
const TOKEN = crypto.randomBytes(16).toString('hex');
const AGENTS = ['gerente-projetos', 'product-manager', 'analista-dpo', 'tech-lead', 'web-designer', 'design-system', 'frontend', 'backend', 'dados'];

if (!fs.existsSync(path.join(DIR, '.claude', 'agents', 'gerente-projetos.md'))) {
  console.error('Não achei .claude/agents/gerente-projetos.md em ' + DIR);
  console.error('Rode este comando na raiz do projeto (onde está a pasta .claude) ou passe o caminho: node ui/server.js /caminho/do/projeto');
  process.exit(1);
}

/* ---------- estado e eventos para o navegador (SSE) ---------- */
const clients = new Set();
const history = [];
const st = {session: null, running: false, gate: false, proc: null, n: 0, map: new Map(), notes: []};
function emit(ev) {
  history.push(ev); if (history.length > 800) history.shift();
  const line = 'data: ' + JSON.stringify(ev) + '\n\n';
  clients.forEach(r => r.write(line));
}
const trunc = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const clean = t => String(t || '').split('\n').filter(l => !/\[\[(PORTAO|FIM)\]\]/.test(l)).join('\n').trim();

/* ---------- execução do Claude Code (modo -p, saída em stream-json) ---------- */
function runClaude(prompt, agent, resume, h) {
  const args = ['-p', '--agent', agent, '--output-format', 'stream-json', '--verbose', ...EXTRA];
  if (resume) args.push('--resume', resume);
  const p = spawn(BIN, args, {cwd: DIR, shell: process.platform === 'win32', env: process.env});
  let buf = '', err = '', failed = false;
  p.stdout.on('data', d => {
    buf += d; let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
      if (!l) continue;
      let e; try { e = JSON.parse(l); } catch { continue; }
      h.event(e);
    }
  });
  p.stderr.on('data', d => { err = (err + d).slice(-800); });
  p.on('error', er => { failed = true; h.fail(er.code === 'ENOENT' ? 'Claude Code não encontrado. Instale com: npm install -g @anthropic-ai/claude-code' : String(er)); });
  p.on('close', code => { if (!failed) h.close(code, err); });
  p.stdin.on('error', () => {});
  p.stdin.end(prompt);
  return p;
}
function toolSay(b) {
  const i = b.input || {}, f = p => path.basename(String(p || ''));
  switch (b.name) {
    case 'Write': return 'Criando ' + f(i.file_path);
    case 'Edit': case 'MultiEdit': return 'Editando ' + f(i.file_path);
    case 'Read': return 'Lendo ' + f(i.file_path);
    case 'Bash': return 'Rodando: ' + trunc(i.command, 40);
    case 'Grep': case 'Glob': return 'Procurando no código';
    case 'WebSearch': case 'WebFetch': return 'Pesquisando na web';
    default: return null;
  }
}

/* ---------- turno do gerente ---------- */
function managerTurn(prompt) {
  st.running = true; st.gate = false;
  let spoke = false, result = null;
  emit({type: 'phase', text: 'Trabalhando', running: true});
  emit({type: 'status', agent: 'gerente-projetos', status: 'working', say: 'Conduzindo o projeto', task: 'Orquestrando'});
  st.proc = runClaude(prompt, 'gerente-projetos', st.session, {
    event(e) {
      if (e.session_id) st.session = e.session_id;
      if (e.type === 'assistant') {
        const parent = e.parent_tool_use_id;
        for (const b of (e.message && e.message.content) || []) {
          if (b.type === 'text' && !parent) { const t = clean(b.text); if (t) { spoke = true; emit({type: 'chat', from: 'gerente-projetos', text: t}); } }
          if (b.type !== 'tool_use') continue;
          if (!parent && (b.name === 'Task' || b.name === 'Agent')) {
            const a = b.input && b.input.subagent_type;
            if (!AGENTS.includes(a)) continue;
            const tid = 'L' + (++st.n), title = trunc((b.input.description || b.input.prompt), 70);
            st.map.set(b.id, {agent: a, tid, title});
            emit({type: 'task', id: tid, title, agent: a, col: 'doing'});
            emit({type: 'status', agent: a, status: 'working', say: trunc(title, 48), task: title});
            emit({type: 'fly', from: 'gerente-projetos', to: a});
            emit({type: 'log', agent: a, text: 'Iniciou: ' + title});
          } else if (parent && st.map.has(parent)) {
            const s = toolSay(b); if (s) emit({type: 'status', agent: st.map.get(parent).agent, status: 'working', say: s});
          }
        }
      }
      if (e.type === 'user') {
        for (const b of (e.message && e.message.content) || []) {
          if (b.type !== 'tool_result' || !st.map.has(b.tool_use_id)) continue;
          const m = st.map.get(b.tool_use_id); st.map.delete(b.tool_use_id);
          const txt = Array.isArray(b.content) ? b.content.map(x => x.text || '').join('\n') : String(b.content || '');
          const rejected = m.agent === 'tech-lead' && /REPROVADO/i.test(txt);
          emit({type: 'task', id: m.tid, title: m.title, agent: m.agent, col: 'done'});
          emit({type: 'status', agent: m.agent, status: rejected ? 'review' : 'done', say: rejected ? 'Encontrei problemas na revisão' : 'Concluí', task: 'Entregue: ' + m.title});
          emit({type: 'fly', from: m.agent, to: 'gerente-projetos'});
          emit({type: 'chat', from: m.agent, text: trunc(clean(txt), 700) || 'Concluído.'});
          emit({type: 'log', agent: m.agent, text: 'Concluiu: ' + m.title});
        }
      }
      if (e.type === 'result') result = e;
    },
    fail(msg) { st.running = false; st.proc = null; emit({type: 'error', text: msg}); },
    close(code, err) {
      st.proc = null; st.running = false;
      if (!result || result.is_error) {
        emit({type: 'error', text: (result && result.result) || trunc(err, 300) || ('O Claude Code encerrou com código ' + code)});
        emit({type: 'status', agent: 'gerente-projetos', status: 'blocked', say: 'Algo deu errado', task: 'Erro'}); return;
      }
      const txt = String(result.result || '');
      const g = txt.match(/\[\[PORTAO\]\]\s*([^|\n]+)\|\s*([^\n]+)/);
      if (!spoke && clean(txt)) emit({type: 'chat', from: 'gerente-projetos', text: clean(txt)});
      if (g) { st.gate = true; emit({type: 'gate', title: g[1].trim(), ask: g[2].trim()}); }
      else if (/\[\[FIM\]\]/.test(txt)) emit({type: 'done'});
      else { emit({type: 'phase', text: 'Aguardando você', running: false}); emit({type: 'status', agent: 'gerente-projetos', status: 'wait', say: 'Preciso de uma resposta sua', task: 'Aguardando'}); }
    },
  });
}

function directAgent(agent, text) {
  const id = 'L' + (++st.n), title = 'Pedido: ' + trunc(text, 54);
  emit({type: 'task', id, title, agent, col: 'doing', x: true});
  emit({type: 'status', agent, status: 'working', say: trunc(text, 40), task: title});
  emit({type: 'fly', from: 'gerente-projetos', to: agent}); emit({type: 'log', agent, text: title});
  let out = '';
  runClaude(text, agent, null, {
    event(e) {
      if (e.type === 'assistant') for (const b of (e.message && e.message.content) || []) if (b.type === 'tool_use') { const s = toolSay(b); if (s) emit({type: 'status', agent, status: 'working', say: s}); }
      if (e.type === 'result') out = String(e.result || '');
    },
    fail(msg) { emit({type: 'error', text: msg}); emit({type: 'status', agent, status: 'blocked', say: 'Falhou'}); },
    close() {
      emit({type: 'task', id, title, agent, col: 'done', x: true});
      emit({type: 'status', agent, status: 'done', say: 'Pedido concluído', task: 'Entregue'});
      emit({type: 'chat', from: agent, text: trunc(out, 900) || 'Concluído.'});
    },
  });
}

/* ---------- HTTP ---------- */
function ok(req) {
  const host = req.headers.host || '';
  if (host !== 'localhost:' + PORT && host !== '127.0.0.1:' + PORT) return false;       // contra DNS rebinding
  if (req.headers.origin && req.headers.origin !== 'http://' + host) return false;        // contra outros sites
  const u = new URL(req.url, 'http://x');
  return (req.headers['x-token'] || u.searchParams.get('t')) === TOKEN;
}
function body(req) {
  return new Promise(res => {
    let b = ''; req.on('data', d => { b += d; if (b.length > 1e5) req.destroy(); });
    req.on('end', () => { try { res(JSON.parse(b || '{}')); } catch { res({}); } });
  });
}
const send = (res, code, obj) => { res.writeHead(code, {'content-type': 'application/json'}); res.end(JSON.stringify(obj)); };

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  const host = req.headers.host || '';
  if (host !== 'localhost:' + PORT && host !== '127.0.0.1:' + PORT) { res.writeHead(403); return res.end(); }
  if (req.method === 'GET' && u.pathname === '/') {
    const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').replace("'__TOKEN__'", JSON.stringify(TOKEN));
    res.writeHead(200, {'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store'}); return res.end(html);
  }
  if (!ok(req)) return send(res, 403, {error: 'não autorizado'});
  if (req.method === 'GET' && u.pathname === '/api/ping') return send(res, 200, {ok: true, dir: DIR, running: st.running});
  if (req.method === 'GET' && u.pathname === '/events') {
    res.writeHead(200, {'content-type': 'text/event-stream', 'cache-control': 'no-cache', connection: 'keep-alive'});
    history.forEach(ev => res.write('data: ' + JSON.stringify(ev) + '\n\n'));
    clients.add(res); req.on('close', () => clients.delete(res)); return;
  }
  if (req.method !== 'POST') return send(res, 404, {error: 'não encontrado'});
  const b = await body(req);
  if (u.pathname === '/api/start') {
    const text = String(b.text || '').trim();
    if (!text) return send(res, 400, {error: 'texto vazio'});
    if (st.running) return send(res, 409, {error: 'já existe um projeto em andamento'});
    st.session = null; st.map.clear(); st.notes = []; st.n = 0;
    emit({type: 'project', text: trunc(text, 70)});
    managerTurn('Conduza a entrega do seguinte projeto, seguindo o fluxo e os portões de aprovação (modo não interativo: ao chegar a um portão, escreva a linha [[PORTAO]] e pare):\n\n' + text);
    return send(res, 200, {ok: true});
  }
  if (u.pathname === '/api/gate') {
    if (!st.gate || st.running) return send(res, 409, {error: 'não há portão aguardando'});
    const notes = st.notes.length ? '\nObservações do cliente enquanto você trabalhava: ' + st.notes.join(' | ') : ''; st.notes = [];
    const p = b.approve ? 'Aprovado. Siga para a próxima etapa.' + notes
      : 'Ajustes pedidos neste portão: ' + String(b.note || '') + '\nRepasse ao responsável, refaça o que for preciso e volte a este portão com [[PORTAO]].' + notes;
    managerTurn(p); return send(res, 200, {ok: true});
  }
  if (u.pathname === '/api/agent') {
    const a = String(b.agent || ''), text = String(b.text || '').trim();
    if (!AGENTS.includes(a) || !text) return send(res, 400, {error: 'agente ou texto inválido'});
    directAgent(a, text); return send(res, 200, {ok: true});
  }
  if (u.pathname === '/api/say') { st.notes.push(trunc(String(b.text || ''), 400)); return send(res, 200, {ok: true}); }
  if (u.pathname === '/api/reset') {
    if (st.proc) try { st.proc.kill(); } catch {}
    st.session = null; st.running = false; st.gate = false; st.map.clear(); st.notes = []; st.n = 0; history.length = 0;
    emit({type: 'reset'}); return send(res, 200, {ok: true});
  }
  send(res, 404, {error: 'não encontrado'});
});

server.listen(PORT, '127.0.0.1', () => {
  const url = 'http://localhost:' + PORT;
  console.log('Central de agentes em ' + url + '\nProjeto: ' + DIR + '\nCtrl+C para encerrar.');
  if (process.env.NO_OPEN) return;
  const cmd = process.platform === 'darwin' ? ['open', [url]] : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : ['xdg-open', [url]];
  try { spawn(cmd[0], cmd[1], {stdio: 'ignore', detached: true}).on('error', () => {}).unref(); } catch {}
});
process.on('SIGINT', () => { if (st.proc) try { st.proc.kill(); } catch {} process.exit(0); });
