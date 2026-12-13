// O bundle standalone não inclui public nem os chunks do navegador por padrão.
import { cpSync } from 'node:fs';
cpSync('scripts/migracao/check-db.mjs', '.next/standalone/scripts/migracao/check-db.mjs');
for (const folder of ['public', '.next/static']) {
  cpSync(folder, '.next/standalone/' + folder, { recursive: true });
}
