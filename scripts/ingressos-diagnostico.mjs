// Diagnóstico da numeração dos ingressos, SÓ LEITURA (transação read only): npm run db:ingressos [-- teste]
// Mostra, por evento, os ingressos sem número (emitidos antes da numeração), números repetidos, códigos repetidos
// dentro do registro e eventos acima da capacidade. Não altera nem renumera nada: a correção de dados antigos
// depende de decisão da equipe.
import pg from 'pg';

const schema = (process.argv[2] || process.env.DATABASE_SCHEMA || 'public').replace(/[^a-z0-9_]/gi, '');
const url = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!url) { console.error('Configure DATABASE_URL (ou DIRECT_URL) no .env.local.'); process.exit(1); }
const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  await client.query('begin transaction read only');
  const table = (name) => `"${schema}"."${name}"`;
  const { rows: [{ exists }] } = await client.query(`select exists (select 1 from information_schema.columns where table_schema = $1 and table_name = 'ingressos' and column_name = 'numero') as exists`, [schema]);
  console.log(`Banco: ${new URL(url).host} · schema ${schema} · coluna numero: ${exists ? 'aplicada' : 'PENDENTE (rode npm run db:migrate)'}`);
  const number = exists ? `coalesce(i.numero, nullif(i.dados->>'number', '')::int)` : `nullif(i.dados->>'number', '')::int`;
  const { rows } = await client.query(`
    select e.id, e.titulo, (e.dados->>'capacity')::int as capacidade, nullif(e.dados->>'ticketSeq', '')::int as sequencia,
      count(i.id)::int as total,
      count(i.id) filter (where ${number} is null)::int as sem_numero,
      count(i.id) filter (where i.financeiro <> 'CANCELADO' or i.acesso = 'UTILIZADO')::int as ocupados,
      max(${number}) as maior
    from ${table('eventos')} e left join ${table('ingressos')} i on i.evento_id = e.id
    group by e.id order by e.id`);
  for (const row of rows) {
    console.log(`#${row.id} ${row.titulo}: ${row.total} ingresso(s), ${row.sem_numero} sem número, maior Nº ${row.maior ?? '—'}, sequência ${row.sequencia ?? '—'}, ocupados ${row.ocupados}/${row.capacidade ?? '?'}${row.capacidade && row.ocupados > row.capacidade ? '  ⚠ acima da capacidade' : ''}`);
  }
  const { rows: repeated } = await client.query(`select i.evento_id, ${number} as numero, count(*)::int as n, string_agg(i.id, ', ') as codigos from ${table('ingressos')} i where ${number} is not null group by 1, 2 having count(*) > 1`);
  console.log(repeated.length ? `⚠ Números repetidos: ${repeated.map(item => `evento ${item.evento_id} Nº ${item.numero} (${item.codigos})`).join('; ')}` : 'Nenhum número repetido.');
  const { rows: codes } = await client.query(`select dados->>'code' as code, count(*)::int as n from ${table('ingressos')} group by 1 having count(*) > 1`);
  console.log(codes.length ? `⚠ Códigos repetidos: ${codes.map(item => item.code).join(', ')}` : 'Nenhum código de validação repetido.');
  await client.query('rollback');
} finally { await client.end(); }
