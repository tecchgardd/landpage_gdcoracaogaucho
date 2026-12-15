import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { destination, transfer } from '../scripts/migracao/arquivos.mjs';

test('migração R2 simula, copia sem sobrescrever, retoma e detecta divergência', async () => {
  assert.notEqual(destination('public/a'), destination('privado/a'));
  assert.equal(destination('public/../privado/a'), undefined);
  assert.equal(destination('desconhecido'), undefined);
  const object = value => ({ Body: Readable.from([Buffer.from(value)]), ContentLength: value.length, Metadata: { mime: 'pdf' } });
  const source = { send: async () => object('test') };
  let copy, writes = 0;
  const target = { send: async command => {
    if (command.constructor.name === 'PutObjectCommand') {
      assert.equal(command.input.IfNoneMatch, '*');
      assert.equal(command.input.Metadata.mime, 'pdf');
      writes++;
      copy = '';
      for await (const chunk of command.input.Body) copy += chunk;
      return {};
    }
    if (!copy) throw Object.assign(new Error(), { $metadata: { httpStatusCode: 404 } });
    return object(copy);
  } };
  const run = apply => transfer(source, target, {}, {}, apply);
  assert.equal(await run(false), 'pendentes');
  assert.equal(writes, 0);
  assert.equal(await run(true), 'copiados');
  assert.equal(await run(true), 'iguais');
  copy = 'fake';
  await assert.rejects(run(true), /Divergência/);
  assert.equal(writes, 1);
});
