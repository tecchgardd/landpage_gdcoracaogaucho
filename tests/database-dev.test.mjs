import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { parseEnv } from 'node:util';
import { devUrl, validate } from '../scripts/database/target.mjs';

const url = 'postgresql://gdcoracaogaucho_dev@127.0.0.1:15432/neondb_dev?sslmode=disable';

test('apenas o banco e usuário de desenvolvimento pelo endereço do túnel', () => {
  assert.equal(devUrl({ DATABASE_URL: url }), url);
  for (const other of [url.replace('neondb_dev', 'neondb'), url.replace('_dev@', '@'),
    url.replace('127.0.0.1', 'example.invalid'), url.replace('15432', '5432'),
    url + '&host=example.invalid', url.replace('neondb_dev', 'neondb_dev_shadow')]) {
    assert.throws(() => devUrl({ DATABASE_URL: other }), /Destino inválido/);
  }
  assert.throws(() => devUrl({ DATABASE_URL: url, DIRECT_URL: url }), /Destino inválido/);
});

test('uma resposta SQL precisa confirmar identidade, versão e isolamento', () => {
  const row = { banco: 'neondb_dev', usuario: 'gdcoracaogaucho_dev', numero: 180007, isolado: true };
  validate(row);
  for (const diff of [{ banco: 'neondb' }, { usuario: 'postgres' }, { numero: 180006 },
    { numero: undefined }, { isolado: false }, { isolado: null }]) {
    assert.throws(() => validate({ ...row, ...diff }), /incompatíveis/);
  }
});

test('senha com caracteres reservados fica codificada e a gravação preserva as demais linhas', t => {
  const dir = mkdtempSync(join(tmpdir(), 'gd-env-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, '.env.local');
  const other = 'DIRECT_URL=\nR2_BUCKET_MEDIA=exemplo\n';
  writeFileSync(file, 'DATABASE_URL=\n' + other);
  const input = "ç@:#/%$!?'()*+ =";
  const result = spawnSync(process.execPath, [resolve('scripts/database/write-url.mjs')], {
    cwd: dir, input, encoding: 'utf8'
  });
  assert.equal(result.status, 0);
  assert.equal((result.stdout + result.stderr).includes(input), false);
  const content = readFileSync(file, 'utf8');
  assert.ok(content.endsWith(other));
  assert.equal(decodeURIComponent(new URL(devUrl(parseEnv(content))).password), input);
  assert.equal(statSync(file).mode & 0o777, 0o600);
});
