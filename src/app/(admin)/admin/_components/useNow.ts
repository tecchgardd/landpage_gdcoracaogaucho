import { useSyncExternalStore } from 'react';

// Relógio compartilhado (atualiza a cada minuto) para prazos e expirações sem chamar Date.now() no render.
let current = Date.now();
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) {
    current = Date.now();
    timer = setInterval(() => { current = Date.now(); for (const item of listeners) item(); }, 60_000);
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size && timer) { clearInterval(timer); timer = undefined; }
  };
}

export const useNow = () => useSyncExternalStore(subscribe, () => current, () => current);
