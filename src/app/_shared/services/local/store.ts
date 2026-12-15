import { nowIso, text, uid } from './accounts';
import { audit } from './audit';
import { moneyTotal, orderStatus } from './catalog';
import { command } from './command';
import { renderMessage } from './messages';
import { browserDataMode, LocalError } from './mode';
import { trialProduct } from './seed';
import { updateLocal } from './storage';
import type { DeliveryStatus, LocalData, LocalOrder, LocalProduct, ProductVariant, Publication, StockMovementKind } from './types';
import { enqueue, requireStaff } from './workflow';
import { cleanNote, queueOrderReady } from './welcome';

// Loja: catálogo com vários produtos, saldo por variação, alertas de estoque, retirada dos pedidos e indicadores de venda.
// Saldo = base (entradas, saídas e ajustes) − unidades de pedidos pagos. Reservas pendentes saem do "livre para venda".
// Estorno, cancelamento e expiração devolvem o saldo sozinhos, porque as vendas são lidas dos pedidos.
export const deliveryLabels: Record<DeliveryStatus, string> = { SEPARACAO: 'A separar', PRONTO: 'Pronto para retirada', ENTREGUE: 'Entregue' };
export const movementLabels: Record<StockMovementKind, string> = { ENTRADA: 'Entrada', SAIDA: 'Saída', PERDA: 'Perda ou avaria', AJUSTE: 'Ajuste de contagem' };
export const publicationLabels: Record<Publication, string> = { RASCUNHO: 'Oculto na loja', PUBLICADO: 'À venda', ENCERRADO: 'Encerrado' };
export const defaultMinimum = 3;

export const storeProducts = (data: LocalData): LocalProduct[] =>
  data.products ?? (data.product ? [data.product] : browserDataMode ? [{ ...trialProduct, status: 'PUBLICADO', minimum: defaultMinimum }] : []);
const writableProducts = (data: LocalData) => (data.products ??= structuredClone(storeProducts(data)));
export const productItems = (order: LocalOrder) => order.items.filter(item => item.itemType === 'PRODUCT' && item.productId);
export const isStoreOrder = (order: LocalOrder) => productItems(order).length > 0;
export const deliveryOf = (order: LocalOrder): DeliveryStatus => order.delivery?.status ?? 'SEPARACAO';

type Usage = { sold: number; reserved: number; awaiting: number };
const usageKey = (productId: string, variantId?: string) => `${productId}:${variantId ?? ''}`;
export function productUsage(data: LocalData) {
  const usage = new Map<string, Usage>();
  for (const order of data.orders) {
    const status = orderStatus(order);
    if (status !== 'PAGO' && status !== 'PENDENTE') continue;
    for (const item of productItems(order)) {
      const key = usageKey(item.productId!, item.variantId);
      const entry = usage.get(key) ?? { sold: 0, reserved: 0, awaiting: 0 };
      if (status === 'PENDENTE') entry.reserved += item.quantity;
      else { entry.sold += item.quantity; if (deliveryOf(order) !== 'ENTREGUE') entry.awaiting += item.quantity; }
      usage.set(key, entry);
    }
  }
  return usage;
}

export type StockLevel = 'OK' | 'BAIXO' | 'ESGOTADO';
export type VariantStock = ProductVariant & Usage & { onHand: number; forSale: number; minimum: number; level: StockLevel };
export function stockOf(product: LocalProduct, usage: Map<string, Usage>): VariantStock[] {
  return product.variants.map(variant => {
    const used = usage.get(usageKey(product.id, variant.id)) ?? { sold: 0, reserved: 0, awaiting: 0 };
    const onHand = Math.max(0, variant.available - used.sold);
    const forSale = Math.max(0, onHand - used.reserved);
    const minimum = variant.minimum ?? product.minimum ?? defaultMinimum;
    return { ...variant, ...used, onHand, forSale, minimum, level: forSale === 0 ? 'ESGOTADO' : forSale <= minimum ? 'BAIXO' : 'OK' };
  });
}

