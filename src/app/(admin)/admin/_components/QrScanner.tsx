'use client';

import { useEffect, useRef, useState } from 'react';
import { secondary } from '@/app/_shared/components/local/LocalUi';

type Detector = { detect: (source: HTMLVideoElement) => Promise<Array<{ rawValue: string }>> };
declare global { interface Window { BarcodeDetector?: new (options: { formats: string[] }) => Detector } }

// Leitura pela câmera com a API nativa do navegador (Chrome/Android, Safari recente). Sem suporte, o campo de código continua funcionando.
export function QrScanner({ onCode }: { onCode: (code: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);
  const [error, setError] = useState('');
  const last = useRef({ code: '', at: 0 });
  const callback = useRef(onCode);
  callback.current = onCode;
  useEffect(() => {
    if (!active) return;
    let stream: MediaStream | undefined;
    let timer = 0;
    let stopped = false;
    (async () => {
      try {
        if (!window.BarcodeDetector) throw new Error('Este navegador não lê QR Code pela câmera. Use o campo de código ou um leitor USB.');
        const detector = new window.BarcodeDetector({ formats: ['qr_code', 'code_128'] });
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (stopped || !video.current) return;
        video.current.srcObject = stream;
        await video.current.play();
        const scan = async () => {
          if (stopped || !video.current) return;
          const [found] = await detector.detect(video.current).catch(() => []);
          const now = Date.now();
          if (found?.rawValue && (found.rawValue !== last.current.code || now - last.current.at > 4000)) {
            last.current = { code: found.rawValue, at: now };
            callback.current(found.rawValue);
          }
          timer = window.setTimeout(scan, 350);
        };
        void scan();
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : 'Não foi possível abrir a câmera.');
        setActive(false);
      }
    })();
    return () => { stopped = true; clearTimeout(timer); stream?.getTracks().forEach(track => track.stop()); };
  }, [active]);
  return <div className="grid gap-2">
    <button type="button" className={`${secondary} w-fit`} onClick={() => { setError(''); setActive(value => !value); }}>{active ? 'Fechar câmera' : 'Ler QR Code com a câmera'}</button>
    {active && <video ref={video} muted playsInline className="aspect-square w-full max-w-xs rounded-xl bg-black object-cover" aria-label="Câmera para leitura do QR Code" />}
    {error && <p role="alert" className="text-sm font-semibold text-red-800">{error}</p>}
  </div>;
}
