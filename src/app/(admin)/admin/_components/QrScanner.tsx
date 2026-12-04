'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { faCamera } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Feedback, Panel, primary, secondary } from '@/app/_shared/components/local/LocalUi';

function cameraError(cause: unknown) {
  const name = cause instanceof DOMException ? cause.name : '';
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'Permita o acesso à câmera no navegador ou use o campo de código.';
  if (name === 'NotFoundError' || name === 'NotReadableError') return 'A câmera está indisponível. Conecte uma câmera ou use o campo de código.';
  return 'Não foi possível iniciar a câmera. Tente novamente ou use o campo de código.';
}

export function QrScanner({ busy = false, onScan, prompt = 'Aponte a câmera para o QR apresentado.', children }: {
  busy?: boolean; onScan?: (code: string) => void; prompt?: string; children?: ReactNode;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const paused = useRef(false);
  const handler = useRef({ busy, onScan });
  const [enabled, setEnabled] = useState(false);
  const [status, setStatus] = useState<'starting' | 'reading' | 'paused'>('starting');
  const [error, setError] = useState('');

  useEffect(() => { handler.current = { busy, onScan }; }, [busy, onScan]);

  useEffect(() => {
    const preview = video.current;
    if (!enabled || !preview) return;
    let cancelled = false;
    let stream: MediaStream | undefined;
    let timer: number | undefined;

    async function startCamera(preview: HTMLVideoElement) {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('Para usar a câmera, abra o painel em HTTPS ou localhost. Você também pode digitar o código.');
        setEnabled(false);
        return;
      }

      try {
        const { default: decodeQr } = await import('jsqr');
        if (cancelled) return;
        stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' } } });
        if (cancelled) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d', { willReadFrequently: true });
        if (!context) throw new Error('Canvas indisponível.');
        stream.getVideoTracks().forEach(track => track.addEventListener('ended', () => {
          if (cancelled) return;
          setError('A câmera foi desconectada. Ative novamente ou use o campo de código.');
          setEnabled(false);
        }, { once: true }));
        preview.srcObject = stream;
        await preview.play();
        if (cancelled) return;
        preview.scrollIntoView({ block: 'nearest' });
        setStatus('reading');

        function readFrame() {
          if (cancelled) return;
          const { busy, onScan } = handler.current;
          if (onScan && !paused.current && !busy && preview.readyState >= 2 && preview.videoWidth && context) {
            const scale = Math.min(1, 800 / Math.max(preview.videoWidth, preview.videoHeight));
            const width = Math.max(1, Math.round(preview.videoWidth * scale));
            const height = Math.max(1, Math.round(preview.videoHeight * scale));
            if (canvas.width !== width || canvas.height !== height) {
              canvas.width = width;
              canvas.height = height;
            }
            context.drawImage(preview, 0, 0, width, height);
            const image = context.getImageData(0, 0, width, height);
            const code = decodeQr(image.data, width, height, { inversionAttempts: 'dontInvert' })?.data.trim();
            if (code) {
              paused.current = true;
              setStatus('paused');
              onScan(code);
            }
          }
          timer = window.setTimeout(readFrame, 150);
        }
        readFrame();
      } catch (cause) {
        if (cancelled) return;
        setError(cameraError(cause));
        setEnabled(false);
      }
    }

    void startCamera(preview);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      stream?.getTracks().forEach(track => track.stop());
      preview.srcObject = null;
    };
  }, [enabled]);

  return <Panel title="Leitura pela câmera">
    <Feedback error={error} />
    {children}
    {enabled
      ? <video ref={video} autoPlay playsInline muted aria-label="Visualização da câmera" className="aspect-video w-full scroll-my-20 rounded-xl bg-gaucho-night object-contain" />
      : <p className="text-sm text-[var(--muted)]">{prompt}</p>}
    {enabled ? <>
      <p role="status" className="text-sm text-[var(--muted)]">{status === 'starting' ? 'Aguardando a câmera…' : status === 'reading' ? 'Procurando um QR…' : 'QR lido. Retire o código antes da próxima leitura.'}</p>
      <div className="flex flex-wrap gap-2">
        {status === 'paused' && <button type="button" className={primary} disabled={busy} onClick={() => { paused.current = false; setStatus('reading'); }}>Ler próximo QR</button>}
        <button type="button" className={secondary} onClick={() => setEnabled(false)}>Desligar câmera</button>
      </div>
    </> : <button type="button" className={`${primary} min-h-11 gap-2`} disabled={!onScan} onClick={() => {
      paused.current = false;
      setError('');
      setStatus('starting');
      setEnabled(true);
    }}><FontAwesomeIcon icon={faCamera} aria-hidden="true" />Abrir câmera</button>}
  </Panel>;
}
