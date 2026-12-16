'use client';

import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { faCopy, faKey } from '@fortawesome/free-solid-svg-icons';
import { useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { sendClientInvite, type InviteOutcome } from '@/app/_shared/services/account/clientInviteClient';
import { accessStatus, canClient, internalEmail } from '@/app/_shared/services/local/clients';
import { logMessage } from '@/app/_shared/services/local/course';
import type { Enrollment, LocalData } from '@/app/_shared/services/local/types';
import { whatsappNumber } from '@/app/_shared/services/local/welcome';
import { isValidEmail, onlyDigits } from '@/app/_shared/utils/validators';
import { small } from './CourseKit';

// Acesso à plataforma a partir da inscrição (RN01.02): gera o convite, que sai por e-mail, e devolve o link para a equipe
// repassar pelo WhatsApp. O aluno cria a própria senha no link; a equipe nunca vê nem define senha.
// O histórico de mensagens registra o envio sem o link: o token só existe no e-mail, no WhatsApp e nesta tela.
const moment = (iso: string) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

export function clientOfEnrollment(data: LocalData, enrollment: Enrollment) {
  const student = enrollment.studentId ? data.students?.find(item => item.id === enrollment.studentId) : undefined;
  const cpf = onlyDigits(enrollment.participant.cpf ?? '');
  return (student?.clientId ? data.accounts.find(item => item.id === student.clientId) : undefined)
    ?? (cpf.length === 11 ? data.accounts.find(item => item.profile.cpf === cpf) : undefined);
}

export function AccessInviteButton({ data, enrollment, phone }: { data: LocalData; enrollment: Enrollment; phone?: string }) {
  const action = useLocalAction();
  const [sent, setSent] = useState<InviteOutcome | null>(null);
  const [copied, setCopied] = useState(false);
  if (!canClient(data, 'acesso')) return null;
  const client = clientOfEnrollment(data, enrollment);
  const email = client?.profile.email ?? '';
  const status = client ? accessStatus(client) : undefined;
  const blocked = !client ? 'Aluno sem cadastro de cliente vinculado: vincule em Alunos ou Clientes.'
    : client.archived ? 'Cliente arquivado: reative o cadastro antes de liberar o acesso.'
    : status === 'DESATIVADO' ? 'Acesso desativado: reative em Clientes › Gerenciar acesso.'
    : internalEmail(email) || !isValidEmail(email) ? 'Cadastre um e-mail no aluno para liberar o acesso (o login é pelo e-mail ou CPF).'
    : '';
  const label = status === 'ATIVO' ? 'Enviar link para nova senha' : status === 'CONVITE_PENDENTE' || status === 'CONVITE_EXPIRADO' ? 'Reenviar acesso à plataforma' : 'Enviar acesso à plataforma';
  const number = whatsappNumber(phone || client?.profile.phone);
  const generate = () => { setCopied(false); void action.run(async () => setSent(await sendClientInvite(client!.id, { share: true }))); };
  const whatsappText = sent?.message ? sent.message.text.replace(/este e-mail/g, 'esta mensagem') : '';
  const shareWhatsapp = () => {
    if (!sent?.message || !number) return;
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(whatsappText)}`, '_blank', 'noopener,noreferrer');
    const logged = sent.link ? whatsappText.replace(sent.link, '[link de acesso individual]') : whatsappText;
    void action.run(() => logMessage({ enrollmentId: enrollment.id }, 'WHATSAPP', sent.message!.title, logged));
  };
  const copy = () => { if (sent?.link) void navigator.clipboard?.writeText(sent.link).then(() => setCopied(true), () => setCopied(false)); };

  return <>
    <button type="button" className={`${small} border-gaucho-green/60`} disabled={Boolean(blocked) || action.busy} title={blocked || 'Gera o link de acesso: o aluno cria a própria senha (vale 72 h)'} onClick={generate}>
      <FontAwesomeIcon icon={faKey} aria-hidden="true" />{label}
    </button>
    {blocked && <span className="text-xs text-[var(--muted)]">{blocked}</span>}
    {action.error && <span role="alert" className="text-xs font-bold text-red-700">{action.error}</span>}
    {sent && <div role="status" className="grid basis-full gap-2 rounded-xl border border-gaucho-green/30 bg-[var(--surface)] p-3 text-xs">
      <p className="font-semibold">{sent.delivered ? `Link de acesso enviado por e-mail para ${sent.email}.` : `O link foi gerado, mas o e-mail não saiu (${sent.error ?? 'falha no envio'}).`} Vale até {moment(sent.expiresAt)}. Um novo envio cancela este link.</p>
      {sent.link && <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={small} disabled={!number || action.busy} title={number ? 'Abre o WhatsApp com a mensagem e o link' : 'Sem WhatsApp cadastrado'} onClick={shareWhatsapp}><FontAwesomeIcon icon={faWhatsapp} aria-hidden="true" className="text-[#128c4a]" />Enviar pelo WhatsApp</button>
        <button type="button" className={small} onClick={copy}><FontAwesomeIcon icon={faCopy} aria-hidden="true" />{copied ? 'Link copiado' : 'Copiar link'}</button>
        <span className="text-[var(--muted)]">O aluno abre o link e cria a própria senha.</span>
      </div>}
    </div>}
  </>;
}
