'use client';

import { appHref } from '@/app/_shared/utils/hosts';
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faFilePdf, faPrint } from '@fortawesome/free-solid-svg-icons';
import { Feedback, primary, secondary, useLocalAction, useLocalData } from '@/app/_shared/components/local/LocalUi';
import { DocumentSheet } from '@/app/_shared/components/documents/DocumentSheet';
import { downloadAcceptance, downloadDocument, signatureSource } from '@/app/_shared/components/documents/documentFiles';
import type { OfficialDocument } from '@/app/_shared/services/documents/layout';
import { currentSignedAcceptance, enrollmentForm, enrollmentLabel, orderLabel, purchaseReceipt, signedTermDocument, termPreview } from '@/app/_shared/services/local/documents';
import { certificateTemplateOf, certificateText } from '@/app/_shared/services/local/course';
import { profileOf } from '@/app/_shared/services/local/workflow';
import { canAccessAdminSection } from '@/app/_shared/services/local/adminSections';
import type { Acceptance, LocalData } from '@/app/_shared/services/local/types';
import { CertificateSheet } from './CertificateSheet';

const dayTime = (value?: string) => value ? new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' }) : '—';
const titles: Record<string, string> = { ficha: 'Ficha de inscrição', recibo: 'Recibo', termo: 'Termo de compromisso', certificados: 'Certificados', validar: 'Validar documento' };

// Documentos oficiais (arte de public/docs/modelos): ficha de inscrição, comprovante, termo (por aluno ou turma),
// certificados e a validação de um código ou QR impresso.
export function DocumentsView() {
  const { data, error } = useLocalData();
  const [params, setParams] = useState<URLSearchParams | null>(null);
  useEffect(() => setParams(new URLSearchParams(window.location.search)), []);
  const kind = params?.get('tipo') ?? '';
  useEffect(() => { if (titles[kind]) document.title = `${titles[kind]} | Coração Gaúcho`; }, [kind]);
  if (error) return <Shell><Feedback error={error} /></Shell>;
  if (!data || !params) return <Shell><p className="p-8 text-center">Carregando documento…</p></Shell>;
  if (!data.staff) return <Shell><Feedback error="Entre no painel para abrir este documento." /><Link href={appHref('/admin')} className={`${primary} mt-4`}>Entrar no painel</Link></Shell>;
  const id = params.get('id') ?? '';
  const groupId = Number(params.get('turma'));
  const profile = profileOf(data);
  if (data.staff.mustChangePassword || !profile || (profile.sections !== undefined && (
    (kind === 'ficha' && !canAccessAdminSection(profile, 'inscricoes')) ||
    (kind === 'termo' && !canAccessAdminSection(profile, 'termos')) ||
    (kind === 'certificados' && !canAccessAdminSection(profile, 'formaturas')) ||
    (kind === 'recibo' && !canAccessAdminSection(profile, 'financeiro') && !(canAccessAdminSection(profile, 'inscricoes') && data.orders.some(order => order.id === Number(id) && order.items[0]?.itemType === 'DANCE')))
  ))) return <Shell><Feedback error="Este perfil não tem acesso a este documento." /></Shell>;
  const pages = kind === 'ficha' ? fichaPages(data, id) : kind === 'recibo' ? receiptPages(data, Number(id)) : kind === 'termo' ? termPages(data, id, groupId) : kind === 'certificados' ? certificatePages(data, id, groupId) : kind === 'validar' ? [<Validation key="v" data={data} initial={params.get('codigo') ?? ''} />] : null;
  return <Shell title={titles[kind]} printable={Boolean(pages?.length) && kind !== 'validar'}>{pages === null ? <Feedback error="Documento desconhecido." /> : pages.length ? pages : <Feedback error="Nada para gerar: confira se o registro existe e se você tem acesso." />}</Shell>;
}

function Shell({ children, title, printable = false }: { children: ReactNode; title?: string; printable?: boolean }) {
  return <div className="cg-documents min-h-dvh bg-[#e9e4da] text-[#1d1a14] print:bg-white">
    <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-black/10 bg-white/95 px-4 py-3 backdrop-blur print:hidden">
      <button type="button" className={secondary} onClick={() => window.history.length > 1 ? window.history.back() : window.close()}><FontAwesomeIcon icon={faArrowLeft} className="mr-2" aria-hidden="true" />Voltar</button>
      <b className="font-display text-lg">{title ?? 'Documento'}</b>
      <button type="button" className={primary} disabled={!printable} onClick={() => window.print()}><FontAwesomeIcon icon={faPrint} className="mr-2" aria-hidden="true" />Imprimir ou salvar PDF</button>
    </div>
    <main className="mx-auto grid max-w-[1180px] gap-6 p-4 sm:p-8 print:block print:max-w-none print:p-0">{children}</main>
  </div>;
}

function Official({ doc, signature, acceptance, note }: { doc: OfficialDocument | null; signature?: string; acceptance?: Acceptance; note?: string }) {
  const action = useLocalAction();
  if (!doc) return null;
  return <section className="cg-sheet mx-auto grid w-full max-w-[210mm] gap-2 print:max-w-none">
    <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
      <span className="text-sm font-semibold text-black/70">{note ?? doc.title}{doc.code ? ` · ${doc.code}` : ''}</span>
      <button type="button" className={secondary} disabled={action.busy} onClick={() => void action.run(() => acceptance ? downloadAcceptance(acceptance, doc) : downloadDocument(doc, signature))}><FontAwesomeIcon icon={faFilePdf} className="mr-2" aria-hidden="true" />Baixar PDF</button>
    </div>
    <Feedback error={action.error} />
    <DocumentSheet doc={doc} signature={signature} />
  </section>;
}

