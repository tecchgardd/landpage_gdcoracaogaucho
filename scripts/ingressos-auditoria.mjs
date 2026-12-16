// Auditoria dos ingressos de uma turma, SÓ LEITURA (transação read only + rollback). Não altera, renumera nem apaga nada.
//   npm run db:auditoria-ingressos -- --turma "Palhoça" [--schema public] [--saida pasta]
// Reproduz a conta dos cards da tela Ingressos (Alunos, Aguardando entrega, Entregues, Pagos, Sem baixa), separa
// vínculo, recebimento assinado, financeiro e uso por ingresso, roda as verificações AUD-001…AUD-020 que os dados
// permitem e grava CSVs (ingressos, alunos, divergências, histórico) numa pasta fora do projeto. As assinaturas
// (imagem do recibo) nunca são lidas: só os códigos de cada recibo. CPF sai mascarado.
import pg from 'pg';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
const arg = (name, fallback = '') => { const index = args.indexOf(`--${name}`); return index >= 0 ? String(args[index + 1] ?? '') : fallback; };
const term = arg('turma');
if (!term) { console.error('Informe a turma: npm run db:auditoria-ingressos -- --turma "Palhoça"'); process.exit(1); }
const schema = arg('schema', process.env.DATABASE_SCHEMA || 'public').replace(/[^a-z0-9_]/gi, '');
const out = path.resolve(arg('saida', path.join(os.tmpdir(), `auditoria-ingressos-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}`)));
const url = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!url) { console.error('Configure DATABASE_URL (ou DIRECT_URL) no .env.local.'); process.exit(1); }

