'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faDesktop, faMobileScreen, faRotateRight } from '@fortawesome/free-solid-svg-icons';
import type { CompanyProfile, SiteContent } from '@/app/_shared/services/site/siteContent';
import { sitePreviewMessage, sitePreviewReady } from '@/app/_shared/services/site/useSiteContent';
import { areaOfHost, sitePreviewPath } from '@/app/_shared/utils/hosts';

const devices = { desktop: { width: 1280, label: 'Computador', icon: faDesktop }, mobile: { width: 390, label: 'Celular', icon: faMobileScreen } } as const;
type Device = keyof typeof devices;
// Dentro da prévia, esconde o que atrapalha a leitura da página: abertura animada, aviso de cookies, pop-ups e o botão flutuante.
const quiet = '[role="status"][aria-label^="Carregando o site"],[aria-label="Aviso de cookies"],.cg-whatsapp-float,:has(> [aria-labelledby^="cta-title-"]),[aria-labelledby^="cta-title-"]{display:none!important}html{scroll-behavior:auto!important}';

// Prévia fiel de Configurações › Site: a própria landing num iframe, recebendo o rascunho a cada alteração.
export function LandingPreview({ content, company, anchor, dirty = false }: { content: SiteContent; company: CompanyProfile; anchor: string; dirty?: boolean }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [device, setDevice] = useState<Device>('desktop');
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [ready, setReady] = useState(false);
  const [reload, setReload] = useState(0);
  const viewport = devices[device].width;
  const scale = size.width ? Math.min(1, size.width / viewport) : 0;

  const send = useCallback(() => frame.current?.contentWindow?.postMessage({ type: sitePreviewMessage, content, company }, window.location.origin), [content, company]);
  const focus = useCallback(() => {
    const doc = frame.current?.contentDocument;
    if (!doc) return;
    const target = anchor ? doc.querySelector(anchor) : null;
    const top = target ? target.getBoundingClientRect().top + (doc.defaultView?.scrollY ?? 0) : 0;
    doc.defaultView?.scrollTo({ top: anchor === '#rodape' && target ? top : Math.max(0, top - 64) });
  }, [anchor]);

  useEffect(() => {
    const node = box.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const onMessage = (event: MessageEvent<{ type?: string }>) => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow || event.data?.type !== sitePreviewReady) return;
      const doc = frame.current?.contentDocument;
      if (doc && !doc.getElementById('cg-previa')) { const style = doc.createElement('style'); style.id = 'cg-previa'; style.textContent = quiet; doc.head.append(style); }
      send(); setReady(true);
      window.setTimeout(focus, 400);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [send, focus]);
  useEffect(() => { if (ready) send(); }, [ready, send]);
  useEffect(() => { if (!ready) return; const timer = window.setTimeout(focus, 150); return () => window.clearTimeout(timer); }, [ready, focus, device]);

  return <section aria-label="Prévia do site" className="grid min-w-0 gap-2">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">Prévia ao vivo{dirty && <span className="text-amber-800"> · com alterações não salvas</span>}</p>
      <div className="flex items-center gap-1">
        <div role="tablist" aria-label="Tamanho da tela" className="flex rounded-lg bg-[var(--soft)] p-1 text-xs font-bold">{(Object.keys(devices) as Device[]).map(key => <button key={key} type="button" role="tab" aria-selected={device === key} onClick={() => setDevice(key)} className={`inline-flex min-h-9 items-center gap-1.5 rounded-md px-3 ${device === key ? 'bg-[var(--surface)] shadow-sm' : 'text-[var(--muted)]'}`}><FontAwesomeIcon icon={devices[key].icon} aria-hidden="true" />{devices[key].label}</button>)}</div>
        <button type="button" aria-label="Recarregar prévia" title="Recarregar prévia" onClick={() => { setReady(false); setReload(value => value + 1); }} className="inline-flex size-9 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--soft)]"><FontAwesomeIcon icon={faRotateRight} aria-hidden="true" /></button>
      </div>
    </div>
    <div ref={box} className="relative h-[min(72vh,760px)] min-h-[420px] overflow-hidden rounded-2xl border border-[var(--line)] bg-gaucho-ink">
      {scale > 0 && <iframe key={reload} ref={frame} src={`${areaOfHost(window.location.host) === 'admin' ? sitePreviewPath : '/'}?previa=1`} title="Prévia da página inicial" tabIndex={-1}
        className="absolute left-1/2 top-0 origin-top border-0 bg-white transition-opacity" style={{ width: viewport, height: size.height / scale, transform: `translateX(-50%) scale(${scale})`, opacity: ready ? 1 : 0 }} />}
      {!ready && <p className="absolute inset-0 grid place-items-center text-sm font-semibold text-white/70">Carregando a prévia…</p>}
    </div>
  </section>;
}
