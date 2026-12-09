'use client';
import { usePathname, useSelectedLayoutSegments } from 'next/navigation';
import { createContext, useContext } from 'react';

// Caminho da rota interna (/loja/eventos/x, /admin/alunos), igual em qualquer domínio. No domínio da loja ou do
// painel, usePathname() devolve o caminho público (/eventos/x, /alunos), sem o prefixo que as regras de tela esperam.
const AppPathContext = createContext<string | null>(null);

function routePath(segments: string[]) {
  const parts = segments.filter((segment) => segment && !segment.startsWith('(') && !segment.startsWith('__'));
  return `/${parts.join('/')}`;
}

// Fica no layout raiz: ali useSelectedLayoutSegments() enxerga a rota inteira, depois do rewrite do proxy.
export function AppPathProvider({ children }: { children: React.ReactNode }) {
  const segments = useSelectedLayoutSegments();
  return <AppPathContext.Provider value={routePath(segments)}>{children}</AppPathContext.Provider>;
}

export function useAppPath() {
  const fromRoot = useContext(AppPathContext);
  const pathname = usePathname() ?? '/';
  return fromRoot ?? pathname;
}
