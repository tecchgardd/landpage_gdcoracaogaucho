'use client';

import { useState } from 'react';
import { SignatureSteps, termDeclaration, TermViewer } from '@/app/_shared/components/documents/TermSignatureKit';
import { primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { termHash, termPreview } from '@/app/_shared/services/local/documents';
import { submitTermSignature } from '@/app/_shared/services/local/termClient';
import type { Enrollment, LocalData } from '@/app/_shared/services/local/types';
import { AdminDialog } from './AdminDialog';

// Assinatura na aula: o professor abre o termo no aparelho da equipe e o(a) aluno(a) lê, marca a declaração e assina.
// Grava como a assinatura online (PDF, assinatura e código), com o canal PRESENCIAL e quem coletou.
export function InPersonTermDialog({ data, enrollment, onClose }: { data: LocalData; enrollment: Enrollment; onClose: () => void }) {
  const [preview] = useState(() => termPreview(data, enrollment));
  const [step, setStep] = useState<'ler' | 'assinar' | 'feito'>('ler');
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState('');
  const [code, setCode] = useState('');
  const action = useLocalAction();
  const confirm = (signature: string) => void action.run(async () => {
    if (!preview) return;
    setError('');
    try {
      const result = await submitTermSignature({ enrollmentId: enrollment.id, version: preview.term.version, contentHash: await termHash(preview.values), accepted: checked, signature, inPerson: true });
      setCode(result.code); setStep('feito');
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Não foi possível registrar a assinatura.'); throw caught; }
  });
  const footer = step === 'ler' && preview ? <>
    <button type="button" className={secondary} onClick={onClose}>Cancelar</button>
    <button type="button" className={primary} disabled={!checked || preview.missing.length > 0} onClick={() => { setError(''); setStep('assinar'); }}>Aceitar e assinar</button>
  </> : step === 'feito' ? <button type="button" className={primary} onClick={onClose}>Concluir</button> : undefined;
  return <AdminDialog title="Assinatura do termo na aula" subtitle={enrollment.participant.name} wide busy={action.busy} onClose={onClose} footer={footer}>
    <div className="grid gap-4 rounded-xl bg-white p-3 text-gaucho-ink sm:p-4">
      {!preview ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-900">Publique o texto do termo em Configurações › Termo de compromisso antes de coletar assinaturas.</p>
        : step === 'feito' ? <p role="status" className="rounded-lg border border-gaucho-green/30 bg-gaucho-green/10 p-4 font-semibold text-gaucho-green">Termo assinado por {enrollment.participant.name}. Código <span className="font-mono">{code}</span>. O documento já aparece na Minha Conta do aluno e nos Termos.</p>
        : step === 'assinar' ? <SignatureSteps values={preview.values} busy={action.busy} error={error} onCancel={() => { setStep('ler'); setError(''); }} onConfirm={confirm} titleId="assinatura-aula-titulo" />
        : <>
          <p className="text-sm">Entregue o aparelho ao(à) aluno(a): ele(a) lê o termo, marca a declaração e assina com o dedo ou o mouse.</p>
          {preview.missing.length > 0 && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-900">Para assinar, complete o cadastro em Clientes: falta {preview.missing.join(', ')}.</p>}
          <TermViewer values={preview.values} doc={preview.document} />
          <label className="flex items-start gap-3 rounded-lg border border-gaucho-ink/15 p-3 text-sm font-semibold">
            <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-gaucho-green" checked={checked} onChange={event => setChecked(event.target.checked)} />
            <span>{termDeclaration}</span>
          </label>
          {!checked && preview.missing.length === 0 && <p className="text-xs text-gaucho-ink/70">Marque a declaração para abrir o quadro de assinatura.</p>}
        </>}
    </div>
  </AdminDialog>;
}
