// Gera o catálogo das funções de domínio (comandos) a partir do código: npm run docs:comandos
// Lê cada `export const X = command('dominio/acao', (args) => ...)` de src/app/_shared/services/local, o comentário
// logo acima, a permissão exigida (requireStaff) e o nível de acesso de src/app/_shared/services/server/access.ts.
// Escreve docs/COMANDOS.md e a lista de nomes no parâmetro `nome` de POST /api/painel/comandos/{nome} (public/docs/openapi.yaml).
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const localDir = join(root, 'src/app/_shared/services/local');
const access = readFileSync(join(root, 'src/app/_shared/services/server/access.ts'), 'utf8');
const setOf = name => new Set([...(access.match(new RegExp(`const ${name} = new Set\\(\\[([\\s\\S]*?)\\]\\)`))?.[1] ?? '').matchAll(/'([^']+)'/g)].map(m => m[1]));
const publicSet = setOf('publicCommands'), accountSet = setOf('accountCommands'), blockedSet = setOf('blockedCommands');
const sectionsBlock = access.match(/const commandSections[^=]*=\s*\{([\s\S]*?)\n\};/)?.[1] ?? '';
const sections = Object.fromEntries([...sectionsBlock.matchAll(/'([^']+)':\s*\[([^\]]*)\]/g)].map(m => [m[1], [...m[2].matchAll(/'([^']+)'/g)].map(x => x[1])]));
const levelOf = name => blockedSet.has(name) ? 'bloqueado' : publicSet.has(name) ? 'público' : accountSet.has(name) ? 'conta' : 'equipe';
const levelNote = { bloqueado: 'bloqueado (404 em /api/painel/comandos; tem rota própria)', 'público': 'público', conta: 'conta (cliente logado)', equipe: 'equipe' };

const commands = [];
for (const file of readdirSync(localDir).filter(name => name.endsWith('.ts')).sort()) {
  const source = readFileSync(join(localDir, file), 'utf8').replace(/\r\n/g, '\n');
  const lines = source.split('\n');
  const commentAbove = line => { const found = []; for (let index = line - 2; index >= 0 && /^\s*\/\//.test(lines[index]); index--) found.unshift(lines[index].replace(/^\s*\/\/\s?/, '')); return found; };
  const lineAt = index => source.slice(0, index).split('\n').length;
  const bodyFrom = index => { const next = source.indexOf('\nexport ', index + 1); return source.slice(index, next === -1 ? undefined : next); };
  // Duas formas: command('x', (args) => ...) e command('x', nomeDaFuncaoImpl), com a função declarada no mesmo arquivo.
  const pattern = /(?:export )?const (\w+) = command(?:<[^>]*>)?\(\s*'([^']+)'\s*,\s*(?:(?:async\s*)?\(([^)]*)\)|(\w+)\s*\))/g;
  for (const match of source.matchAll(pattern)) {
    const [, fn, name, inlineArgs, implName] = match;
    const line = lineAt(match.index);
    let rawArgs = inlineArgs ?? '', comment = commentAbove(line), body = bodyFrom(match.index);
    if (implName) {
      const impl = new RegExp(`(?:async\\s+)?function ${implName}\\s*(?:<[^>]*>)?\\(([^)]*)\\)|const ${implName}\\s*=\\s*(?:async\\s*)?\\(([^)]*)\\)`).exec(source);
      if (impl) { rawArgs = impl[1] ?? impl[2] ?? ''; if (!comment.length) comment = commentAbove(lineAt(impl.index)); body = bodyFrom(impl.index); }
    }
    const grants = [...new Set([...body.matchAll(/requireStaff\(data, '([^']+)'\)/g)].map(m => m[1]))];
    const args = rawArgs.replace(/\s+/g, ' ').split(/,(?![^{<]*[}>])/).map(part => part.trim().replace(/:\s*[^=]+?(?=\s*=|$)/, '').trim()).filter(Boolean).join(', ');
    const screens = sections[name] ?? sections[name.split('/')[0]] ?? [];
    commands.push({ name, fn, args, file, line, comment: comment.join(' '), level: levelOf(name), grants, screens });
  }
}
commands.sort((a, b) => a.name.localeCompare(b.name));
const names = commands.map(item => item.name);
const twice = names.filter((name, index) => names.indexOf(name) !== index);
if (twice.length) throw new Error(`Comando duplicado: ${twice.join(', ')}`);

const cell = text => String(text ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim() || '—';
const domains = [...new Set(commands.map(item => item.name.split('/')[0]))];
const count = level => commands.filter(item => item.level === level).length;
const out = [
  '# Catálogo de funções (comandos)',
  '',
  '> Gerado por `npm run docs:comandos` (`scripts/doc-comandos.mjs`) a partir do código. Não edite à mão: altere o comentário acima do `command(...)` e rode o script de novo.',
  '',
  'Cada regra de negócio de `src/app/_shared/services/local/*.ts` é registrada com `command(\'dominio/acao\', impl)`. No modo `local` roda no navegador; no modo `server` o navegador chama `POST /api/painel/comandos/<dominio>/<acao>` com `{ "args": [...] }` e o servidor executa a mesma função numa transação do banco.',
  '',
  '**Nível de acesso** (fixo, conferido antes da regra em `server/access.ts`): `público` (sem login), `conta` (cliente logado; a regra confere se o registro é dele), `equipe` (sessão do painel; a regra confere a permissão) e `bloqueado` (só existe no modo local; no servidor tem rota própria). **Permissão** é a capacidade exigida por `requireStaff`; **Telas** são as páginas do painel que precisam estar liberadas para perfis com menus escolhidos.',
  '',
  `Total: **${commands.length}** comandos em ${domains.length} domínios · público ${count('público')} · conta ${count('conta')} · equipe ${count('equipe')} · bloqueado ${count('bloqueado')}.`,
  '',
  '## Índice',
  '',
  domains.map(domain => `[${domain}](#${domain})`).join(' · '),
  ''
];
for (const domain of domains) {
  out.push(`## ${domain}`, '', '| Comando | Parâmetros | Acesso | Permissão | Telas | O que faz | Código |', '|---|---|---|---|---|---|---|');
  for (const item of commands.filter(entry => entry.name.split('/')[0] === domain)) {
    out.push(`| \`${item.name}\` | \`(${cell(item.args)})\` | ${levelNote[item.level]} | ${item.grants.length ? item.grants.join(', ') : '—'} | ${item.level === 'equipe' && item.screens.length ? item.screens.join(', ') : '—'} | ${cell(item.comment)} | [${item.file}:${item.line}](../src/app/_shared/services/local/${item.file}#L${item.line}) \`${item.fn}\` |`);
  }
  out.push('');
}
writeFileSync(join(root, 'docs/COMANDOS.md'), out.join('\n'));

const specPath = join(root, 'public/docs/openapi.yaml');
const spec = readFileSync(specPath, 'utf8');
const marker = /(\n\s*- \{ name: nome, in: path, required: true, schema: \{ type: string)(?:, enum: \[[^\]]*\])?(, example: [^}]+\})/;
if (!marker.test(spec)) throw new Error('Parâmetro nome de /api/painel/comandos/{nome} não encontrado no openapi.yaml');
writeFileSync(specPath, spec.replace(marker, (_, start, end) => `${start}, enum: [${names.filter(name => levelOf(name) !== 'bloqueado').join(', ')}]${end}`));
console.log(`${commands.length} comandos → docs/COMANDOS.md e public/docs/openapi.yaml`);
