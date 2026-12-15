'use client';

import { useEffect } from 'react';
import { serverDataMode } from '@/app/_shared/services/local/mode';

// Saída automática do painel (modo servidor): fechar a aba, o navegador ou sair da página manda um beacon e a sessão
// expira em 45 s no banco. Recarregar, voltar pelo histórico ou outra aba do painel ainda aberta chamam "manter" e a
// sessão segue. Ver leave() em services/server/authGateway.ts.
const post = (path: string) => fetch(`/api/auth/${path}`, { method: 'POST', credentials: 'same-origin', cache: 'no-store', keepalive: true }).catch(() => undefined);

export function StaffAutoLogout() {
  useEffect(() => {
    if (!serverDataMode) return;
    const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('cg-painel-saida');
    let last = 0;
    const stay = () => { last = Date.now(); void post('manter'); };
    const leave = () => {
      if (!navigator.sendBeacon?.('/api/auth/saida')) void post('saida');
      channel?.postMessage('saiu');
    };
    const back = () => { if (document.visibilityState === 'visible' && Date.now() - last > 30_000) stay(); };
    const shown = (event: PageTransitionEvent) => { if (event.persisted) stay(); };
    // O beacon da página anterior (recarregar) pode chegar depois: confirma de novo em seguida.
    stay();
    const again = window.setTimeout(stay, 5_000);
    if (channel) channel.onmessage = () => window.setTimeout(stay, 2_000);
    window.addEventListener('pagehide', leave);
    window.addEventListener('pageshow', shown);
    document.addEventListener('visibilitychange', back);
    return () => {
      clearTimeout(again);
      channel?.close();
      window.removeEventListener('pagehide', leave);
      window.removeEventListener('pageshow', shown);
      document.removeEventListener('visibilitychange', back);
    };
  }, []);
  return null;
}
