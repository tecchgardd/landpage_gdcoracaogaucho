'use client';

import Link from 'next/link';
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { faChevronDown, faEnvelope, faLockOpen, faMagnifyingGlass, faPrint } from '@fortawesome/free-solid-svg-icons';
import { Feedback, Field, inputStyle, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { deadlineLabel, signupLesson } from '@/app/_shared/services/local/catalog';
import { logMessage, type MessageTarget, type SendChannel } from '@/app/_shared/services/local/course';
import { serverDataMode } from '@/app/_shared/services/local/mode';
import { ApiError, publicApiPost } from '@/app/_shared/services/public/apiClient';
import { commandChanged } from '@/app/_shared/services/local/command';
import { releaseLateSignup } from '@/app/_shared/services/local/staffSession';
import type { Group } from '@/app/_shared/services/local/types';
import { whatsappNumber } from '@/app/_shared/services/local/welcome';
import { formatCpf, onlyDigits } from '@/app/_shared/utils/validators';
import { AdminDialog } from './AdminDialog';

export const card = 'rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-sm)]';
export const small = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[var(--line)] px-3 text-xs font-bold hover:border-gaucho-green focus-visible:outline focus-visible:outline-2 focus-visible:outline-gaucho-green disabled:pointer-events-none disabled:opacity-45';
export const menuItem = 'flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-semibold text-[var(--ink)] hover:bg-[var(--soft)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-gaucho-green disabled:pointer-events-none disabled:opacity-45';
export const menuLabel = (title: string, hint?: string) => <span className="min-w-0"><span className="block">{title}</span>{hint && <span className="block text-xs font-normal text-[var(--muted)]">{hint}</span>}</span>;
export const chip = 'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-bold';
export const tones = { ok: 'border-gaucho-green/30 bg-green-50 text-gaucho-green', warn: 'border-amber-300/60 bg-amber-50 text-amber-900', bad: 'border-red-300/60 bg-red-50 text-red-800', off: 'border-[var(--line)] bg-[var(--soft)] text-[var(--muted)]' } as const;
export const plain = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
export const formatPhone = (value: string) => { const d = onlyDigits(value).slice(0, 11); return d.length > 10 ? d.replace(/^(\d{2})(\d{5})(\d{0,4})$/, '($1) $2-$3') : d.length > 6 ? d.replace(/^(\d{2})(\d{4})(\d{0,4})$/, '($1) $2-$3') : d.length > 2 ? d.replace(/^(\d{2})(\d+)$/, '($1) $2') : d; };
export const formatCep = (value: string) => onlyDigits(value).slice(0, 8).replace(/^(\d{5})(\d)/, '$1-$2');
export const masks: Record<string, (value: string) => string> = { cpf: formatCpf, phone: formatPhone, cep: formatCep, state: value => value.replace(/[^a-z]/gi, '').slice(0, 2).toUpperCase() };
export const maskCpf = (cpf: string) => { const d = onlyDigits(cpf); return d.length === 11 ? `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**` : '—'; };
export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? '';
export const orderCode = (id: number) => `CG-${String(id).padStart(4, '0')}`;
export const docHref = (tipo: string, params: Record<string, string | number>) => `/admin/documentos?${new URLSearchParams({ tipo, ...Object.fromEntries(Object.entries(params).map(([key, value]) => [key, String(value)])) })}`;
export const siteUrl = () => typeof window === 'undefined' ? '' : window.location.origin;

export function Search({ value, onChange, label, placeholder }: { value: string; onChange: (value: string) => void; label: string; placeholder: string }) {
  return <label className="relative min-w-0 flex-1 basis-56"><span className="sr-only">{label}</span><FontAwesomeIcon icon={faMagnifyingGlass} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[var(--muted)]" /><input type="search" value={value} onChange={event => onChange(event.target.value)} placeholder={placeholder} className={`${inputStyle} pl-9`} /></label>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--soft)] px-4 py-6 text-center text-sm text-[var(--muted)]">{children}</p>;
}

export function Stat({ label, value, tone }: { label: string; value: ReactNode; tone?: keyof typeof tones }) {
  return <div className={`rounded-xl border px-3 py-2.5 ${tone ? tones[tone] : 'border-[var(--line)] bg-[var(--soft)]'}`}><dt className="text-[11px] font-bold uppercase tracking-wider opacity-75">{label}</dt><dd className="font-display text-2xl font-black tabular-nums">{value}</dd></div>;
}

export function PrintLink({ href, label, compact = false }: { href: string; label: string; compact?: boolean }) {
  return <Link href={href} target="_blank" rel="noopener" className={compact ? small : secondary} aria-label={compact ? label : undefined} title={label}><FontAwesomeIcon icon={faPrint} aria-hidden="true" className={compact ? '' : 'mr-2'} />{compact ? <span className="max-sm:sr-only">{label}</span> : label}</Link>;
}

export function SendButtons({ phone, email, title, text, target, compact = false, menu = false }: { phone?: string; email?: string; title: string; text: string; target: MessageTarget; compact?: boolean; menu?: boolean }) {
  const action = useLocalAction();
  const [emailStatus, setEmailStatus] = useState('');
  const number = whatsappNumber(phone);
  const send = (channel: SendChannel) => {
    setEmailStatus('');
    const hasTarget = Boolean(target.orderId || target.enrollmentId || target.clientId);
    if (channel === 'EMAIL' && serverDataMode && hasTarget) {
      void action.run(async () => {
        try {
          const { data } = await publicApiPost<{ data: { sent: true; registered: boolean } }>('/api/painel/email', { target, subject: title, text });
          if (data.registered) window.dispatchEvent(new Event(commandChanged));
          setEmailStatus(data.registered ? 'E-mail enviado.' : 'E-mail enviado. O histórico não foi atualizado.');
        } catch (caught) {
          if (!(caught instanceof ApiError) || caught.code !== 'EMAIL_NAO_CONFIGURADO') throw caught;
          window.location.href = `mailto:${email}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(text)}`;
          setEmailStatus('E-mail aberto no aplicativo do aparelho.');
        }
      });
      return;
    }
    const url = channel === 'WHATSAPP' ? `https://wa.me/${number}?text=${encodeURIComponent(text)}` : `mailto:${email}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(text)}`;
    if (channel === 'WHATSAPP') window.open(url, '_blank', 'noopener'); else window.location.href = url;
    if (hasTarget) void action.run(() => logMessage(target, channel, title, text), channel === 'WHATSAPP' ? 'Mensagem aberta no WhatsApp e registrada.' : 'E-mail aberto e registrado.');
  };
  const style = menu ? menuItem : compact ? `${small} w-10 !px-0` : secondary;
  if (menu) return <>
    <button type="button" className={style} disabled={!number || action.busy} onClick={() => send('WHATSAPP')} title={number ? undefined : 'Sem WhatsApp cadastrado'}><FontAwesomeIcon icon={faWhatsapp} aria-hidden="true" className="w-4 shrink-0 text-[#128c4a]" /><span className="min-w-0"><span className="block">Enviar por WhatsApp</span><span className="block truncate text-xs font-normal text-[var(--muted)]">{title}</span></span></button>
    <button type="button" className={style} disabled={!email || action.busy} onClick={() => send('EMAIL')} title={email ? undefined : 'Sem e-mail cadastrado'}><FontAwesomeIcon icon={faEnvelope} aria-hidden="true" className="w-4 shrink-0" /><span className="min-w-0"><span className="block">Enviar por e-mail</span><span className="block truncate text-xs font-normal text-[var(--muted)]">{title}</span></span></button>
    {action.error && <p role="alert" className="px-3 py-1 text-xs font-bold text-red-700">{action.error}</p>}
    {emailStatus && <p role="status" className="px-3 py-1 text-xs font-bold text-[var(--accent)]">{emailStatus}</p>}
  </>;
  return <span className={`inline-flex items-center gap-2 ${compact ? 'flex-nowrap' : 'flex-wrap'}`}>
    <button type="button" className={`${style} ${compact ? 'text-[#128c4a]' : ''}`} disabled={!number || action.busy} onClick={() => send('WHATSAPP')} aria-label={`WhatsApp: ${title}`} title={number ? `WhatsApp: ${title}` : 'Sem WhatsApp cadastrado'}><FontAwesomeIcon icon={faWhatsapp} aria-hidden="true" className={compact ? 'text-base' : 'mr-2'} />{!compact && 'WhatsApp'}</button>
    <button type="button" className={style} disabled={!email || action.busy} onClick={() => send('EMAIL')} aria-label={`E-mail: ${title}`} title={email ? `E-mail: ${title}` : 'Sem e-mail cadastrado'}><FontAwesomeIcon icon={faEnvelope} aria-hidden="true" className={compact ? 'text-base' : 'mr-2'} />{!compact && 'E-mail'}</button>
    {action.error && <span role="alert" className="text-xs font-bold text-red-700">{action.error}</span>}
    {emailStatus && <span role="status" className="text-xs font-bold text-[var(--accent)]">{emailStatus}</span>}
  </span>;
}

export function ReleaseDialog({ group, onClose, onReleased }: { group: Group; onClose: () => void; onReleased: (token: string) => void }) {
  const action = useLocalAction();
  const [password, setPassword] = useState('');
  const formId = 'liberar-inscricao';
  return <AdminDialog title="Liberar inscrição fora do prazo" subtitle={group.title} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button form={formId} className={primary} disabled={action.busy || !password}><FontAwesomeIcon icon={faLockOpen} className="mr-2" aria-hidden="true" />Confirmar e liberar</button></>}>
    <form id={formId} className="grid gap-4" onSubmit={event => { event.preventDefault(); void action.run(() => releaseLateSignup(group.id, password)).then(token => { if (token) onReleased(token); else setPassword(''); }); }}>
      <p className="text-sm text-[var(--ink-2)]">As inscrições foram até a {signupLesson(group)}ª aula, em {deadlineLabel(group)}. A liberação vale para <b>um aluno</b>, por 15 minutos, e fica registrada no histórico com o seu nome.</p>
      <Field label="Sua senha" type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} />
      <Feedback error={action.error} />
    </form>
  </AdminDialog>;
}

