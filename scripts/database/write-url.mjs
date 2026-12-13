import { readFileSync, writeFileSync, renameSync, lstatSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { devUrl } from './target.mjs';

const file = '.env.local';
const input = readFileSync(0, 'utf8');
if (!input || /[\r\n\0]/.test(input)) throw new Error('Senha vazia ou inválida.');
const encoded = encodeURIComponent(input).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16));
const url = devUrl({DATABASE_URL: 'postgresql://gdcoracaogaucho_dev:' + encoded + '@127.0.0.1:15432/neondb_dev?sslmode=disable'});
if (!lstatSync(file).isFile()) throw new Error('Confira .env.local.');
const previous = readFileSync(file, 'utf8');
if (previous.match(/^DATABASE_URL=/gm)?.length !== 1 || /^DIRECT_URL=.+$/m.test(previous)) throw new Error('Confira DATABASE_URL e DIRECT_URL.');
const tmp = file + '.' + randomUUID();
writeFileSync(tmp, previous.replace(/^DATABASE_URL=.*$/m, 'DATABASE_URL="' + url + '"'), { mode: 0o600, flag: 'wx' });
renameSync(tmp, file);
console.log('Senha codificada no .env.local. Reinicie o Next.js após conectar.');
