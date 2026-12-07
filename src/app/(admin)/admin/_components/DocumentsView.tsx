'use client';

/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import QRCode from 'qrcode';
import { useEffect, useState, type ReactNode } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faPrint } from '@fortawesome/free-solid-svg-icons';
import { brl, Feedback, primary, secondary, useLocalData } from '@/app/_shared/components/local/LocalUi';
import { groupDetails } from '@/app/_shared/services/local/adminPeople';
import { certificateTemplateOf, certificateText } from '@/app/_shared/services/local/course';
import { currentAcceptance } from '@/app/_shared/services/local/workflow';
import { mergeCompany } from '@/app/_shared/services/site/siteContent';
import type { Enrollment, LocalData } from '@/app/_shared/services/local/types';
import { formatCpf } from '@/app/_shared/utils/validators';
import { CertificateSheet } from './CertificateSheet';
import { formatCep, formatPhone, orderCode } from './CourseKit';
import { paymentLabel } from './StudentsPanel';

const day = (value?: string) => value ? new Date(value).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }) : '—';
const dayTime = (value?: string) => value ? new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' }) : '—';
const titles: Record<string, string> = { ficha: 'Ficha de inscrição', recibo: 'Recibo', termo: 'Termo de compromisso', certificados: 'Certificados' };

