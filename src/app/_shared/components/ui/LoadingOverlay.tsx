'use client';

type LoadingOverlayProps = {
  label?: string;
  detail?: string;
};

/** Full-screen feedback for actions that must finish before the next state is shown. */
export function LoadingOverlay({ label = 'Processando…', detail = 'Aguarde um instante.' }: LoadingOverlayProps) {
  const isPayment = /pix|cartão|pagamento/i.test(`${label} ${detail}`);
  const steps = isPayment ? ['Validando os dados', 'Processando o pagamento', 'Confirmando o pedido'] : ['Validando as informações', 'Processando a solicitação', 'Finalizando com segurança'];
  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center bg-gaucho-ink/70 px-5 backdrop-blur-sm" role="status" aria-live="polite" aria-busy="true">
      <div className="w-full max-w-md rounded-3xl border border-white/20 bg-gaucho-paper p-7 shadow-2xl shadow-black/30 sm:p-8">
        <div className="flex items-center gap-4">
          <span aria-hidden="true" className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-4 border-gaucho-green/15 bg-gaucho-green/10">
            <span className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-gaucho-green" />
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-gaucho-green" />
          </span>
          <div>
            <p className="font-display text-xl font-black text-gaucho-ink">{isPayment ? 'Pagamento sendo processado' : label}</p>
            <p className="mt-1 text-sm text-gaucho-ink/60">{isPayment ? label : detail}</p>
          </div>
        </div>
        <div className="mt-7 space-y-3" aria-hidden="true">
          {steps.map((step, index) => <div key={step} className="flex items-center gap-3 text-sm font-semibold text-gaucho-ink/70">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gaucho-green/10 text-gaucho-green"><span className={`h-2 w-2 rounded-full bg-gaucho-green ${index === 1 ? 'animate-ping' : 'animate-pulse'}`} /></span>
            <span>{step}</span>
            {index === 1 && <span className="ml-auto text-xs font-bold text-gaucho-green">em andamento</span>}
          </div>)}
        </div>
        <div className="mt-7 h-1.5 overflow-hidden rounded-full bg-gaucho-green/10"><span className="block h-full w-2/3 animate-pulse rounded-full bg-gaucho-green" /></div>
        <p className="mt-3 text-center text-xs text-gaucho-ink/50">Não feche esta página enquanto concluímos a operação.</p>
      </div>
    </div>
  );
}
