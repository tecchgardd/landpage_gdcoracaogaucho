'use client';

import { appHref } from '@/app/_shared/utils/hosts';
import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBoxArchive, faBoxOpen, faCircleExclamation, faPen, faPlus, faRotateLeft, faRightLeft, faArrowUpRightFromSquare, faTrash } from '@fortawesome/free-solid-svg-icons';
import { MediaForm } from '@/app/_shared/components/media/MediaForm';
import { ImageGalleryField } from '@/app/_shared/components/media/ImageGalleryField';
import { brl, Feedback, inputStyle, localDate, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { orderStatus } from '@/app/_shared/services/local/catalog';
import { archiveStoreProduct, deliveryLabels, deliveryOf, isStoreOrder, moveStock, movementLabels, productItems, productUsage, publicationLabels, saveStoreProduct, stockOf, storeDashboard, storeProducts, updateDelivery, type ProductInput, type StockLevel, type VariantStock } from '@/app/_shared/services/local/store';
import type { DeliveryStatus, LocalData, LocalOrder, LocalProduct, Publication, StockMovementKind } from '@/app/_shared/services/local/types';
import { AdminDialog } from './AdminDialog';
import { chip, Empty, formatPhone, orderCode, plain, Search, small, Stat, tones } from './CourseKit';
import { card, Delta } from './DashboardKit';
import { maskText, Money, useValuesHidden, ValuesToggle } from './HiddenValues';

const levelLabels: Record<StockLevel, string> = { OK: 'Em estoque', BAIXO: 'Estoque baixo', ESGOTADO: 'Esgotado' };
const levelTones: Record<StockLevel, keyof typeof tones> = { OK: 'ok', BAIXO: 'warn', ESGOTADO: 'bad' };
const statusTones: Record<Publication, keyof typeof tones> = { PUBLICADO: 'ok', RASCUNHO: 'off', ENCERRADO: 'warn' };
const paymentLabels: Record<string, [string, keyof typeof tones]> = { PENDENTE: ['Aguardando pagamento', 'warn'], PAGO: ['Pago', 'ok'], FALHOU: ['Pagamento falhou', 'bad'], EXPIRADO: ['Reserva expirada', 'off'], CANCELADO: ['Cancelado', 'off'], ESTORNADO: ['Estornado', 'bad'] };
const deliveryTones: Record<DeliveryStatus, keyof typeof tones> = { SEPARACAO: 'warn', PRONTO: 'ok', ENTREGUE: 'off' };
const units = (value: number) => `${value} ${value === 1 ? 'unidade' : 'unidades'}`;
const thumb = (product: LocalProduct) => product.images[0] ?? '/assets/logo.jpg';
const Chip = ({ tone, children }: { tone: keyof typeof tones; children: React.ReactNode }) => <span className={`${chip} ${tones[tone]}`}>{children}</span>;

// ——— Vendas (BI) ———
const periods = [['7', '7 dias'], ['30', '30 dias'], ['90', '90 dias'], ['365', '12 meses']] as const;
export function StoreDashboardPanel({ data }: { data: LocalData }) {
  const [days, setDays] = useState<(typeof periods)[number][0]>('30');
  const [to] = useState(() => Date.now());
  const hidden = useValuesHidden();
  const report = useMemo(() => storeDashboard(data, { from: to - Number(days) * 86_400_000 + 1, to }), [data, days, to]);
  const bucket = Math.max(1, Math.ceil(report.days.length / 31));
  const bars = Array.from({ length: Math.ceil(report.days.length / bucket) }, (_, index) => { const slice = report.days.slice(index * bucket, index * bucket + bucket); return { label: slice[0].day, revenue: slice.reduce((sum, item) => sum + item.revenue, 0) }; });
  const peak = Math.max(1, ...bars.map(item => item.revenue));
  const categoryPeak = Math.max(1, ...report.categories.map(item => item.revenue));
  const vs = `vs. ${periods.find(item => item[0] === days)![1]} anteriores`;
  return <div className="grid gap-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="max-w-2xl text-sm text-[var(--muted)]">Somente produtos da loja, em pedidos pagos (estornos ficam fora). Datas no horário de Brasília.</p>
      <div className="flex flex-wrap items-center gap-2"><ValuesToggle /><div role="group" aria-label="Período" className="flex flex-wrap gap-1 rounded-full border border-[var(--line)] bg-[var(--surface)] p-1">{periods.map(([key, label]) => <button key={key} type="button" aria-pressed={days === key} onClick={() => setDays(key)} className={`min-h-9 rounded-full px-3.5 text-sm font-bold ${days === key ? 'bg-gaucho-green text-white' : 'hover:bg-[var(--soft)]'}`}>{label}</button>)}</div></div>
    </div>
    <section aria-label="Indicadores de venda" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {([['Faturamento', <Money key="faturamento" value={report.revenue} />, report.revenue, report.previous.revenue], ['Pedidos pagos', report.orders, report.orders, report.previous.orders], ['Ticket médio', <Money key="ticket" value={report.ticket} />, null, null], ['Itens vendidos', report.units, report.units, report.previous.units]] as const).map(([label, value, now, before]) =>
        <div key={label} className={`${card} !p-4`}><h2 className="text-sm font-semibold text-[var(--muted)]">{label}</h2><p className="mt-3 break-words font-display text-xl font-black tabular-nums sm:text-2xl">{value}</p>{now !== null && before !== null && <p className="mt-2 text-xs"><Delta now={now} before={before} vs={vs} /></p>}</div>)}
    </section>
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <section className={card} aria-label="Faturamento por dia"><h2 className="font-display text-lg font-black">Faturamento {bucket > 1 ? `a cada ${bucket} dias` : 'por dia'}</h2>
        {report.revenue ? <div className="mt-5 flex h-48 items-end gap-[3px]" role="img" aria-label={hidden ? 'Faturamento no período (valores ocultos)' : `Faturamento de ${brl(report.revenue)} no período`}>{bars.map(item => <div key={item.label} title={`${item.label.split('-').reverse().join('/')}: ${maskText(hidden, brl(item.revenue))}`} className="min-w-0 flex-1 rounded-t bg-gaucho-green/80 hover:bg-gaucho-green" style={{ height: `${Math.max(item.revenue ? 4 : 1, (item.revenue / peak) * 100)}%`, opacity: item.revenue ? 1 : .25 }} />)}</div>
          : <div className="mt-4"><Empty>Nenhuma venda de produto no período.</Empty></div>}
        {report.revenue > 0 && <p className="mt-2 flex justify-between text-xs text-[var(--muted)]"><span>{bars[0].label.split('-').reverse().join('/')}</span><span>Hoje</span></p>}
      </section>
      <section className={card} aria-label="Operação da loja"><h2 className="font-display text-lg font-black">Operação</h2>
        <dl className="mt-4 grid grid-cols-3 gap-2"><Stat label="A separar" value={report.toSeparate} tone={report.toSeparate ? 'warn' : undefined} /><Stat label="Prontos" value={report.ready} /><Stat label="Aguardando" value={report.pending} /></dl>
        <Link href={appHref('/admin/loja/pedidos')} className={`${secondary} mt-4 w-full`}>Abrir pedidos da loja</Link>
      </section>
    </div>
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <section className={card} aria-label="Mais vendidos"><h2 className="font-display text-lg font-black">Mais vendidos</h2>
        {report.top.length ? <ol className="mt-3 divide-y divide-[var(--line)]">{report.top.map((item, index) => <li key={item.productId} className="flex items-center gap-3 py-2.5 text-sm"><span className="w-5 text-right font-black text-[var(--muted)]">{index + 1}</span><span className="min-w-0 flex-1 truncate font-semibold">{item.title}</span><span className="tabular-nums text-[var(--muted)]">{units(item.units)}</span><b className="w-24 text-right tabular-nums"><Money value={item.revenue} /></b></li>)}</ol> : <div className="mt-3"><Empty>Os produtos vendidos aparecem aqui.</Empty></div>}
      </section>
      <section className={card} aria-label="Vendas por categoria"><h2 className="font-display text-lg font-black">Por categoria</h2>
        {report.categories.length ? <ul className="mt-4 grid gap-3">{report.categories.map(item => <li key={item.name} className="grid gap-1 text-sm"><span className="flex justify-between"><span className="font-semibold">{item.name}</span><b className="tabular-nums"><Money value={item.revenue} /></b></span><span className="h-2 rounded-full bg-[var(--soft)]"><span className="block h-2 rounded-full bg-gaucho-gold" style={{ width: `${(item.revenue / categoryPeak) * 100}%` }} /></span></li>)}</ul> : <div className="mt-3"><Empty>Sem vendas no período.</Empty></div>}
      </section>
    </div>
    <section className={card} aria-label="Estoque"><div className="flex flex-wrap items-end justify-between gap-3"><h2 className="font-display text-lg font-black">Estoque agora</h2><Link href={appHref('/admin/loja/estoque')} className={small}>Ver estoque</Link></div>
      <dl className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4"><Stat label="Unidades" value={report.stockUnits} /><Stat label="Valor de venda" value={<Money value={report.stockValue} />} /><Stat label="Custo" value={<Money value={report.stockCost} />} /><Stat label="Alertas" value={report.alerts.length} tone={report.alerts.length ? 'warn' : undefined} /></dl>
      {report.withoutCost && <p className="mt-2 text-xs text-[var(--muted)]">Há produtos sem custo cadastrado: o custo do estoque fica menor que o real.</p>}
      <AlertList alerts={report.alerts.slice(0, 6)} />
    </section>
  </div>;
}

function AlertList({ alerts }: { alerts: ReturnType<typeof storeDashboard>['alerts'] }) {
  if (!alerts.length) return null;
  return <ul className="mt-4 grid gap-2 sm:grid-cols-2">{alerts.map(({ product, variant }) => <li key={`${product.id}:${variant.id}`} className={`flex items-center gap-3 rounded-xl border px-3 py-2 text-sm ${tones[levelTones[variant.level]]}`}><FontAwesomeIcon icon={faCircleExclamation} aria-hidden="true" /><span className="min-w-0 flex-1 truncate"><b>{product.title}</b> · {variant.label}</span><span className="font-bold tabular-nums">{variant.level === 'ESGOTADO' ? 'Esgotado' : `${variant.forSale} livres`}</span></li>)}</ul>;
}

// ——— Produtos ———
type Filter = 'TODOS' | Publication | 'ARQUIVADOS';
const filters: Array<[Filter, string]> = [['TODOS', 'Todos'], ['PUBLICADO', 'À venda'], ['RASCUNHO', 'Ocultos'], ['ENCERRADO', 'Encerrados'], ['ARQUIVADOS', 'Arquivados']];
export function StoreProductsPanel({ data }: { data: LocalData }) {
  const action = useLocalAction();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('TODOS');
  const [editing, setEditing] = useState<LocalProduct | 'novo' | null>(null);
  const products = storeProducts(data);
  const usage = useMemo(() => productUsage(data), [data]);
  const shown = products.filter(item => filter === 'ARQUIVADOS' ? item.archived : !item.archived && (filter === 'TODOS' || (item.status ?? 'PUBLICADO') === filter))
    .filter(item => !query || plain(`${item.title} ${item.category} ${item.variants.map(variant => variant.sku ?? '').join(' ')}`).includes(plain(query)));
  return <div className="grid gap-4">
    <div className="flex flex-wrap items-center gap-3"><Search value={query} onChange={setQuery} label="Buscar produto" placeholder="Nome, categoria ou código" /><button type="button" className={primary} onClick={() => setEditing('novo')}><FontAwesomeIcon icon={faPlus} className="mr-2" aria-hidden="true" />Novo produto</button></div>
    <div role="group" aria-label="Situação" className="flex flex-wrap gap-2">{filters.map(([key, label]) => { const count = products.filter(item => key === 'ARQUIVADOS' ? item.archived : !item.archived && (key === 'TODOS' || (item.status ?? 'PUBLICADO') === key)).length; return <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)} className={`min-h-9 rounded-full border px-3.5 text-sm font-bold ${filter === key ? 'border-gaucho-green bg-gaucho-green text-white' : 'border-[var(--line)] bg-[var(--surface)] hover:border-gaucho-green'}`}>{label} <span className="opacity-70">{count}</span></button>; })}</div>
    <Feedback {...action} />
    {shown.length ? <ul className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">{shown.map(product => {
      const stock = stockOf(product, usage);
      const forSale = stock.reduce((sum, item) => sum + item.forSale, 0);
      const worst = stock.some(item => item.level === 'ESGOTADO') ? 'ESGOTADO' : stock.some(item => item.level === 'BAIXO') ? 'BAIXO' : 'OK';
      const status = product.status ?? 'PUBLICADO';
      return <li key={product.id} className={`${card} flex gap-4 !p-4`}>
        <Image src={thumb(product)} alt="" width={88} height={88} className="size-[88px] shrink-0 rounded-xl border border-[var(--line)] object-cover" unoptimized={thumb(product).startsWith('/api/')} />
        <div className="min-w-0 flex-1"><div className="flex flex-wrap gap-1.5"><Chip tone={product.archived ? 'off' : statusTones[status]}>{product.archived ? 'Arquivado' : publicationLabels[status]}</Chip>{!product.archived && worst !== 'OK' && <Chip tone={levelTones[worst]}>{levelLabels[worst]}</Chip>}</div>
          <h3 className="mt-1.5 truncate font-display text-lg font-black">{product.title}</h3>
          <p className="text-sm text-[var(--muted)]">{product.category || 'Sem categoria'} · {product.variants.length} {product.variants.length === 1 ? 'variação' : 'variações'}</p>
          <p className="mt-1 text-sm"><b className="font-display text-base">{brl(product.price)}</b>{product.compareAtPrice ? <s className="ml-2 text-[var(--muted)]">{brl(product.compareAtPrice)}</s> : null} · {units(forSale)} livres</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={small} onClick={() => setEditing(product)}><FontAwesomeIcon icon={faPen} aria-hidden="true" />Editar</button>
            <Link href={appHref(`/admin/loja/estoque?produto=${encodeURIComponent(product.id)}`)} className={small}><FontAwesomeIcon icon={faRightLeft} aria-hidden="true" />Estoque</Link>
            {status === 'PUBLICADO' && !product.archived && <Link href={appHref(`/loja/produtos/${encodeURIComponent(product.slug)}`)} target="_blank" rel="noopener" className={small}><FontAwesomeIcon icon={faArrowUpRightFromSquare} aria-hidden="true" />Ver na loja</Link>}
            <button type="button" className={small} disabled={action.busy} onClick={() => void action.run(() => archiveStoreProduct(product.id, !product.archived), product.archived ? 'Produto restaurado.' : 'Produto arquivado. Ele saiu da loja; os pedidos antigos continuam.')}><FontAwesomeIcon icon={product.archived ? faRotateLeft : faBoxArchive} aria-hidden="true" />{product.archived ? 'Restaurar' : 'Arquivar'}</button>
          </div>
        </div>
      </li>;
    })}</ul> : <Empty>{products.length ? 'Nenhum produto com estes filtros.' : 'Cadastre o primeiro produto da loja em "Novo produto".'}</Empty>}
    {editing && <ProductEditor key={editing === 'novo' ? 'novo' : editing.id} product={editing === 'novo' ? undefined : editing} stock={editing === 'novo' ? [] : stockOf(editing, usage)} categories={[...new Set(products.map(item => item.category).filter(Boolean))]} onClose={() => setEditing(null)} />}
  </div>;
}

