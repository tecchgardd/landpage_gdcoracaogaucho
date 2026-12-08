import { after } from 'next/server';
import { LocalError } from '../local/mode';
import type { Notice } from '../local/types';
import { prisma, qualified } from './db/prisma';
import { sendWhatsapp, whatsappConfig } from './whatsappClient';

export { requireWhatsapp, sendWhatsapp, whatsappConfig } from './whatsappClient';

const maxAttempts = 3;
const maxAge = 48 * 60 * 60_000;
type Delivery = NonNullable<Notice['whatsapp']>;

// Fila: reserva os avisos PENDENTES (sem esperar por linhas travadas), envia fora da transação e grava o resultado.
// Falha temporária volta a PENDENTE até 3 tentativas; aviso parado há mais de 48 h não é mais enviado.
export async function dispatchWhatsapp(config = whatsappConfig(), limit = 10, fetcher: typeof fetch = fetch) {
  if (!config) return 0;
  const table = qualified('avisos');
  const db = prisma();
  const claimed = await db.$queryRawUnsafe<Array<{ id: string; dados: Notice }>>(
    `update ${table} set dados = jsonb_set(dados, '{whatsapp,status}', '"ENVIANDO"'), atualizado_em = now()
     where id in (select id from ${table} where dados->'whatsapp'->>'status' = 'PENDENTE' order by seq limit ${Math.max(1, Math.min(50, limit))} for update skip locked)
     returning id, dados`);
  let sent = 0;
  for (const row of claimed) {
    const delivery = row.dados.whatsapp as Delivery;
    let next: Delivery;
    if (Date.now() - Date.parse(row.dados.at) > maxAge) next = { ...delivery, status: 'FALHOU', error: 'Expirou sem envio (WhatsApp desconectado).' };
    else {
      try {
        await sendWhatsapp(config, delivery.phone, row.dados.text, fetcher);
        next = { ...delivery, status: 'ENVIADA', attempts: delivery.attempts + 1, sentAt: new Date().toISOString() };
        delete next.error;
        sent += 1;
      } catch (caught) {
        const attempts = delivery.attempts + 1;
        const fatal = caught instanceof LocalError && caught.code === 'WHATSAPP_TELEFONE_INVALIDO';
        next = { ...delivery, attempts, status: fatal || attempts >= maxAttempts ? 'FALHOU' : 'PENDENTE', error: caught instanceof LocalError ? caught.message : 'Falha no envio.' };
      }
    }
    await db.$executeRawUnsafe(`update ${table} set dados = jsonb_set(dados, '{whatsapp}', $1::jsonb), atualizado_em = now() where id = $2`, JSON.stringify(next), row.id);
  }
  if (claimed.length) console.info(`[whatsapp] fila: ${sent} de ${claimed.length} enviada(s).`);
  return sent;
}

// Depois de uma gravação com aviso pendente: roda depois da resposta (after), sem atrasar quem fez o cadastro.
export function scheduleWhatsapp() {
  if (!whatsappConfig()) return;
  const run = () => dispatchWhatsapp().then(() => undefined, () => console.warn('[whatsapp] não foi possível processar a fila.'));
  try { after(run); } catch { void run(); }
}
