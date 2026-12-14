import { AccountShell } from '@/app/(areadoaluno)/(portal)/_components/account/AccountShell';
import { EnrollmentDetail } from '@/app/(areadoaluno)/(portal)/_components/account/EnrollmentDetail';
import { localDataMode } from '@/app/_shared/services/local/mode';
import { notFound } from 'next/navigation';

export default async function Page(props: { params: Promise<{ id: string; modulo?: string[] }> }) {
  const params = await props.params;
  if (!localDataMode || (params.modulo?.length ?? 0) > 1) notFound();
  const section = params.modulo?.[0] ?? 'ficha';
  const names: Record<string, string> = { ficha: 'Minha matrícula', termo: 'Termo de compromisso', documentos: 'Meus documentos', cota: 'Meus ingressos', formatura: 'Minha formatura', certificado: 'Certificado' };
  if (!names[section]) notFound();
  return <AccountShell title={names[section]}><EnrollmentDetail id={params.id} section={section} /></AccountShell>;
}
