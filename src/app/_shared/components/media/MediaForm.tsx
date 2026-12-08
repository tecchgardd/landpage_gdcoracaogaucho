'use client';

import { createContext, forwardRef, useCallback, useContext, useState, type FormHTMLAttributes } from 'react';

const UploadContext = createContext<(delta: number) => void>(() => undefined);
export const useUploadActivity = () => useContext(UploadContext);

export const MediaForm = forwardRef<HTMLFormElement, FormHTMLAttributes<HTMLFormElement>>(function MediaForm({ children, onSubmitCapture, ...props }, ref) {
  const [pending, setPending] = useState(0);
  const [warning, setWarning] = useState(false);
  const change = useCallback((delta: number) => { setPending(value => Math.max(0, value + delta)); if (delta < 0) setWarning(false); }, []);
  return <UploadContext.Provider value={change}><form {...props} ref={ref} onSubmitCapture={event => {
    if (pending) { event.preventDefault(); event.stopPropagation(); setWarning(true); return; }
    onSubmitCapture?.(event);
  }}>{children}{warning && <p role="alert" className="text-sm font-bold text-gaucho-red sm:col-span-full">Aguarde o envio dos arquivos terminar antes de salvar.</p>}</form></UploadContext.Provider>;
});
