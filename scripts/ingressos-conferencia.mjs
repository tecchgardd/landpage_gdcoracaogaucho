// Conferência dos ingressos de um aluno e/ou de uma faixa de números, SÓ LEITURA (transação read only + rollback).
//   npm run db:conferir-ingressos -- --aluno "Alanna" --numeros 500-510 [--schema public]
// Para cada ingresso mostra evento, inscrição, turma, recibo, financeiro e uso, e diz se a antiga "Relação dos
// ingressos (CSV)" o levava (ela filtrava pelo baile ATUAL da turma) e se a nova exportação o leva (sempre leva:
// a turma usa o vínculo com a inscrição, o evento usa o evento gravado no ingresso). Não altera nada.
import pg from 'pg';

const args = process.argv.slice(2);
const arg = (name, fallback = '') => { const index = args.indexOf(`--${name}`); return index >= 0 ? String(args[index + 1] ?? '') : fallback; };
const student = arg('aluno'), range = arg('numeros');
if (!student && !range) { console.error('Informe --aluno "Nome" e/ou --numeros 500-510.'); process.exit(1); }
const schema = arg('schema', process.env.DATABASE_SCHEMA || 'public').replace(/[^a-z0-9_]/gi, '');
const url = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!url) { console.error('Configure DATABASE_URL (ou DIRECT_URL) no .env.local.'); process.exit(1); }
const t = name => `"${schema}"."${name}"`;
const parts = range ? range.split(/[-–]/).map(Number) : [0];
const from = parts[0] || 0, to = parts[1] || from;
const label = n => (n ? String(n).padStart(3, '0') : 'sem número');

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  await client.query('begin transaction read only');
  const { rows: enrollments } = await client.query(`
    select i.id, i.status, i.turma_id, tu.titulo turma, (tu.dados->'rules'->>'eventId')::int evento_turma, (i.dados->'conditions'->>'eventId')::int evento_condicoes,
      i.dados->'participant'->>'name' nome, (i.dados->>'quotaIssued')::boolean entregue,
      coalesce((select jsonb_agg(jsonb_build_object('id', r->>'id', 'at', r->>'at', 'codes', r->'codes')) from jsonb_array_elements(case when jsonb_typeof(i.dados->'ticketReceipts') = 'array' then i.dados->'ticketReceipts' else '[]'::jsonb end) r), '[]'::jsonb) recibos
    from ${t('inscricoes')} i left join ${t('turmas')} tu on tu.id = i.turma_id
    where ($1 <> '' and translate(lower(i.dados->'participant'->>'name'), 'áàãâéêíóôõúç', 'aaaaeeiooouc') like '%' || translate(lower($1), 'áàãâéêíóôõúç', 'aaaaeeiooouc') || '%')
       or i.id in (select inscricao_id from ${t('ingressos')} where $2::int > 0 and coalesce(numero, nullif(dados->>'number', '')::int) between $2 and $3)`, [student, from, to]);
  const ids = enrollments.map(item => item.id);
  const { rows: tickets } = await client.query(`
    select i.id codigo, i.evento_id, e.titulo evento, i.inscricao_id, coalesce(i.numero, nullif(i.dados->>'number', '')::int) numero, i.numero numero_coluna, nullif(i.dados->>'number', '')::int numero_json,
      i.financeiro, i.acesso, i.tipo, i.pedido_id, i.dados->>'origin' origem, i.dados->>'holder' titular, i.dados->'closed'->>'as' fechado
    from ${t('ingressos')} i left join ${t('eventos')} e on e.id = i.evento_id
    where i.inscricao_id = any($1::text[]) or ($2::int > 0 and coalesce(i.numero, nullif(i.dados->>'number', '')::int) between $2 and $3)
    order by i.evento_id, coalesce(i.numero, nullif(i.dados->>'number', '')::int)`, [ids, from, to]);
  const byId = new Map(enrollments.map(item => [item.id, item]));
  const receipt = new Map(enrollments.flatMap(item => item.recibos.flatMap(r => (r.codes ?? []).map(code => [code, `${item.id}:${r.id}`]))));
  console.log(`Inscrições encontradas: ${enrollments.length}`);
  for (const item of enrollments) console.log(`  ${item.nome} · inscrição ${item.id} (${item.status}) · turma ${item.turma} · baile atual da turma #${item.evento_turma ?? '—'} · baile das condições #${item.evento_condicoes ?? '—'} · entrega ${item.entregue ? 'marcada' : 'não marcada'} · ${item.recibos.length} recibo(s)`);
  console.log(`\nIngressos: ${tickets.length}`);
  const rows = tickets.map(ticket => {
    const owner = ticket.inscricao_id ? byId.get(ticket.inscricao_id) : undefined;
    const signed = receipt.get(ticket.codigo);
    return {
      numero: label(ticket.numero), codigo: ticket.codigo, evento: `#${ticket.evento_id} ${ticket.evento ?? '(não encontrado)'}`, aluno: owner?.nome ?? ticket.titular ?? '(sem aluno)', inscricao: ticket.inscricao_id ?? '',
      tipo: ticket.tipo ?? (ticket.pedido_id ? `venda #${ticket.pedido_id}` : ticket.origem === 'PAPEL' ? 'avulso papel' : 'avulso'), financeiro: ticket.financeiro, uso: ticket.acesso, fechado: ticket.fechado ?? '',
      recibo: !ticket.inscricao_id ? '—' : signed?.startsWith(`${ticket.inscricao_id}:`) ? 'assinado' : signed ? 'em outra inscrição' : 'sem recibo',
      numero_coluna_x_json: ticket.numero_coluna === ticket.numero_json ? 'igual' : `coluna ${ticket.numero_coluna ?? '∅'} · json ${ticket.numero_json ?? '∅'}`,
      relacao_antiga: owner ? (ticket.evento_id === owner.evento_turma ? 'sim' : 'NÃO (evento ≠ baile atual da turma)') : 'só no evento do ingresso',
      exportacao_nova: 'sim'
    };
  });
  console.table(rows);
  if (range) {
    const found = new Set(tickets.map(ticket => ticket.numero));
    const missing = []; for (let n = from; n <= to; n += 1) if (!found.has(n)) missing.push(label(n));
    console.log(missing.length ? `Números da faixa sem ingresso emitido em nenhum evento: ${missing.join(', ')}` : 'Todos os números da faixa têm ingresso emitido.');
    const repeated = Object.entries(tickets.reduce((acc, ticket) => ({ ...acc, [ticket.numero]: (acc[ticket.numero] ?? 0) + 1 }), {})).filter(([, count]) => count > 1);
    if (repeated.length) console.log(`Números presentes em mais de um evento: ${repeated.map(([n, c]) => `${label(Number(n))} (${c}×)`).join(', ')}`);
  }
} finally {
  await client.query('rollback').catch(() => {});
  await client.end();
}