type DraftVariant = { id?: string; label: string; sku: string; price: string; minimum: string; initial: string };
const numberOrUndefined = (value: string) => value.trim() === '' ? undefined : Number(value.replace(',', '.'));
function ProductEditor({ product, stock, categories, onClose }: { product?: LocalProduct; stock: VariantStock[]; categories: string[]; onClose: () => void }) {
  const action = useLocalAction();
  const [images, setImages] = useState(product?.images ?? []);
  const [variants, setVariants] = useState<DraftVariant[]>(() => product?.variants.map(item => ({ id: item.id, label: item.label, sku: item.sku ?? '', price: item.price?.toString() ?? '', minimum: item.minimum?.toString() ?? '', initial: '' })) ?? [{ label: 'Único', sku: '', price: '', minimum: '', initial: '0' }]);
  const edit = (index: number, key: keyof DraftVariant, value: string) => setVariants(current => current.map((item, position) => position === index ? { ...item, [key]: value } : item));
  const formId = 'produto-form';
  return <AdminDialog wide title={product ? `Editar ${product.title}` : 'Novo produto'} subtitle={product ? 'O saldo das variações muda em Estoque, para ficar registrado no histórico.' : 'Informe o estoque inicial de cada variação. Depois, o saldo muda em Estoque.'} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} onClick={onClose} disabled={action.busy}>Cancelar</button><button form={formId} className={primary} disabled={action.busy}>{product ? 'Salvar produto' : 'Cadastrar produto'}</button></>}>
    <MediaForm id={formId} className="grid gap-4 sm:grid-cols-2" onSubmit={event => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      const get = (name: string) => String(fields.get(name) ?? '');
      const input: ProductInput = { id: product?.id, title: get('title'), category: get('category'), description: get('description'), whatsappNote: get('whatsappNote'), status: get('status') as Publication, images,
        price: Number(get('price').replace(',', '.')), compareAtPrice: numberOrUndefined(get('compareAtPrice')), cost: numberOrUndefined(get('cost')), minimum: numberOrUndefined(get('minimum')),
        variants: variants.map(item => ({ id: item.id, label: item.label, sku: item.sku, price: numberOrUndefined(item.price), minimum: numberOrUndefined(item.minimum), initial: item.id ? undefined : numberOrUndefined(item.initial) ?? 0 })) };
      void action.run(async () => { await saveStoreProduct(input); onClose(); }, '');
    }}>
      <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Nome<input className={inputStyle} name="title" defaultValue={product?.title} required maxLength={120} /></label>
      <label className="grid gap-1.5 text-sm font-semibold">Categoria<input className={inputStyle} name="category" defaultValue={product?.category} list="categorias-loja" maxLength={60} placeholder="Vestuário, acessórios…" /><datalist id="categorias-loja">{categories.map(item => <option key={item} value={item} />)}</datalist></label>
      <label className="grid gap-1.5 text-sm font-semibold">Situação<select className={inputStyle} name="status" defaultValue={product?.status ?? 'PUBLICADO'}>{Object.entries(publicationLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
      <div className="grid grid-cols-3 gap-3 sm:col-span-2">
        <label className="grid gap-1.5 text-sm font-semibold">Preço (R$)<input className={inputStyle} name="price" type="number" min={0} step="0.01" defaultValue={product?.price} required /></label>
        <label className="grid gap-1.5 text-sm font-semibold">Preço &quot;de&quot;<input className={inputStyle} name="compareAtPrice" type="number" min={0} step="0.01" defaultValue={product?.compareAtPrice} placeholder="Opcional" /></label>
        <label className="grid gap-1.5 text-sm font-semibold">Custo<input className={inputStyle} name="cost" type="number" min={0} step="0.01" defaultValue={product?.cost} placeholder="Opcional" /></label>
      </div>
      <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Descrição<textarea className={inputStyle} name="description" rows={3} defaultValue={product?.description} maxLength={4000} /></label>
      <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Texto extra no WhatsApp<textarea className={inputStyle} name="whatsappNote" rows={2} defaultValue={product?.whatsappNote} maxLength={600} placeholder="Ex.: Retirada nas aulas de quarta. Troca de tamanho em até 7 dias." /><span className="text-xs font-normal text-[var(--muted)]">Vai no fim das mensagens automáticas de WhatsApp. Deixe em branco para não incluir nada.</span></label>
      <div className="sm:col-span-2"><ImageGalleryField value={images} onChange={setImages} /></div>
      <label className="grid gap-1.5 text-sm font-semibold">Estoque mínimo padrão<input className={inputStyle} name="minimum" type="number" min={0} step={1} defaultValue={product?.minimum ?? 3} /><span className="text-xs font-normal text-[var(--muted)]">Abaixo disso, a variação entra nos alertas.</span></label>
      <fieldset className="grid gap-2 sm:col-span-2"><legend className="mb-1 text-sm font-semibold">Variações</legend>
        <div className="hidden grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_6.5rem_5.5rem_6.5rem_2.75rem] gap-2 px-1 text-xs font-bold text-[var(--muted)] md:grid"><span>Nome</span><span>Código (SKU)</span><span>Preço próprio</span><span>Mínimo</span><span>Estoque</span><span /></div>
        {variants.map((item, index) => { const current = item.id ? stock.find(entry => entry.id === item.id) : undefined; return <div key={item.id ?? `novo-${index}`} className="grid grid-cols-2 gap-2 rounded-xl border border-[var(--line)] p-2 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_6.5rem_5.5rem_6.5rem_2.75rem] md:border-0 md:p-0">
          <input aria-label="Nome da variação" className={inputStyle} value={item.label} onChange={event => edit(index, 'label', event.target.value)} required maxLength={40} placeholder="P, M, G, Único" />
          <input aria-label="Código da variação" className={inputStyle} value={item.sku} onChange={event => edit(index, 'sku', event.target.value)} maxLength={40} placeholder="Opcional" />
          <input aria-label="Preço próprio" className={inputStyle} type="number" min={0} step="0.01" value={item.price} onChange={event => edit(index, 'price', event.target.value)} placeholder="Padrão" />
          <input aria-label="Estoque mínimo" className={inputStyle} type="number" min={0} step={1} value={item.minimum} onChange={event => edit(index, 'minimum', event.target.value)} placeholder="Padrão" />
          {current ? <span className="flex min-h-11 items-center rounded-lg bg-[var(--soft)] px-3 text-sm font-bold tabular-nums" title="Saldo atual">{current.onHand}</span>
            : <input aria-label="Estoque inicial" className={inputStyle} type="number" min={0} step={1} value={item.initial} onChange={event => edit(index, 'initial', event.target.value)} placeholder="Inicial" />}
          <button type="button" className={`${small} !min-h-11`} disabled={variants.length === 1} onClick={() => setVariants(list => list.filter((_, position) => position !== index))} aria-label={`Remover variação ${item.label}`}><FontAwesomeIcon icon={faTrash} aria-hidden="true" /></button>
        </div>; })}
        <button type="button" className={`${secondary} w-fit`} onClick={() => setVariants(list => [...list, { label: '', sku: '', price: '', minimum: '', initial: '0' }])}><FontAwesomeIcon icon={faPlus} className="mr-2" aria-hidden="true" />Adicionar variação</button>
      </fieldset>
      <div className="sm:col-span-2"><Feedback {...action} /></div>
    </MediaForm>
  </AdminDialog>;
}

// ——— Estoque ———
type Row = { product: LocalProduct; variant: VariantStock };
export function StoreStockPanel({ data }: { data: LocalData }) {
  const [productId, setProductId] = useState(() => typeof window === 'undefined' ? '' : new URLSearchParams(window.location.search).get('produto') ?? '');
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState<'TODOS' | StockLevel>('TODOS');
  const [moving, setMoving] = useState<Row | null>(null);
  const products = storeProducts(data).filter(item => !item.archived);
  const usage = useMemo(() => productUsage(data), [data]);
  const rows: Row[] = products.flatMap(product => stockOf(product, usage).map(variant => ({ product, variant })));
  const focus = productId && products.find(item => item.id === productId);
  const shown = rows.filter(row => (!focus || row.product.id === focus.id) && (level === 'TODOS' || row.variant.level === level) && (!query || plain(`${row.product.title} ${row.variant.label} ${row.variant.sku ?? ''}`).includes(plain(query))));
  const history = (data.stockMovements ?? []).filter(item => !focus || item.productId === focus.id).slice(0, 40);
  const label = (id: string, variantId: string) => { const product = storeProducts(data).find(item => item.id === id); return `${product?.title ?? 'Produto removido'} · ${product?.variants.find(item => item.id === variantId)?.label ?? variantId}`; };
  return <div className="grid gap-5">
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4"><Stat label="Variações" value={rows.length} /><Stat label="Unidades em estoque" value={rows.reduce((sum, row) => sum + row.variant.onHand, 0)} /><Stat label="Estoque baixo" value={rows.filter(row => row.variant.level === 'BAIXO').length} tone="warn" /><Stat label="Esgotados" value={rows.filter(row => row.variant.level === 'ESGOTADO').length} tone="bad" /></dl>
    <section className={`${card} !p-0`} aria-label="Saldo por variação">
      <div className="flex flex-wrap items-center gap-3 p-4 sm:px-6"><Search value={query} onChange={setQuery} label="Buscar no estoque" placeholder="Produto, variação ou código" />
        <select aria-label="Nível de estoque" className={`${inputStyle} !w-auto`} value={level} onChange={event => setLevel(event.target.value as typeof level)}><option value="TODOS">Todos os níveis</option><option value="BAIXO">Estoque baixo</option><option value="ESGOTADO">Esgotados</option><option value="OK">Em estoque</option></select>
        {focus && <button type="button" className={small} onClick={() => { setProductId(''); window.history.replaceState(null, '', '/admin/loja/estoque'); }}>Ver todos os produtos</button>}</div>
      {shown.length ? <><ul className="divide-y divide-[var(--line)] border-t border-[var(--line)] sm:hidden">{shown.map(row => <li key={`${row.product.id}:${row.variant.id}`} className="grid gap-2 px-4 py-3 text-sm">
          <div className="flex items-start justify-between gap-2"><p className="min-w-0"><b>{row.product.title}</b><span className="text-[var(--muted)]"> · {row.variant.label}</span>{row.variant.sku && <span className="block font-mono text-xs text-[var(--muted)]">{row.variant.sku}</span>}</p><Chip tone={levelTones[row.variant.level]}>{levelLabels[row.variant.level]}</Chip></div>
          <dl className="grid grid-cols-4 gap-2 text-center">{([['Saldo', row.variant.onHand], ['Reserv.', row.variant.reserved], ['Livre', row.variant.forSale], ['Mín.', row.variant.minimum]] as const).map(([name, value]) => <div key={name} className="rounded-lg bg-[var(--soft)] py-1.5"><dt className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">{name}</dt><dd className="font-bold tabular-nums">{value}</dd></div>)}</dl>
          {row.variant.awaiting > 0 && <p className="text-xs text-[var(--muted)]">{row.variant.awaiting} paga(s) aguardando retirada</p>}
          <button type="button" className={`${small} w-full`} onClick={() => setMoving(row)}><FontAwesomeIcon icon={faRightLeft} aria-hidden="true" />Movimentar</button>
        </li>)}</ul><div className="hidden overflow-x-auto border-t border-[var(--line)] sm:block"><table className="w-full min-w-[720px] text-sm"><thead className="bg-[var(--soft)] text-left text-xs uppercase tracking-wider text-[var(--muted)]"><tr><th className="px-4 py-2.5 sm:px-6">Produto</th><th className="px-3">Código</th><th className="px-3 text-right" title="Peças no grupo, já descontadas as vendas pagas">Saldo</th><th className="px-3 text-right" title="Em pedidos aguardando pagamento">Reservado</th><th className="px-3 text-right">Livre</th><th className="px-3 text-right">Mínimo</th><th className="px-3">Situação</th><th className="px-4 sm:px-6"><span className="sr-only">Ações</span></th></tr></thead>
        <tbody className="divide-y divide-[var(--line)]">{shown.map(row => <tr key={`${row.product.id}:${row.variant.id}`}><td className="px-4 py-2.5 sm:px-6"><b>{row.product.title}</b><span className="text-[var(--muted)]"> · {row.variant.label}</span>{row.variant.awaiting > 0 && <span className="block text-xs text-[var(--muted)]">{row.variant.awaiting} paga(s) aguardando retirada</span>}</td><td className="px-3 font-mono text-xs">{row.variant.sku ?? '—'}</td><td className="px-3 text-right font-bold tabular-nums">{row.variant.onHand}</td><td className="px-3 text-right tabular-nums">{row.variant.reserved}</td><td className="px-3 text-right font-bold tabular-nums">{row.variant.forSale}</td><td className="px-3 text-right tabular-nums">{row.variant.minimum}</td><td className="px-3"><Chip tone={levelTones[row.variant.level]}>{levelLabels[row.variant.level]}</Chip></td><td className="px-4 text-right sm:px-6"><button type="button" className={small} onClick={() => setMoving(row)}><FontAwesomeIcon icon={faRightLeft} aria-hidden="true" />Movimentar</button></td></tr>)}</tbody></table></div></>
        : <div className="border-t border-[var(--line)] p-4 sm:px-6"><Empty>{rows.length ? 'Nada com estes filtros.' : 'Cadastre produtos para controlar o estoque.'}</Empty></div>}
    </section>
    <section className={card} aria-label="Histórico de movimentos"><h2 className="font-display text-lg font-black">Movimentos {focus ? `de ${focus.title}` : 'recentes'}</h2><p className="mt-1 text-sm text-[var(--muted)]">Entradas, saídas e ajustes da equipe. As vendas descontam o saldo pelo próprio pedido, e o estorno devolve.</p>
      {history.length ? <ul className="mt-4 divide-y divide-[var(--line)]">{history.map(item => <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5 text-sm"><Chip tone={item.quantity > 0 ? 'ok' : item.kind === 'AJUSTE' ? 'warn' : 'bad'}>{movementLabels[item.kind]}</Chip><span className="min-w-0 flex-1 font-semibold">{label(item.productId, item.variantId)}</span><b className="tabular-nums">{item.quantity > 0 ? '+' : ''}{item.quantity}</b><span className="tabular-nums text-[var(--muted)]">saldo {item.balance}</span><span className="w-full text-xs text-[var(--muted)] sm:w-auto">{item.reason} · {item.actor} · {localDate(item.at)}</span></li>)}</ul> : <div className="mt-4"><Empty>Nenhum movimento registrado.</Empty></div>}
    </section>
    {moving && <MovementDialog row={moving} onClose={() => setMoving(null)} />}
  </div>;
}

function MovementDialog({ row, onClose }: { row: Row; onClose: () => void }) {
  const action = useLocalAction();
  const [kind, setKind] = useState<StockMovementKind>('ENTRADA');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const amount = Number(quantity);
  const after = kind === 'ENTRADA' ? row.variant.onHand + amount : kind === 'AJUSTE' ? amount - row.variant.awaiting : row.variant.onHand - amount;
  const formId = 'movimento-form';
  return <AdminDialog title="Movimentar estoque" subtitle={`${row.product.title} · ${row.variant.label} — saldo ${row.variant.onHand}, livre ${row.variant.forSale}`} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} onClick={onClose} disabled={action.busy}>Cancelar</button><button form={formId} className={primary} disabled={action.busy || quantity === ''}>Registrar</button></>}>
    <form id={formId} className="grid gap-4" onSubmit={event => { event.preventDefault(); void action.run(async () => { await moveStock({ productId: row.product.id, variantId: row.variant.id, kind, quantity: amount, reason }); onClose(); }); }}>
      <div role="radiogroup" aria-label="Tipo de movimento" className="grid grid-cols-2 gap-2">{(Object.keys(movementLabels) as StockMovementKind[]).map(key => <label key={key} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 text-sm font-bold ${kind === key ? 'border-gaucho-green bg-green-50 text-gaucho-green' : 'border-[var(--line)]'}`}><input type="radio" name="kind" value={key} checked={kind === key} onChange={() => setKind(key)} className="accent-gaucho-green" />{movementLabels[key]}</label>)}</div>
      <label className="grid gap-1.5 text-sm font-semibold">{kind === 'AJUSTE' ? 'Quantidade contada na prateleira' : 'Quantidade'}<input className={inputStyle} type="number" min={kind === 'AJUSTE' ? 0 : 1} step={1} value={quantity} onChange={event => setQuantity(event.target.value)} required autoFocus />
        {kind === 'AJUSTE' && row.variant.awaiting > 0 && <span className="text-xs font-normal text-[var(--muted)]">Conte também as {row.variant.awaiting} peça(s) pagas que ainda aguardam retirada.</span>}</label>
      <label className="grid gap-1.5 text-sm font-semibold">Motivo{kind === 'ENTRADA' ? ' (opcional)' : ''}<input className={inputStyle} value={reason} onChange={event => setReason(event.target.value)} maxLength={200} required={kind !== 'ENTRADA'} placeholder={kind === 'ENTRADA' ? 'Compra do fornecedor, nota…' : kind === 'AJUSTE' ? 'Inventário do mês' : 'Brinde, peça com defeito…'} /></label>
      {quantity !== '' && Number.isFinite(after) && <p className="rounded-xl bg-[var(--soft)] px-3 py-2 text-sm">Saldo depois: <b className="tabular-nums">{Math.max(0, after)}</b></p>}
      <Feedback {...action} />
    </form>
  </AdminDialog>;
}

// ——— Pedidos ———
type Tab = 'SEPARACAO' | 'PRONTO' | 'ENTREGUE' | 'PENDENTE' | 'TODOS';
const tabs: Array<[Tab, string]> = [['SEPARACAO', 'A separar'], ['PRONTO', 'Prontos'], ['ENTREGUE', 'Entregues'], ['PENDENTE', 'Aguardando pagamento'], ['TODOS', 'Todos']];
const next: Record<DeliveryStatus, DeliveryStatus | undefined> = { SEPARACAO: 'PRONTO', PRONTO: 'ENTREGUE', ENTREGUE: undefined };
const back: Record<DeliveryStatus, DeliveryStatus | undefined> = { SEPARACAO: undefined, PRONTO: 'SEPARACAO', ENTREGUE: 'PRONTO' };
const nextLabel: Record<DeliveryStatus, string> = { SEPARACAO: 'Marcar como separado', PRONTO: 'Registrar retirada', ENTREGUE: '' };
const tabOf = (order: LocalOrder): Tab => orderStatus(order) === 'PENDENTE' ? 'PENDENTE' : orderStatus(order) === 'PAGO' ? deliveryOf(order) : 'TODOS';
export function StoreOrdersPanel({ data }: { data: LocalData }) {
  const action = useLocalAction();
  const [tab, setTab] = useState<Tab>('SEPARACAO');
  const [query, setQuery] = useState('');
  const products = storeProducts(data);
  const orders = data.orders.filter(isStoreOrder).sort((a, b) => b.id - a.id);
  const buyer = (order: LocalOrder) => data.accounts.find(item => item.id === order.accountId)?.profile;
  const shown = orders.filter(order => (tab === 'TODOS' || tabOf(order) === tab) && (!query || plain(`${orderCode(order.id)} ${buyer(order)?.name ?? ''} ${buyer(order)?.email ?? ''}`).includes(plain(query))));
  const variantLabel = (productId?: string, variantId?: string) => products.find(item => item.id === productId)?.variants.find(item => item.id === variantId)?.label ?? variantId;
  return <div className="grid gap-4">
    <div className="flex flex-wrap items-center gap-3"><Search value={query} onChange={setQuery} label="Buscar pedido" placeholder="Código, nome ou e-mail" /></div>
    <div role="tablist" aria-label="Etapa" className="flex flex-wrap gap-2">{tabs.map(([key, label]) => <button key={key} role="tab" type="button" aria-selected={tab === key} onClick={() => setTab(key)} className={`min-h-9 rounded-full border px-3.5 text-sm font-bold ${tab === key ? 'border-gaucho-green bg-gaucho-green text-white' : 'border-[var(--line)] bg-[var(--surface)] hover:border-gaucho-green'}`}>{label} <span className="opacity-70">{key === 'TODOS' ? orders.length : orders.filter(order => tabOf(order) === key).length}</span></button>)}</div>
    <Feedback {...action} />
    {shown.length ? <ul className="grid gap-3">{shown.map(order => {
      const status = orderStatus(order);
      const [paymentLabel, paymentTone] = paymentLabels[order.refundedAt ? 'ESTORNADO' : status] ?? [status, 'off'];
      const delivery = deliveryOf(order);
      const items = productItems(order);
      const person = buyer(order);
      return <li key={order.id} className={`${card} grid gap-3 !p-4 sm:!p-5`}>
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-display text-lg font-black">{orderCode(order.id)} <span className="font-sans text-sm font-semibold text-[var(--muted)]">· {localDate(order.paidAt ?? order.createdAt)}</span></h3><p className="text-sm">{person?.name ?? 'Cliente sem conta'}{person?.phone ? ` · ${formatPhone(person.phone)}` : ''}</p></div>
          <div className="flex flex-wrap gap-1.5"><Chip tone={paymentTone}>{paymentLabel}</Chip>{status === 'PAGO' && <Chip tone={deliveryTones[delivery]}>{deliveryLabels[delivery]}</Chip>}{order.gateway && <Chip tone="off">Asaas</Chip>}</div></div>
        <ul className="rounded-xl bg-[var(--soft)] px-3 py-2 text-sm">{items.map((item, index) => <li key={index} className="flex justify-between gap-3 py-1"><span><FontAwesomeIcon icon={faBoxOpen} className="mr-2 text-[var(--muted)]" aria-hidden="true" />{item.name}{item.variantId ? ` · ${variantLabel(item.productId, item.variantId)}` : ''} <b>× {item.quantity}</b></span><span className="tabular-nums">{brl(item.total)}</span></li>)}</ul>
        {status === 'PAGO' && <div className="flex flex-wrap items-center gap-2">
          {next[delivery] && <button type="button" className={primary} disabled={action.busy} onClick={() => void action.run(() => updateDelivery(order.id, next[delivery]!), next[delivery] === 'PRONTO' ? 'Pedido pronto. O cliente recebeu o aviso de retirada.' : 'Retirada registrada.')}>{nextLabel[delivery]}</button>}
          {back[delivery] && <button type="button" className={small} disabled={action.busy} onClick={() => void action.run(() => updateDelivery(order.id, back[delivery]!, 'Etapa desfeita'), 'Etapa desfeita.')}><FontAwesomeIcon icon={faRotateLeft} aria-hidden="true" />Voltar para {deliveryLabels[back[delivery]!].toLowerCase()}</button>}
          {order.delivery?.history.length ? <details className="text-xs text-[var(--muted)]"><summary className="cursor-pointer font-bold">Histórico</summary><ul className="mt-1 grid gap-0.5">{order.delivery.history.map((entry, index) => <li key={index}>{deliveryLabels[entry.status]} · {entry.actor} · {localDate(entry.at)}{entry.note ? ` · ${entry.note}` : ''}</li>)}</ul></details> : null}
        </div>}
        {status === 'PENDENTE' && <p className="text-sm text-[var(--muted)]">As peças ficam reservadas até {localDate(order.expiresAt)}. A baixa manual fica em <Link className="font-bold text-gaucho-green underline" href={appHref('/admin/financeiro')}>Pedidos e pagamentos</Link>.</p>}
      </li>;
    })}</ul> : <Empty>{orders.length ? 'Nenhum pedido nesta etapa.' : 'Os pedidos com produtos da loja aparecem aqui.'}</Empty>}
  </div>;
}