const t = name => `"${schema}"."${name}"`;
const plain = value => String(value ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const maskCpf = cpf => { const d = String(cpf ?? '').replace(/\D/g, ''); return d.length === 11 ? `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**` : ''; };
const label = n => (n ? String(n).padStart(3, '0') : '');
const ranges = list => { const s = [...new Set(list.filter(Boolean))].sort((a, b) => a - b), parts = []; for (let i = 0; i < s.length;) { let j = i; while (s[j + 1] === s[j] + 1) j++; parts.push(j > i ? `${label(s[i])}–${label(s[j])}` : label(s[i])); i = j + 1; } return parts.join(', '); };
const csv = rows => { if (!rows.length) return ''; const keys = Object.keys(rows[0]); const cell = v => { const s = v === undefined || v === null ? '' : String(v); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }; return '﻿' + [keys.join(';'), ...rows.map(r => keys.map(k => cell(r[k])).join(';'))].join('\n'); };
const NR = 'não registrado';

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  await client.query('begin transaction read only');
  const { rows: groups } = await client.query(`select id, titulo, cidade, dados->'rules' as rules, dados->'details' as details, dados->'lessons' as lessons from ${t('turmas')} order by id`);
  const picked = groups.filter(g => plain(`${g.titulo} ${g.cidade}`).includes(plain(term)));
  if (picked.length !== 1) { console.error(picked.length ? `Mais de uma turma para "${term}": ${picked.map(g => `#${g.id} ${g.titulo}`).join(', ')}` : `Nenhuma turma para "${term}". Turmas: ${groups.map(g => `#${g.id} ${g.titulo}`).join(', ')}`); process.exit(1); }
  const group = picked[0];
  const eventId = Number(group.rules?.eventId) || null;
  const { rows: [event] } = eventId ? await client.query(`select id, titulo, data, dados->>'capacity' as capacidade, dados->>'ticketSeq' as sequencia, dados->>'price' as preco from ${t('eventos')} where id = $1`, [eventId]) : { rows: [] };

  // Inscrições da turma, sem a imagem da assinatura dos recibos.
  const { rows: enrollments } = await client.query(`
    select i.id, i.status, i.aluno_id, i.pedido_id, i.conta_id, i.criado_em,
      i.dados->'participant'->>'name' as nome, i.dados->'participant'->>'cpf' as cpf, i.dados->'participant'->>'phone' as telefone,
      i.dados->>'joinedAt' as entrou, (i.dados->>'quotaIssued')::boolean as entregue, i.dados->'quotaCanceled' as entrega_desfeita,
      i.dados->'quotaLesson' as aula_entrega, i.dados->'quotaPlan' - 'reminders' as plano, i.dados->'conditions' as condicoes,
      (i.dados->>'commitment')::int as compromisso, i.dados->>'lateSignup' as fora_prazo,
      coalesce((select jsonb_agg(r - 'signature') from jsonb_array_elements(case when jsonb_typeof(i.dados->'ticketReceipts') = 'array' then i.dados->'ticketReceipts' else '[]'::jsonb end) r), '[]'::jsonb) as recibos,
      coalesce((select jsonb_agg(e) from jsonb_array_elements(case when jsonb_typeof(i.dados->'exceptions') = 'array' then i.dados->'exceptions' else '[]'::jsonb end) e), '[]'::jsonb) as excecoes
    from ${t('inscricoes')} i where i.turma_id = $1 order by i.dados->'participant'->>'name'`, [group.id]);
  const ids = enrollments.map(e => e.id);

  // Ingressos do baile da turma e os ingressos ligados às inscrições da turma (mesmo que de outro evento).
  const { rows: tickets } = await client.query(`
    select i.id, i.evento_id, i.inscricao_id, i.pedido_id, i.financeiro, i.acesso, i.tipo, i.numero, i.criado_em, i.atualizado_em,
      i.dados->>'code' as code, nullif(i.dados->>'number', '')::int as numero_json, i.dados->>'issuedAt' as emitido, i.dados->>'origin' as origem,
      i.dados->>'holder' as titular, (i.dados->>'price')::numeric as valor, i.dados->>'paidAt' as pago_em, i.dados->>'usedAt' as usado_em,
      i.dados->'closed' as fechado, i.dados->>'accountId' as conta
    from ${t('ingressos')} i where i.evento_id = $1 or i.inscricao_id = any($2::text[]) order by coalesce(i.numero, nullif(i.dados->>'number', '')::int), i.criado_em`, [eventId ?? -1, ids]);
  const { rows: requests } = await client.query(`select id, inscricao_id, status, dados->'codes' as codes, dados->>'paidAt' as pago_em, dados->>'operator' as operador from ${t('solicitacoes_baixa')} where inscricao_id = any($1::text[])`, [ids]);
  const codes = tickets.map(x => x.code);
  const { rows: history } = await client.query(`
    select id, acao, alvo, ator, em, dados->>'by' as por, dados->>'before' as antes, dados->>'after' as depois, dados->>'reason' as motivo
    from ${t('auditoria')} where alvo = any($1::text[]) or split_part(alvo, '/', 1) = any($1::text[]) or alvo = any($2::text[]) or alvo = $3 or alvo = $4 order by em`,
    [ids, codes, String(group.id), String(eventId ?? '')]);
  const { rows: [{ primeiro_registro }] } = await client.query(`select min(em) as primeiro_registro from ${t('auditoria')}`);
  await client.query('rollback');

  // ------------------------------------------------------------ índices
  const byEnrollment = new Map(enrollments.map(e => [e.id, e]));
  const receiptOf = new Map(); // code -> [{ enrollmentId, receipt }]
  for (const e of enrollments) for (const r of e.recibos ?? []) for (const code of r.codes ?? []) receiptOf.set(code, [...(receiptOf.get(code) ?? []), { enrollmentId: e.id, receipt: r }]);
  const paidByRequest = new Map(requests.filter(r => r.status === 'PAGA').flatMap(r => (r.codes ?? []).map(code => [code, r])));
  const inReview = new Map(requests.filter(r => ['NOVA', 'EM_ANALISE', 'LINK_ENVIADO'].includes(r.status)).flatMap(r => (r.codes ?? []).map(code => [code, r])));
  const manualPaid = new Map(history.filter(h => h.acao === 'Baixa manual').map(h => [h.alvo, h]));
  const historyOf = id => history.filter(h => h.alvo === id || h.alvo.startsWith(`${id}/`));
  const ticketsOf = id => tickets.filter(x => x.inscricao_id === id);
  const numberOf = x => x.numero ?? x.numero_json ?? null;

  // ------------------------------------------------------------ dimensões por ingresso
  const issues = [];
  const flag = (code, severity, ticket, enrollment, text) => issues.push({ aud: code, gravidade: severity, numero: ticket ? label(numberOf(ticket)) : '', codigo: ticket?.code ?? '', aluno: enrollment?.nome ?? '', inscricao: enrollment?.id ?? '', detalhe: text });
  const rows = tickets.map(x => {
    const e = x.inscricao_id ? byEnrollment.get(x.inscricao_id) : undefined;
    const signed = (receiptOf.get(x.code) ?? []);
    const signedHere = signed.find(s => s.enrollmentId === x.inscricao_id);
    const closed = x.fechado && typeof x.fechado === 'object' ? x.fechado : null;
    const link = x.financeiro === 'CANCELADO' ? (closed?.as === 'DEVOLVIDO' ? 'Devolvido' : 'Cancelado') : x.inscricao_id ? 'Vinculado ao aluno' : x.pedido_id ? 'Venda (pedido)' : x.titular ? 'Venda avulsa em papel' : 'Sem vínculo';
    const delivery = !x.inscricao_id ? '—' : closed?.as === 'DEVOLVIDO' ? 'Devolvido' : x.financeiro === 'CANCELADO' ? 'Cancelado' : signedHere ? 'Entrega confirmada (recibo assinado)' : 'Recebimento não comprovado';
    const finance = { ABERTO: 'Em aberto', RESERVADO: 'Baixa em análise', PAGO: x.valor === 0 || x.tipo === 'CORTESIA' ? 'Isento/cortesia' : 'Pago', CANCELADO: closed?.previous === 'PAGO' ? 'Estornado' : 'Cancelado' }[x.financeiro] ?? x.financeiro;
    const validity = x.acesso === 'UTILIZADO' ? 'Utilizado' : x.acesso === 'INVALIDO' || x.financeiro === 'CANCELADO' ? 'Cancelado' : 'Válido';
    const linkEvidence = x.inscricao_id ? historyOf(x.inscricao_id).filter(h => /Ingressos (entregues ao aluno|adicionais entregues|em papel registrados)|Cota atribuída|Recebimento de ingressos assinado/.test(h.acao)) : [];
    const firstLink = linkEvidence[0];
    const origin = x.origem === 'PAPEL' ? (x.inscricao_id ? 'Bloco em papel registrado no aluno' : 'Venda avulsa em papel')
      : x.pedido_id ? 'Venda pelo site/pedido'
      : x.tipo === 'CORTESIA' ? 'Benefício por vendas (cortesia)'
      : x.tipo === 'EXTRA' ? 'Ingressos adicionais'
      : !firstLink ? 'Desconhecida'
      : firstLink.ator === 'sistema' ? 'Entrega automática do sistema'
      : firstLink.acao === 'Recebimento de ingressos assinado' || signedHere ? 'Entrega individual com assinatura'
      : history.some(h => h.alvo === String(group.id) && /Ingressos da turma entregues|Cotas da turma geradas/.test(h.acao) && Math.abs(new Date(h.em) - new Date(firstLink.em)) < 120_000) ? 'Vinculação em lote (gerar ingressos da turma)'
      : 'Entrega pela equipe sem assinatura';
    const originProof = x.origem === 'PAPEL' || x.pedido_id || x.tipo ? 'comprovada (campo do ingresso)' : firstLink ? (Math.abs(new Date(firstLink.em) - new Date(x.criado_em)) < 120_000 ? 'comprovada (auditoria no mesmo minuto da criação)' : 'provável (auditoria da inscrição)') : 'desconhecida';
    const paidEvidence = x.financeiro !== 'PAGO' ? '' : paidByRequest.get(x.code) ? `solicitação ${paidByRequest.get(x.code).id}` : manualPaid.get(x.code) ? `baixa manual em ${new Date(manualPaid.get(x.code).em).toISOString()}` : x.pedido_id ? `pedido ${x.pedido_id}` : x.tipo === 'CORTESIA' ? 'benefício' : x.titular ? 'venda em papel registrada como paga' : '';
    const last = [...history.filter(h => h.alvo === x.code), ...(x.inscricao_id ? historyOf(x.inscricao_id).filter(h => /ingress|cota|baixa|recebimento/i.test(h.acao)) : [])].sort((a, b) => new Date(b.em) - new Date(a.em))[0];
    return {
      x, e, signed, signedHere, closed,
      csv: {
        id_interno: x.id, numero: label(numberOf(x)) || NR, codigo_qr: x.code, codigo_barras: x.code, evento: event?.titulo ?? x.evento_id, evento_id: x.evento_id,
        turma: e ? group.titulo : '', aluno: e?.nome ?? x.titular ?? '', cpf: maskCpf(e?.cpf), inscricao: x.inscricao_id ?? '', situacao_inscricao: e?.status ?? '', pedido: x.pedido_id ?? '', tipo: x.tipo ?? (x.pedido_id ? 'VENDA' : x.titular ? 'AVULSO_PAPEL' : ''),
        criado_no_banco: new Date(x.criado_em).toISOString(), emitido: x.emitido ?? NR,
        vinculado_em: firstLink ? new Date(firstLink.em).toISOString() : NR, vinculado_por: firstLink ? (firstLink.por || firstLink.ator) : NR,
        vinculo: link, entrega: delivery,
        recebido_em: signedHere?.receipt.at ?? NR, recebido_por_equipe: signedHere?.receipt.by ?? NR, assinante: signedHere?.receipt.signer ?? NR, evidencia_recebimento: signedHere ? `recibo ${signedHere.receipt.id}` : NR,
        financeiro: finance, baixa_em: x.pago_em ?? (paidByRequest.get(x.code)?.pago_em) ?? (manualPaid.get(x.code) ? new Date(manualPaid.get(x.code).em).toISOString() : NR), baixa_por: paidByRequest.get(x.code)?.operador ?? manualPaid.get(x.code)?.por ?? NR, evidencia_baixa: paidEvidence || (x.financeiro === 'PAGO' ? NR : ''),
        valor: x.valor ?? '', validade: validity, usado_em: x.usado_em ?? '', fechado: closed ? `${closed.as} em ${closed.at}${closed.reason ? ` · ${closed.reason}` : ''}` : '',
        origem: origin, origem_classificacao: originProof, ultima_movimentacao: last ? `${new Date(last.em).toISOString()} · ${last.acao}` : NR
      }
    };
  });

  // ------------------------------------------------------------ verificações AUD
  const numbered = new Map();
  for (const r of rows) { const n = numberOf(r.x); if (n && r.x.evento_id === eventId) numbered.set(n, [...(numbered.get(n) ?? []), r]); }
  for (const [n, list] of numbered) if (list.length > 1) for (const r of list) flag('AUD-001', 'Crítica', r.x, r.e, `Nº ${label(n)} repetido no evento (${list.map(i => i.x.code).join(', ')})`);
  const codeCount = new Map(); for (const r of rows) codeCount.set(r.x.code, (codeCount.get(r.x.code) ?? 0) + 1);
  for (const r of rows) {
    const { x, e, signed, signedHere, closed } = r;
    const n = numberOf(x);
    if (codeCount.get(x.code) > 1) flag('AUD-002', 'Crítica', x, e, 'Código repetido em mais de um registro');
    if (signed.some(s => s.enrollmentId !== x.inscricao_id)) flag(x.inscricao_id ? 'AUD-020' : 'AUD-002', 'Crítica', x, e, `Recibo assinado em outra inscrição: ${signed.filter(s => s.enrollmentId !== x.inscricao_id).map(s => byEnrollment.get(s.enrollmentId)?.nome).join(', ')}`);
    const active = x.financeiro !== 'CANCELADO';
    if (x.inscricao_id && active && x.tipo !== 'CORTESIA' && !signedHere) flag(e?.entregue ? 'AUD-003' : 'AUD-004', e?.entregue ? 'Alta' : 'Média', x, e, e?.entregue ? 'Contado como entregue (card "Entregues") sem recibo assinado' : 'Vinculado sem confirmação de recebimento');
    if (x.inscricao_id && !e) flag('AUD-006', 'Alta', x, undefined, `Inscrição ${x.inscricao_id} não pertence à turma`);
    if (e && eventId && x.evento_id !== eventId) flag('AUD-007', 'Alta', x, e, `Ingresso do evento ${x.evento_id}, baile da turma é ${eventId}`);
    if (e && e.status !== 'ATIVA' && active) flag('AUD-008', 'Alta', x, e, `Inscrição ${e.status} com ingresso ativo`);
    if (x.financeiro === 'PAGO' && r.csv.evidencia_baixa === NR) flag('AUD-010', 'Crítica', x, e, 'Pago sem solicitação paga, baixa manual, pedido ou benefício');
    if (closed?.as === 'DEVOLVIDO' && x.financeiro !== 'CANCELADO') flag('AUD-011', 'Alta', x, e, 'Devolvido, mas ainda ativo');
    if (x.financeiro === 'CANCELADO' && x.acesso === 'DISPONIVEL') flag('AUD-012', 'Crítica', x, e, 'Cancelado, mas a portaria aceitaria (acesso DISPONIVEL)');
    if (r.csv.origem === 'Desconhecida') flag('AUD-013', 'Média', x, e, 'Sem registro de origem (nem auditoria, nem pedido, nem papel)');
    if (!n || n < 1) flag('AUD-014', 'Média', x, e, 'Sem número sequencial');
    if (x.pedido_id && x.inscricao_id) flag('AUD-017', 'Alta', x, e, `Venda do pedido ${x.pedido_id} ligada ao compromisso do aluno`);
    if (x.numero !== null && x.numero_json !== null && x.numero !== x.numero_json) flag('AUD-014', 'Alta', x, e, `Número da coluna (${x.numero}) difere do registro (${x.numero_json})`);
  }
  const seq = Number(event?.sequencia) || 0;
  if (seq) { const used = new Set([...numbered.keys()]); const gaps = []; for (let n = 1; n <= seq; n++) if (!used.has(n)) gaps.push(n); if (gaps.length) flag('AUD-014', 'Informativa', null, null, `Números da sequência sem ingresso no banco: ${ranges(gaps)} (podem ser números de papel não registrados)`); }
  for (const e of enrollments) for (const rec of e.recibos ?? []) for (const code of rec.codes ?? []) if (!tickets.some(x => x.code === code)) flag('AUD-005', 'Alta', null, e, `Recibo ${rec.id} cita o código ${code}, que não existe`);

  // ------------------------------------------------------------ por aluno e cards da tela
  const active = enrollments.filter(e => e.status === 'ATIVA');
  const students = enrollments.map(e => {
    const own = ticketsOf(e.id);
    const live = own.filter(x => x.financeiro !== 'CANCELADO');
    const nonCourtesy = live.filter(x => x.tipo !== 'CORTESIA');
    const receipted = live.filter(x => (receiptOf.get(x.code) ?? []).some(s => s.enrollmentId === e.id));
    const expected = Number(e.condicoes?.delivery ?? group.details?.initialTickets ?? 10);
    const quota = live.filter(x => x.tipo === 'COTA');
    const hist = historyOf(e.id);
    const automatic = hist.some(h => h.acao === 'Ingressos entregues ao aluno' && h.ator === 'sistema');
    if (e.status === 'ATIVA' && e.entregue && quota.length && quota.length !== expected) flag('AUD-009', 'Média', null, e, `${quota.length} ingresso(s) da cota para ${expected} combinados`);
    if (e.status === 'ATIVA' && e.entregue && receipted.length && receipted.length < nonCourtesy.length) flag('AUD-019', 'Alta', null, e, `Recibo cobre ${receipted.length} de ${nonCourtesy.length}`);
    if (e.status === 'ATIVA' && !e.entregue && live.some(x => x.tipo === 'COTA' || x.tipo === 'EXTRA')) flag('AUD-004', 'Alta', null, e, 'Ingressos ativos com a inscrição marcada como não entregue');
    if (e.plano?.quantity && e.entregue && Number(e.plano.quantity) !== quota.length) flag('AUD-015', 'Média', null, e, `Prazo/lote informado ao aluno: ${e.plano.quantity}; vinculados na cota: ${quota.length}`);
    return {
      inscricao: e.id, aluno: e.nome, cpf: maskCpf(e.cpf), situacao: e.status, inscrito_em: e.entrou ?? new Date(e.criado_em).toISOString(), fora_do_prazo: e.fora_prazo ? 'sim' : '',
      marcado_entregue: e.entregue ? 'sim' : 'não', entrega_desfeita: e.entrega_desfeita ? 'sim' : '', aula_entrega: e.aula_entrega?.number ?? '',
      previstos: expected, compromisso: e.compromisso ?? e.condicoes?.commitment ?? group.rules?.quotaSize ?? '',
      card_entregues: e.status === 'ATIVA' ? nonCourtesy.length : 0, cota: quota.length, extras: live.filter(x => x.tipo === 'EXTRA').length, cortesias: live.filter(x => x.tipo === 'CORTESIA').length,
      com_recibo: receipted.length, sem_recibo: nonCourtesy.length - receipted.filter(x => x.tipo !== 'CORTESIA').length,
      pagos: live.filter(x => x.financeiro === 'PAGO' && x.tipo !== 'CORTESIA').length, em_analise: live.filter(x => x.financeiro === 'RESERVADO').length, sem_baixa: nonCourtesy.filter(x => x.financeiro === 'ABERTO').length,
      devolvidos: own.filter(x => x.fechado?.as === 'DEVOLVIDO').length, cancelados: own.filter(x => x.financeiro === 'CANCELADO' && x.fechado?.as !== 'DEVOLVIDO').length,
      numeracao: ranges(live.map(numberOf)), numeracao_recebida: ranges(receipted.map(numberOf)),
      recibos: (e.recibos ?? []).length, origem_entrega: !own.length ? '' : automatic ? 'automática do sistema' : (e.recibos ?? []).length ? 'com assinatura' : e.aula_entrega ? 'na aula, sem assinatura' : own.some(x => x.origem === 'PAPEL') ? 'papel sem assinatura' : 'equipe/lote sem assinatura',
      movimentacoes: hist.filter(h => /ingress|cota|baixa|recebimento|benef/i.test(h.acao)).map(h => `${new Date(h.em).toISOString().slice(0, 16)} ${h.acao}${h.ator === 'sistema' ? ' (sistema)' : h.por ? ` (${h.por})` : ''}`).join(' | ')
    };
  });
  const card = { alunos: active.length, aguardando: active.filter(e => !e.entregue).length,
    entregues: students.filter(s => s.situacao === 'ATIVA').reduce((n, s) => n + s.card_entregues, 0),
    pagos: students.filter(s => s.situacao === 'ATIVA').reduce((n, s) => n + s.pagos, 0), sem_baixa: students.filter(s => s.situacao === 'ATIVA').reduce((n, s) => n + s.sem_baixa, 0) };
  const activeRows = students.filter(s => s.situacao === 'ATIVA');
  const sum = key => activeRows.reduce((n, s) => n + Number(s[key] || 0), 0);
  const dist = new Map(); for (const s of activeRows.filter(s => s.marcado_entregue === 'sim')) dist.set(s.card_entregues, (dist.get(s.card_entregues) ?? 0) + 1);
  const origins = new Map(); for (const s of activeRows.filter(s => s.origem_entrega)) origins.set(s.origem_entrega, (origins.get(s.origem_entrega) ?? 0) + 1);

  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'ingressos.csv'), csv(rows.map(r => r.csv)));
  fs.writeFileSync(path.join(out, 'alunos.csv'), csv(students));
  fs.writeFileSync(path.join(out, 'divergencias.csv'), csv(issues));
  fs.writeFileSync(path.join(out, 'historico.csv'), csv(history.map(h => ({ em: new Date(h.em).toISOString(), acao: h.acao, alvo: h.alvo, ator: h.ator, por: h.por ?? '', antes: h.antes ?? '', depois: h.depois ?? '', motivo: h.motivo ?? '' }))));

  const out2 = [];
  const log = line => { out2.push(line); console.log(line); };
  log(`Banco ${new URL(url).host} · schema ${schema} · somente leitura · auditoria registrada desde ${primeiro_registro ? new Date(primeiro_registro).toISOString() : '—'}`);
  log(`Turma #${group.id} ${group.titulo} · baile #${eventId ?? '—'} ${event?.titulo ?? '(sem baile)'} · sequência ${event?.sequencia ?? '—'} · capacidade ${event?.capacidade ?? '—'}`);
  log(`Combinado atual: ${group.details?.initialTickets ?? 10} ingressos por aluno, compromisso ${group.rules?.quotaSize}`);
  log('');
  log('CARDS DA TELA (mesma conta do FinancePanel)');
  log(`  Alunos (inscrições ativas) ............ ${card.alunos} alunos`);
  log(`  Aguardando entrega (quotaIssued=false)  ${card.aguardando} alunos`);
  log(`  "Entregues" ........................... ${card.entregues} ingressos  = vinculados ativos (COTA + EXTRA + papel), cortesias fora, SEM exigir recibo`);
  log(`  Pagos ................................. ${card.pagos} ingressos`);
  log(`  Sem baixa ............................. ${card.sem_baixa} ingressos`);
  log('');
  log('COMPOSIÇÃO DOS "ENTREGUES"');
  log(`  com recibo assinado ${sum('com_recibo')} · sem recibo ${sum('sem_recibo')} · da cota ${sum('cota')} · extras ${sum('extras')} · (cortesias fora do card: ${sum('cortesias')})`);
  log(`  alunos marcados entregues: ${activeRows.filter(s => s.marcado_entregue === 'sim').length} · distribuição (ingressos → alunos): ${[...dist].sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}→${v}`).join(', ')}`);
  log(`  origem da entrega (alunos): ${[...origins].map(([k, v]) => `${k}: ${v}`).join(' · ') || '—'}`);
  log(`  teórico ${card.alunos} × ${group.details?.initialTickets ?? 10} = ${card.alunos * (group.details?.initialTickets ?? 10)} · diferença para o card ${card.alunos * (group.details?.initialTickets ?? 10) - card.entregues}`);
  log(`  aguardando entrega: ${activeRows.filter(s => s.marcado_entregue === 'não').map(s => `${s.aluno} (${s.card_entregues})`).join('; ') || '—'}`);
  log(`  não ativas: ${students.filter(s => s.situacao !== 'ATIVA').map(s => `${s.aluno} [${s.situacao}] ${s.cota + s.extras} ativo(s)`).join('; ') || '—'}`);
  log('');
  log('DIVERGÊNCIAS');
  const byCode = new Map(); for (const i of issues) byCode.set(`${i.aud} ${i.gravidade}`, (byCode.get(`${i.aud} ${i.gravidade}`) ?? 0) + 1);
  for (const [k, v] of [...byCode].sort()) log(`  ${k}: ${v}`);
  log(`Arquivos: ${out}`);
  fs.writeFileSync(path.join(out, 'resumo.txt'), out2.join('\n'));
} finally { await client.end().catch(() => {}); }
