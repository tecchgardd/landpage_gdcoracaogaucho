'use client';

import { useEffect, useState } from 'react';
import { serverDataMode } from '../../services/local/mode';
import type { MediaUsage as Usage } from '../../services/media/policy';
import { getMediaUsage } from '../../services/media/upload';

export function MediaUsage() {
  const [usage, setUsage] = useState<Usage>();
  const [error, setError] = useState('');
  useEffect(() => {
    if (!serverDataMode) return;
    let mounted = true;
    const refresh = () => { void getMediaUsage().then(value => { if (mounted) { setUsage(value); setError(''); } }).catch((caught: Error) => { if (mounted) setError(caught.message); }); };
    refresh();
    window.addEventListener('cg-media-changed', refresh);
    return () => { mounted = false; window.removeEventListener('cg-media-changed', refresh); };
  }, []);
  return <aside className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 text-sm" aria-label="Armazenamento de mídia"><b className="block">Fotos e vídeos</b><p className="mt-1 text-[var(--muted)]">Até 5 MB por arquivo. O limite de 1.000 arquivos é compartilhado entre o site e os cadastros dos painéis.</p>{usage?.configured && <p className="mt-2 font-semibold" role="status">{usage.used.toLocaleString('pt-BR')} de 1.000 vagas utilizadas{usage.pending ? ` · ${usage.pending} envio(s) em processamento` : ''}.</p>}{usage && !usage.configured && <p className="mt-2 text-gaucho-red">O envio de arquivos ainda não foi configurado.</p>}{!serverDataMode && <p className="mt-2 text-[var(--muted)]">O envio de arquivos exige o painel conectado ao servidor.</p>}{error && <p className="mt-2 text-gaucho-red" role="alert">{error}</p>}</aside>;
}