const onSale = (product: LocalProduct) => !product.archived && (product.status ?? 'PUBLICADO') === 'PUBLICADO';
// O que a vitrine recebe: sem custo, base do estoque nem mínimo; `available` já é o livre para venda.
export function publicProduct(product: LocalProduct, usage: Map<string, Usage>) {
  const variants = stockOf(product, usage).map(item => ({ id: item.id, label: item.label, available: item.forSale, ...(item.price !== undefined ? { price: item.price } : {}) }));
  const available = variants.reduce((sum, item) => sum + item.available, 0);
  return { id: product.id, slug: product.slug, title: product.title, category: product.category, description: product.description, images: product.images,
    price: product.price, ...(product.compareAtPrice ? { compareAtPrice: product.compareAtPrice } : {}), variants, available, soldOut: available === 0, status: product.status ?? 'PUBLICADO' };
}
export type PublicProduct = ReturnType<typeof publicProduct>;
export function publicProducts(data: LocalData) {
  const usage = productUsage(data);
  return storeProducts(data).filter(onSale).map(product => publicProduct(product, usage));
}
export const findPublicProduct = (data: LocalData, reference: string) => publicProducts(data).find(item => item.id === reference || item.slug === reference);

export type StockAlert = { product: LocalProduct; variant: VariantStock };
export function stockAlerts(data: LocalData): StockAlert[] {
  const usage = productUsage(data);
  return storeProducts(data).filter(product => !product.archived && product.status !== 'ENCERRADO')
    .flatMap(product => stockOf(product, usage).filter(variant => variant.level !== 'OK').map(variant => ({ product, variant })))
    .sort((a, b) => a.variant.forSale - b.variant.forSale || a.product.title.localeCompare(b.product.title, 'pt-BR'));
}

const slugify = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'produto';
const wholeNumber = (value: unknown) => typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 100_000;
const optionalMoney = (value: unknown, label: string) => {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1_000_000) throw new LocalError(`Confira ${label}.`);
  return moneyTotal(value);
};