// Menu de ações da linha. Fica fora da tabela (portal, posição fixa) para não ser cortado pela rolagem horizontal.
export function ActionsMenu({ label, children }: { label: string; children: ReactNode }) {
  const [place, setPlace] = useState<CSSProperties | null>(null);
  const [host, setHost] = useState<Element | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  const close = useCallback((focus = false) => { setPlace(null); if (focus) trigger.current?.focus(); }, []);
  const open = () => {
    const rect = trigger.current!.getBoundingClientRect();
    setHost(trigger.current!.closest('.cg-adm') ?? document.body);
    // No celular a barra de navegação fixa ocupa a base da tela.
    const below = window.innerHeight - rect.bottom - (window.innerWidth < 720 ? 88 : 0);
    const right = Math.max(8, window.innerWidth - rect.right);
    setPlace(below < 300 && rect.top > below ? { right, bottom: window.innerHeight - rect.top + 6, maxHeight: rect.top - 16 } : { right, top: rect.bottom + 6, maxHeight: below - 16 });
  };
  useEffect(() => {
    if (!place) return;
    panel.current?.querySelector<HTMLElement>('a[href], button:not([disabled])')?.focus({ preventScroll: true });
    const inside = (target: EventTarget | null) => target instanceof Node && Boolean(panel.current?.contains(target) || trigger.current?.contains(target));
    const pointer = (event: PointerEvent) => { if (!inside(event.target)) close(); };
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') close(true); };
    const scroll = (event: Event) => { if (!inside(event.target)) close(); };
    const resize = () => close();
    document.addEventListener('pointerdown', pointer);
    document.addEventListener('keydown', key);
    window.addEventListener('scroll', scroll, true);
    window.addEventListener('resize', resize);
    return () => { document.removeEventListener('pointerdown', pointer); document.removeEventListener('keydown', key); window.removeEventListener('scroll', scroll, true); window.removeEventListener('resize', resize); };
  }, [place, close]);
  return <>
    <button ref={trigger} type="button" className={`${small} min-h-11 gap-2`} aria-label={label} aria-expanded={Boolean(place)} aria-controls={place ? id : undefined} onClick={() => place ? close() : open()}>Ações<FontAwesomeIcon icon={faChevronDown} aria-hidden="true" className={`text-[10px] transition-transform ${place ? 'rotate-180' : ''}`} /></button>
    {place && host && createPortal(<div ref={panel} id={id} style={{ position: 'fixed', ...place }} onClick={event => { if ((event.target as Element).closest('a[href], [data-fechar]')) close(); }} onBlur={event => { const next = event.relatedTarget; if (!(next instanceof Node && (panel.current?.contains(next) || trigger.current?.contains(next)))) close(); }}
      className="z-50 grid w-72 max-w-[calc(100vw-1rem)] gap-0.5 overflow-y-auto rounded-xl border border-[var(--line)] bg-[var(--surface)] p-1.5 text-left shadow-[var(--shadow)]">{children}</div>, host)}
  </>;
}