function fichaPages(data: LocalData, id: string) {
  const enrollment = data.enrollments.find(item => item.id === id);
  if (!enrollment) return [];
  const acceptance = currentSignedAcceptance(data, enrollment);
  return [<Official key={id} doc={enrollmentForm(data, enrollment)} signature={signatureSource(acceptance)} />];
}

function receiptPages(data: LocalData, id: number) {
  const order = data.orders.find(item => item.id === id);
  if (!order || order.status !== 'PAGO') return [];
  return [<Official key={id} doc={purchaseReceipt(data, order, window.location.origin)} />];
}

// Termo por aluno ou da turma inteira: o assinado sai do registro (imutável); o pendente sai em branco para assinar em papel.
function termPages(data: LocalData, id: string, groupId: number) {
  const term = data.terms.at(-1);
  if (!term) return [];
  const enrollments = id ? data.enrollments.filter(item => item.id === id) : data.enrollments.filter(item => item.groupId === groupId && item.status === 'ATIVA').sort((a, b) => a.participant.name.localeCompare(b.participant.name, 'pt-BR'));
  return enrollments.map(enrollment => {
    const acceptance = currentSignedAcceptance(data, enrollment), signed = acceptance && signedTermDocument(acceptance);
    if (signed && acceptance) return <Official key={enrollment.id} doc={signed} acceptance={acceptance} signature={signatureSource(acceptance)} note={`${enrollment.participant.name} · assinado em ${dayTime(acceptance.signedAt)}`} />;
    return <Official key={enrollment.id} doc={termPreview(data, enrollment)?.document ?? null} note={`${enrollment.participant.name} · ${acceptance ? 'aceite em papel registrado' : 'assinatura pendente'}`} />;
  });
}

// Validação do código impresso no documento (ou lido pelo QR): termo (TC-...), comprovante (CG-0000) ou inscrição.
function findDocument(data: LocalData, raw: string) {
  const code = raw.trim().toUpperCase();
  if (!code) return null;
  for (const enrollment of data.enrollments) {
    const acceptance = enrollment.terms.find(item => item.document?.code === code);
    if (acceptance) return { type: 'Termo de Compromisso', name: enrollment.participant.name, status: acceptance.version === data.terms.at(-1)?.version ? `Assinado · versão ${acceptance.version} (vigente)` : `Assinado · versão ${acceptance.version} (substituída por nova versão)`, at: acceptance.signedAt, hash: acceptance.document?.pdfHash, href: `?tipo=termo&id=${enrollment.id}` };
  }
  const order = data.orders.find(item => orderLabel(item.id) === code);
  if (order) return { type: 'Comprovante de Compra', name: order.participants?.map(person => person.name).join(' e ') || data.accounts.find(item => item.id === order.accountId)?.profile.name || 'Cliente', status: order.status === 'PAGO' ? 'Pagamento confirmado' : `Pedido ${order.status.toLowerCase()}`, at: order.paidAt ?? order.createdAt, href: order.status === 'PAGO' ? `?tipo=recibo&id=${order.id}` : '' };
  const enrollment = data.enrollments.find(item => item.qr.toUpperCase() === code || enrollmentLabel(item.qr).toUpperCase() === code);
  if (enrollment) return { type: 'Ficha de Inscrição', name: enrollment.participant.name, status: enrollment.status === 'ATIVA' ? 'Inscrição confirmada' : 'Inscrição cancelada', at: enrollment.joinedAt, href: `?tipo=ficha&id=${enrollment.id}` };
  return undefined;
}

function Validation({ data, initial }: { data: LocalData; initial: string }) {
  const [value, setValue] = useState(initial);
  const [code, setCode] = useState(initial);
  const found = findDocument(data, code);
  return <section className="mx-auto grid w-full max-w-xl gap-4 rounded-xl bg-white p-5 shadow">
    <form className="flex flex-wrap gap-2" onSubmit={event => { event.preventDefault(); setCode(value); }}>
      <label className="grid min-w-0 flex-1 gap-1 text-sm font-semibold">Código do documento<input className="rounded-lg border border-black/20 px-3 py-2 font-mono uppercase" value={value} onChange={event => setValue(event.target.value)} placeholder="TC-0000-0000-0000, CG-0001 ou matrícula" /></label>
      <button className={`${primary} self-end`}>Validar</button>
    </form>
    {found === undefined && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-900">Nenhum documento encontrado com este código.</p>}
    {found && <div role="status" className="grid gap-1 rounded-lg border border-gaucho-green/30 bg-green-50 p-4 text-sm">
      <b className="text-base text-gaucho-green">Documento válido · {found.type}</b>
      <span>{found.name}</span><span>{found.status} · {dayTime(found.at)}</span>
      {'hash' in found && found.hash && <span className="break-all font-mono text-[11px] text-black/60">SHA-256 do PDF: {found.hash}</span>}
      {found.href && <a className="mt-2 font-bold text-gaucho-green underline" href={appHref(`/admin/documentos${found.href}`)}>Abrir documento</a>}
    </div>}
  </section>;
}

function certificatePages(data: LocalData, id: string, groupId: number) {
  const template = certificateTemplateOf(data);
  const list = (data.certificates ?? []).filter(item => id ? item.id === id : item.groupId === groupId).sort((a, b) => a.kind.localeCompare(b.kind) || a.names[0].localeCompare(b.names[0], 'pt-BR'));
  return list.map(item => <div key={item.id} className="cg-landscape"><CertificateSheet template={template} kind={item.kind} names={item.names} code={item.code} text={certificateText(data, item)} /></div>);
}
