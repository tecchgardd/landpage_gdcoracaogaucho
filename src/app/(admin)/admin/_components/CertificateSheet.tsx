/* eslint-disable @next/next/no-img-element */
import type { CertificateTemplate } from '@/app/_shared/services/local/types';

// Folha do certificado em A4 deitado: arte de fundo, título, nome em destaque, texto, assinatura e código de conferência.
export function CertificateSheet({ template, names, text, code, kind }: { template: CertificateTemplate; names: string[]; text: string; code: string; kind: 'ALUNO' | 'PADRINHOS' }) {
  return <article className="cg-certificate relative mx-auto aspect-[297/210] w-full max-w-[1123px] overflow-hidden bg-white text-[#1d1a14] shadow-[0_12px_40px_rgba(0,0,0,.18)] print:shadow-none" style={{ containerType: 'inline-size' }}>
    {template.background ? <img src={template.background} alt="" className="absolute inset-0 size-full object-cover" /> : <div aria-hidden="true" className="absolute inset-[2.2cqw] rounded-[1cqw] border-[0.5cqw]" style={{ borderColor: template.accent }} />}
    <div className="relative flex h-full flex-col items-center justify-center px-[11cqw] text-center">
      <p className="font-label text-[1.6cqw] font-bold uppercase tracking-[0.35em]" style={{ color: template.accent }}>{kind === 'ALUNO' ? 'Grupo de Danças Coração Gaúcho' : 'Padrinhos de formatura'}</p>
      <h2 className="mt-[1.5cqw] font-display text-[4.6cqw] font-black leading-none">{template.title}</h2>
      <p className="mt-[3cqw] font-script text-[6.2cqw] leading-tight" style={{ color: template.accent }}>{names.join(' e ')}</p>
      <p className="mt-[2.4cqw] max-w-[70cqw] text-[1.9cqw] leading-relaxed">{text}</p>
      <div className="mt-[4cqw] grid justify-items-center">
        {template.signatureImage ? <img src={template.signatureImage} alt="" className="h-[6cqw] w-auto object-contain" /> : <span className="h-[6cqw]" />}
        <span className="mt-[0.4cqw] block w-[26cqw] border-t border-current" />
        <b className="mt-[0.6cqw] text-[1.6cqw]">{template.signerName}</b>
        <span className="text-[1.3cqw] opacity-75">{template.signerRole}</span>
      </div>
      <p className="absolute bottom-[3cqw] right-[4cqw] font-mono text-[1.05cqw] opacity-70">Código {code}</p>
    </div>
  </article>;
}