export type ProductInput = {
  id?: string; title: string; category: string; description: string; price: number; compareAtPrice?: number; cost?: number; minimum?: number;
  status: Publication; images: string[]; whatsappNote?: string;
  variants: Array<{ id?: string; label: string; sku?: string; minimum?: number; price?: number; initial?: number }>;
};
export const saveStoreProduct = command('loja/salvar-produto', (input: ProductInput) => updateLocal(data => {
  const actor = requireStaff(data, 'catalogo');
  const products = writableProducts(data);
  const previous = input.id ? products.find(item => item.id === input.id) : undefined;
  if (input.id && !previous) throw new LocalError('Produto não encontrado.', 404);
  const title = text(input.title).slice(0, 120);
  const price = optionalMoney(input.price, 'o preço');
  if (!title || price === undefined) throw new LocalError('Informe nome e preço do produto.');
  if (!['RASCUNHO', 'PUBLICADO', 'ENCERRADO'].includes(input.status)) throw new LocalError('Situação inválida.');
  const compareAtPrice = optionalMoney(input.compareAtPrice, 'o preço "de"');
  if (compareAtPrice !== undefined && compareAtPrice <= price) throw new LocalError('O preço "de" precisa ser maior que o preço de venda.');
  const cost = optionalMoney(input.cost, 'o custo');
  if (input.minimum !== undefined && !wholeNumber(input.minimum)) throw new LocalError('O estoque mínimo precisa ser um número inteiro.');
  if (!Array.isArray(input.variants) || !input.variants.length || input.variants.length > 60) throw new LocalError('Cadastre pelo menos uma variação (por exemplo, "Único").');
  if (!Array.isArray(input.images) || input.images.length > 12) throw new LocalError('Use até 12 fotos.');
  const usage = productUsage(data);
  const skus = new Set(products.filter(item => item.id !== previous?.id).flatMap(item => item.variants.map(variant => variant.sku?.toUpperCase()).filter(Boolean)));
  const at = nowIso();
  const entries: Array<{ variantId: string; quantity: number }> = [];
  const variants: ProductVariant[] = input.variants.map(item => {
    const label = text(item.label).slice(0, 40);
    if (!label) throw new LocalError('Cada variação precisa de um nome.');
    const sku = text(item.sku).toUpperCase().slice(0, 40) || undefined;
    if (sku && skus.has(sku)) throw new LocalError(`O código ${sku} já está em outra variação.`);
    if (sku) skus.add(sku);
    if (item.minimum !== undefined && !wholeNumber(item.minimum)) throw new LocalError(`Confira o estoque mínimo de ${label}.`);
    const variantPrice = optionalMoney(item.price, `o preço de ${label}`);
    const existing = item.id ? previous?.variants.find(variant => variant.id === item.id) : undefined;
    if (item.id && !existing) throw new LocalError('Uma das variações não existe mais. Recarregue a página.', 409);
    const id = existing?.id ?? `v-${uid().slice(0, 8)}`;
    const initial = existing ? 0 : item.initial ?? 0;
    if (!wholeNumber(initial)) throw new LocalError(`O estoque inicial de ${label} precisa ser um número inteiro.`);
    if (initial > 0) entries.push({ variantId: id, quantity: initial });
    return { id, label, available: existing?.available ?? initial, ...(sku ? { sku } : {}), ...(item.minimum !== undefined ? { minimum: item.minimum } : {}), ...(variantPrice !== undefined ? { price: variantPrice } : {}) };
  });
  if (new Set(variants.map(item => item.label.toLowerCase())).size !== variants.length) throw new LocalError('Há variações com o mesmo nome.');
  for (const removed of previous?.variants.filter(variant => !variants.some(item => item.id === variant.id)) ?? []) {
    if (usage.get(usageKey(previous!.id, removed.id))?.reserved) throw new LocalError(`A variação ${removed.label} tem reserva em pedido pendente. Espere o pedido ser pago ou expirar.`, 409);
  }
  const taken = new Set(products.filter(item => item.id !== previous?.id).map(item => item.slug));
  let slug = previous?.slug ?? slugify(title);
  for (let index = 2; taken.has(slug); index += 1) slug = `${slugify(title)}-${index}`;
  const product: LocalProduct = {
    ...(previous ?? {}), id: previous?.id ?? `p-${uid().slice(0, 8)}`, slug, title, category: text(input.category).slice(0, 60), description: text(input.description).slice(0, 4000),
    images: input.images.map(text).filter(Boolean), price, compareAtPrice, cost, minimum: input.minimum, status: input.status, variants, whatsappNote: cleanNote(input.whatsappNote),
    available: variants.reduce((sum, item) => sum + item.available, 0), createdAt: previous?.createdAt ?? at, updatedAt: at
  };
  if (previous) products[products.indexOf(previous)] = product; else products.unshift(product);
  for (const entry of entries) {
    const variant = stockOf(product, usage).find(item => item.id === entry.variantId)!;
    (data.stockMovements ??= []).unshift({ id: uid(), productId: product.id, variantId: entry.variantId, kind: 'ENTRADA', quantity: entry.quantity, balance: variant.onHand, reason: 'Estoque inicial', actor: data.staff?.name ?? actor, at });
  }
  audit(data, actor, previous ? 'Produto salvo' : 'Produto criado', product.id, { before: previous?.status, after: `${product.title} · ${publicationLabels[product.status!]}` });
  return product.id;
}));

export const archiveStoreProduct = command('loja/arquivar-produto', (id: string, archived: boolean) => updateLocal(data => {
  const actor = requireStaff(data, 'catalogo');
  const product = writableProducts(data).find(item => item.id === id);
  if (!product) throw new LocalError('Produto não encontrado.', 404);
  product.archived = Boolean(archived);
  product.updatedAt = nowIso();
  audit(data, actor, archived ? 'Produto arquivado' : 'Produto restaurado', id, { after: product.title });
}));

