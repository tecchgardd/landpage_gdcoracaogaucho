import type { ReactNode } from 'react';

// Cartão das páginas de Configurações: cabeçalho com título e ações, corpo e rodapé com os botões de salvar.
export function SettingsCard({ title, subtitle, actions, footer, children, className = '', bodyClassName = '' }: { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode; footer?: ReactNode; children?: ReactNode; className?: string; bodyClassName?: string }) {
  return <section aria-label={typeof title === 'string' ? title : undefined} className={`min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--surface)] ${className}`}>
    <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
      <div className="min-w-0"><h2 className="font-display text-lg font-black">{title}</h2>{subtitle && <p className="mt-0.5 text-sm text-[var(--muted)]">{subtitle}</p>}</div>
      {actions}
    </header>
    {children !== undefined && <div className={`border-t border-[var(--line)] px-4 py-5 sm:px-6 ${bodyClassName}`}>{children}</div>}
    {footer && <footer className="flex flex-wrap items-center gap-3 border-t border-[var(--line)] px-4 py-3 sm:px-6">{footer}</footer>}
  </section>;
}
