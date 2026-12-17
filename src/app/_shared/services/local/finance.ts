import { text, uid } from './accounts';
import { audit } from './audit';
import { moneyTotal } from './catalog';
import { LocalError } from './mode';
import { updateLocal } from './storage';
import { ledgerMethods, type LedgerEntry } from './types';
import { requireStaff } from './workflow';
import { command } from './command';
import { financeDay, financeSegments, validFinanceDay } from './financeReporting';

export const ledgerCategories = {
  SAIDA: ['Aluguel do salão', 'Professores', 'Músicos e som', 'Decoração', 'Trajes e material', 'Compra de mercadorias', 'Embalagens', 'Frete', 'Divulgação', 'Alimentação', 'Transporte', 'Taxas e tarifas', 'Estorno de mesa', 'Outras despesas'],
  ENTRADA: ['Venda na porta', 'Venda de mesas', 'Bar do baile', 'Patrocínio', 'Doação', 'Mensalidade avulsa', 'Outras receitas']
} as const;
export const methodLabels: Record<LedgerEntry['method'], string> = { PIX: 'Pix', CARTAO: 'Cartão', DINHEIRO: 'Dinheiro', TRANSFERENCIA: 'Transferência', OUTRO: 'Outro' };

type Input = Pick<LedgerEntry, 'kind' | 'category' | 'description' | 'amount' | 'date' | 'method' | 'groupId' | 'eventId' | 'segment'>;

export const addLedgerEntry = command('financeiro/lancar', (input: Input) => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  const amount = moneyTotal(Number(input.amount));
  const description = text(input.description);
  if (input.kind !== 'ENTRADA' && input.kind !== 'SAIDA') throw new LocalError('Escolha entrada ou saída.');
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1_000_000) throw new LocalError('Informe um valor maior que zero.');
  if (!(ledgerCategories[input.kind] as readonly string[]).includes(input.category)) throw new LocalError('Escolha uma categoria.');
  if (!validFinanceDay(input.date) || input.date > financeDay()) throw new LocalError('Informe uma data válida, até hoje, para o lançamento realizado.');
  if (input.segment !== undefined && !Object.hasOwn(financeSegments, input.segment)) throw new LocalError('Escolha a atividade do lançamento.');
  if (input.groupId && input.eventId) throw new LocalError('Vincule o lançamento a uma turma ou a um evento.');
  if (!ledgerMethods.includes(input.method)) throw new LocalError('Escolha a forma de pagamento.');
  if (description.length < 3) throw new LocalError('Descreva o lançamento.');
  if (input.groupId && !data.groups.some(group => group.id === input.groupId)) throw new LocalError('Turma não encontrada.', 404);
  if (input.eventId && !data.events.some(event => event.id === input.eventId)) throw new LocalError('Evento não encontrado.', 404);
  const entry: LedgerEntry = { id: uid(), kind: input.kind, category: input.category, description, amount, date: input.date, method: input.method,
    segment: input.segment ?? (input.groupId ? 'INSCRICOES' : input.eventId ? 'INGRESSOS' : 'GERAL'), groupId: input.groupId || undefined, eventId: input.eventId || undefined, createdAt: new Date().toISOString(), actor };
  (data.ledger ??= []).push(entry);
  audit(data, actor, 'Lançamento registrado', entry.id, { after: `${input.kind === 'ENTRADA' ? 'Entrada' : 'Saída'} · ${entry.category} · ${amount.toFixed(2)}` });
  return entry.id;
}));

export const removeLedgerEntry = command('financeiro/remover-lancamento', (id: string, reason: string) => updateLocal(data => {
  const actor = requireStaff(data, 'financeiro');
  const entry = data.ledger?.find(item => item.id === id);
  if (!entry) throw new LocalError('Lançamento não encontrado.', 404);
  if (entry.removed) return true;
  if (text(reason).length < 3) throw new LocalError('Informe o motivo da exclusão.');
  entry.removed = { at: new Date().toISOString(), actor, reason: text(reason) };
  audit(data, actor, 'Lançamento excluído', id, { before: `${entry.category} · ${entry.amount.toFixed(2)}`, reason: text(reason) });
  return true;
}));