export type MovementInput = { productId: string; variantId: string; kind: StockMovementKind; quantity: number; reason: string };
export const moveStock = command('loja/movimentar-estoque', (input: MovementInput) => updateLocal(data => {
  const actor = requireStaff(data, 'catalogo');
  const product = writableProducts(data).find(item => item.id === input.productId);
  const variant = product?.variants.find(item => item.id === input.variantId);
  if (!product || !variant) throw new LocalError('Produto ou variação não encontrada.', 404);
  if (!Object.hasOwn(movementLabels, input.kind)) throw new LocalError('Tipo de movimento inválido.');
  if (!wholeNumber(input.quantity) || (input.kind !== 'AJUSTE' && input.quantity === 0)) throw new LocalError('Informe uma quantidade inteira maior que zero.');
  const reason = text(input.reason).slice(0, 200);
  if (input.kind !== 'ENTRADA' && !reason) throw new LocalError('Registre o motivo do movimento.');
  const usage = productUsage(data);
  const current = stockOf(product, usage).find(item => item.id === variant.id)!;
  let delta = input.quantity;
  if (input.kind === 'SAIDA' || input.kind === 'PERDA') {
    if (input.quantity > current.forSale) throw new LocalError(current.reserved ? `Só ${current.forSale} livres: ${current.reserved} estão reservados em pedidos pendentes.` : `O saldo de ${variant.label} é ${current.onHand}.`);
    delta = -input.quantity;
  }
  // Contagem física: as peças pagas que ainda aguardam retirada continuam na prateleira e entram na contagem.
  if (input.kind === 'AJUSTE') {
    if (input.quantity < current.awaiting) throw new LocalError(`A contagem não pode ser menor que as ${current.awaiting} peças pagas aguardando retirada.`);
    delta = input.quantity - current.awaiting - current.onHand;
    if (delta === 0) throw new LocalError('A contagem bate com o saldo. Nada a ajustar.');
  }
  variant.available += delta;
  product.available = product.variants.reduce((sum, item) => sum + item.available, 0);
  product.updatedAt = nowIso();
  const balance = current.onHand + delta;
  (data.stockMovements ??= []).unshift({ id: uid(), productId: product.id, variantId: variant.id, kind: input.kind, quantity: delta, balance, reason: reason || 'Entrada de mercadoria', actor: data.staff?.name ?? actor, at: nowIso() });
  audit(data, actor, 'Estoque movimentado', product.id, { before: String(current.onHand), after: `${variant.label}: ${balance}`, reason: `${movementLabels[input.kind]}${reason ? ` · ${reason}` : ''}` });
  return balance;
}));

const code = (id: number) => `CG-${String(id).padStart(4, '0')}`;
export const updateDelivery = command('loja/entrega', (orderId: number, status: DeliveryStatus, note?: string) => updateLocal(data => {
  const actor = requireStaff(data, 'catalogo');
  const order = data.orders.find(item => item.id === orderId);
  if (!order || !isStoreOrder(order)) throw new LocalError('Pedido da loja não encontrado.', 404);
  if (orderStatus(order) !== 'PAGO') throw new LocalError('Só pedidos pagos podem ser separados ou entregues.');
  if (!Object.hasOwn(deliveryLabels, status)) throw new LocalError('Situação de entrega inválida.');
  const before = deliveryOf(order);
  if (before === status) return;
  const delivery = order.delivery ??= { status: before, history: [] };
  delivery.status = status;
  delivery.history.unshift({ status, at: nowIso(), actor: data.staff?.name ?? actor, ...(text(note) ? { note: text(note).slice(0, 200) } : {}) });
  if (status === 'PRONTO') enqueue(data, { key: `pedido-pronto:${orderId}`, orderId, ...renderMessage(data, 'pedido-pronto', { pedido: code(orderId) }) });
  if (status === 'PRONTO') queueOrderReady(data, order);
  audit(data, actor, 'Entrega do pedido atualizada', String(orderId), { before: deliveryLabels[before], after: deliveryLabels[status], reason: text(note) || undefined });
}));