// Documentos para imprimir ou salvar em PDF: ficha de inscrição, recibo, termo (por aluno ou turma) e certificados.
export function DocumentsView() {
  const { data, error } = useLocalData();
  const [params, setParams] = useState<URLSearchParams | null>(null);
  useEffect(() => setParams(new URLSearchParams(window.location.search)), []);
  const kind = params?.get('tipo') ?? '';
  useEffect(() => { if (titles[kind]) document.title = `${titles[kind]} | Coração Gaúcho`; }, [kind]);
  if (error) return <Shell><Feedback error={error} /></Shell>;
  if (!data || !params) return <Shell><p className="p-8 text-center">Carregando documento…</p></Shell>;
  if (!data.staff) return <Shell><Feedback error="Entre no painel para abrir este documento." /><Link href="/admin" className={`${primary} mt-4`}>Entrar no painel</Link></Shell>;
  const id = params.get('id') ?? '';
  const groupId = Number(params.get('turma'));
  const pages = kind === 'ficha' ? fichaPages(data, id) : kind === 'recibo' ? receiptPages(data, Number(id)) : kind === 'termo' ? termPages(data, id, groupId) : kind === 'certificados' ? certificatePages(data, id, groupId) : null;
  return <Shell title={titles[kind]} printable={Boolean(pages?.length)}>{pages === null ? <Feedback error="Documento desconhecido." /> : pages.length ? pages : <Feedback error="Nada para gerar: confira se o registro existe e se você tem acesso." />}</Shell>;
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

function Sheet({ children }: { children: ReactNode }) {
  return <section className="cg-sheet mx-auto w-full max-w-[210mm] bg-white p-[12mm] shadow-[0_12px_40px_rgba(0,0,0,.15)] print:max-w-none print:p-[10mm] print:shadow-none">{children}</section>;
}

function Letterhead({ data, title, subtitle }: { data: LocalData; title: string; subtitle?: string }) {
  const company = mergeCompany(data.company);
  return <header className="mb-6 flex items-center gap-4 border-b-2 border-gaucho-green pb-4">
    {company.logo && <img src={company.logo} alt="" className="size-16 rounded-full object-cover" />}
    <div className="min-w-0 flex-1"><p className="font-display text-xl font-black leading-tight">{company.name}</p><p className="text-xs text-black/60">{[company.cnpj && `CNPJ ${company.cnpj}`, company.whatsapp, company.email].filter(Boolean).join(' · ')}</p></div>
    <div className="text-right"><h1 className="font-display text-2xl font-black text-gaucho-green">{title}</h1>{subtitle && <p className="text-xs font-bold text-black/60">{subtitle}</p>}</div>
  </header>;
}

function Facts({ items }: { items: Array<[string, ReactNode]> }) {
  return <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">{items.map(([label, value]) => <div key={label} className="min-w-0 border-b border-black/10 pb-1.5"><dt className="text-[11px] font-bold uppercase tracking-wider text-black/50">{label}</dt><dd className="break-words">{value || '—'}</dd></div>)}</dl>;
}

function Qr({ value }: { value: string }) {
  const [src, setSrc] = useState('');
  useEffect(() => { QRCode.toDataURL(value, { width: 220, margin: 1 }).then(setSrc).catch(() => setSrc('')); }, [value]);
  return src ? <img src={src} alt={`QR da matrícula ${value}`} className="size-28" /> : <span className="block size-28 bg-black/5" />;
}

const Signatures = ({ left, right }: { left: string; right: string }) => <div className="mt-14 grid grid-cols-2 gap-10 text-center text-xs">{[left, right].map(label => <div key={label}><span className="block border-t border-black/60 pt-1.5">{label}</span></div>)}</div>;

function personFacts(data: LocalData, enrollment: Enrollment): Array<[string, ReactNode]> {
  const person = enrollment.participant;
  const student = data.students?.find(item => item.id === enrollment.studentId);
  const address = [[person.address, person.number].filter(Boolean).join(', '), person.complement, person.neighborhood, [person.city, person.state].filter(Boolean).join('/'), person.cep && `CEP ${formatCep(person.cep)}`].filter(Boolean).join(' · ');
  return [['Nome', <b key="n">{person.name}</b>], ['CPF', formatCpf(person.cpf)], ['Nascimento', student?.birthDate ? student.birthDate.split('-').reverse().join('/') : ''], ['WhatsApp', person.phone ? formatPhone(person.phone) : ''], ['E-mail', person.email], ['Endereço', address], ['Par', person.partner], ['Padrinhos', [person.sponsorOne, person.sponsorTwo].filter(Boolean).join(' e ')]];
}

function fichaPages(data: LocalData, id: string) {
  const enrollment = data.enrollments.find(item => item.id === id);
  if (!enrollment) return [];
  const group = data.groups.find(item => item.id === enrollment.groupId);
  const order = data.orders.find(item => item.id === enrollment.orderId);
  const details = group ? groupDetails(group) : undefined;
  return [<Sheet key={id}>
    <Letterhead data={data} title="Ficha de inscrição" subtitle={`Matrícula ${enrollment.qr}`} />
    <div className="flex items-start gap-6"><div className="min-w-0 flex-1"><h2 className="mb-3 font-display text-lg font-black">Aluno</h2><Facts items={personFacts(data, enrollment)} /></div><div className="grid justify-items-center gap-1 text-center"><Qr value={enrollment.qr} /><span className="font-mono text-[10px]">{enrollment.qr}</span><span className="text-[10px] text-black/60">Apresente na chamada</span></div></div>
    <h2 className="mb-3 mt-6 font-display text-lg font-black">Turma</h2>
    <Facts items={[['Curso', <b key="t">{group?.title}</b>], ['Cidade', group?.city], ['Local', [group?.place, details?.address].filter(Boolean).join(' · ')], ['Dia e horário', [details?.weekday, details?.time].filter(Boolean).join(' às ')], ['Primeira aula', dayTime(group?.lessons[0]?.date)], ['Aulas', String(group?.lessons.length ?? '')], ['Professor(a)', details?.teacher], ['Inscrição em', `${day(enrollment.joinedAt)}${enrollment.lateSignup ? ' · fora do prazo, liberada pela equipe' : ''}`]]} />
    <h2 className="mb-3 mt-6 font-display text-lg font-black">Pagamento</h2>
    <Facts items={[['Pedido', order ? orderCode(order.id) : ''], ['Valor', order ? brl(order.total / (order.participants?.length || 1)) : ''], ['Forma', paymentLabel(order)], ['Pago em', day(order?.paidAt)]]} />
    <p className="mt-6 text-xs leading-relaxed text-black/70">Declaro que as informações acima são verdadeiras e que conheço as regras da turma, inclusive o termo de compromisso de ingressos e frequência.</p>
    <Signatures left={enrollment.participant.name} right="Coração Gaúcho" />
  </Sheet>];
}

function receiptPages(data: LocalData, id: number) {
  const order = data.orders.find(item => item.id === id);
  if (!order || order.status !== 'PAGO') return [];
  const company = mergeCompany(data.company);
  const account = data.accounts.find(item => item.id === order.accountId);
  const payer = account?.profile.name ?? order.participants?.[0]?.name ?? 'Cliente';
  const cpf = account?.profile.cpf ?? order.participants?.[0]?.cpf ?? '';
  return [<Sheet key={id}>
    <Letterhead data={data} title="Recibo" subtitle={orderCode(order.id)} />
    <p className="text-base leading-relaxed">Recebemos de <b>{payer}</b>{cpf ? <>, CPF {formatCpf(cpf)},</> : ''} a importância de <b>{brl(order.total)}</b>, referente a:</p>
    <table className="mt-5 w-full text-sm"><thead className="border-b-2 border-black/70 text-left text-[11px] uppercase tracking-wider"><tr><th className="py-2">Item</th><th className="py-2 text-center">Qtd.</th><th className="py-2 text-right">Valor</th></tr></thead>
      <tbody className="divide-y divide-black/10">{order.items.map(item => <tr key={item.key ?? item.name}><td className="py-2">{item.name}{order.participants && <span className="block text-xs text-black/60">{order.participants.map(person => person.name).join(', ')}</span>}</td><td className="py-2 text-center">{item.quantity}</td><td className="py-2 text-right tabular-nums">{brl(item.total)}</td></tr>)}</tbody>
      <tfoot><tr className="border-t-2 border-black/70 font-bold"><td className="py-2" colSpan={2}>Total</td><td className="py-2 text-right tabular-nums">{brl(order.total)}</td></tr></tfoot></table>
    <div className="mt-6"><Facts items={[['Forma de pagamento', paymentLabel(order)], ['Data do pagamento', dayTime(order.paidAt)], ['Emitido por', order.createdBy ?? company.name], ['Código', orderCode(order.id)]]} /></div>
    <p className="mt-8 text-sm">{company.city || 'Florianópolis'}, {new Date(order.paidAt ?? order.createdAt).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo' })}.</p>
    <Signatures left={company.legalName || company.name} right="Recebido por" />
  </Sheet>];
}

function termPages(data: LocalData, id: string, groupId: number) {
  const term = data.terms.at(-1);
  if (!term) return [];
  const enrollments = id ? data.enrollments.filter(item => item.id === id) : data.enrollments.filter(item => item.groupId === groupId && item.status === 'ATIVA').sort((a, b) => a.participant.name.localeCompare(b.participant.name, 'pt-BR'));
  return enrollments.map(enrollment => { const group = data.groups.find(item => item.id === enrollment.groupId); const acceptance = currentAcceptance(data, enrollment); return <Sheet key={enrollment.id}>
    <Letterhead data={data} title="Termo de compromisso" subtitle={`Versão ${term.version} · ${group?.title ?? ''}`} />
    <Facts items={[['Aluno', <b key="n">{enrollment.participant.name}</b>], ['CPF', formatCpf(enrollment.participant.cpf)], ['Turma', group ? `${group.title} · ${group.city}` : ''], ['Matrícula', enrollment.qr]]} />
    <div className="mt-6 whitespace-pre-line text-sm leading-relaxed">{term.text}</div>
    {acceptance && <p className="mt-6 rounded-lg bg-green-50 p-3 text-xs font-bold text-gaucho-green">Aceite registrado em {dayTime(acceptance.signedAt)} ({acceptance.channel === 'PAPEL' ? 'assinatura em papel' : 'aceite online'}).</p>}
    <p className="mt-8 text-sm">Local e data: ______________________________, ____/____/________</p>
    <Signatures left={enrollment.participant.name} right="Coração Gaúcho" />
  </Sheet>; });
}

function certificatePages(data: LocalData, id: string, groupId: number) {
  const template = certificateTemplateOf(data);
  const list = (data.certificates ?? []).filter(item => id ? item.id === id : item.groupId === groupId).sort((a, b) => a.kind.localeCompare(b.kind) || a.names[0].localeCompare(b.names[0], 'pt-BR'));
  return list.map(item => <div key={item.id} className="cg-landscape"><CertificateSheet template={template} kind={item.kind} names={item.names} code={item.code} text={certificateText(data, item)} /></div>);
}