// Indicadores de venda da loja (só itens de produto; estornos e pedidos não pagos ficam fora).
export type SalesRange = { from: number; to: number };
const brDay = (value: number) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date(value));
function salesIn(data: LocalData, range: SalesRange) {
  const lines = data.orders.filter(order => order.status === 'PAGO' && order.paidAt && isStoreOrder(order))
    .filter(order => { const at = Date.parse(order.paidAt!); return at >= range.from && at <= range.to; })
    .flatMap(order => productItems(order).map(item => ({ order, item })));
  const revenue = moneyTotal(lines.reduce((sum, line) => sum + line.item.total, 0));
  const orders = new Set(lines.map(line => line.order.id)).size;
  return { lines, revenue, orders, units: lines.reduce((sum, line) => sum + line.item.quantity, 0), ticket: orders ? moneyTotal(revenue / orders) : 0 };
}
export function storeDashboard(data: LocalData, range: SalesRange) {
  const current = salesIn(data, range);
  const span = range.to - range.from;
  const previous = salesIn(data, { from: range.from - span - 1, to: range.from - 1 });
  const products = storeProducts(data);
  const usage = productUsage(data);
  const days: Array<{ day: string; revenue: number; units: number }> = [];
  for (let at = range.from; at <= range.to && days.length < 400; at += 86_400_000) { const day = brDay(at); if (!days.some(item => item.day === day)) days.push({ day, revenue: 0, units: 0 }); }
  const top = new Map<string, { productId: string; title: string; units: number; revenue: number }>();
  const categories = new Map<string, number>();
  for (const { order, item } of current.lines) {
    const entry = days.find(value => value.day === brDay(Date.parse(order.paidAt!)));
    if (entry) { entry.revenue = moneyTotal(entry.revenue + item.total); entry.units += item.quantity; }
    const product = products.find(value => value.id === item.productId);
    const row = top.get(item.productId!) ?? { productId: item.productId!, title: product?.title ?? item.name, units: 0, revenue: 0 };
    row.units += item.quantity; row.revenue = moneyTotal(row.revenue + item.total); top.set(item.productId!, row);
    const category = product?.category || 'Sem categoria';
    categories.set(category, moneyTotal((categories.get(category) ?? 0) + item.total));
  }
  const stock = products.filter(product => !product.archived).flatMap(product => stockOf(product, usage).map(variant => ({ product, variant })));
  const paidOrders = data.orders.filter(order => isStoreOrder(order) && orderStatus(order) === 'PAGO');
  return {
    ...current, previous: { revenue: previous.revenue, orders: previous.orders, units: previous.units },
    days, top: [...top.values()].sort((a, b) => b.revenue - a.revenue || b.units - a.units).slice(0, 8),
    categories: [...categories.entries()].map(([name, revenue]) => ({ name, revenue })).sort((a, b) => b.revenue - a.revenue),
    stockUnits: stock.reduce((sum, row) => sum + row.variant.onHand, 0),
    stockValue: moneyTotal(stock.reduce((sum, row) => sum + row.variant.onHand * (row.variant.price ?? row.product.price), 0)),
    stockCost: moneyTotal(stock.reduce((sum, row) => sum + row.variant.onHand * (row.product.cost ?? 0), 0)),
    withoutCost: stock.some(row => row.product.cost === undefined && row.variant.onHand > 0),
    toSeparate: paidOrders.filter(order => deliveryOf(order) === 'SEPARACAO').length,
    ready: paidOrders.filter(order => deliveryOf(order) === 'PRONTO').length,
    pending: data.orders.filter(order => isStoreOrder(order) && orderStatus(order) === 'PENDENTE').length,
    alerts: stockAlerts(data)
  };
}
