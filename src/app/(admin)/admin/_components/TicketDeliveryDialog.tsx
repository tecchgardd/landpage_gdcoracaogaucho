'use client';

import { useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
import { SignaturePad, type SignaturePadHandle } from '@/app/_shared/components/documents/SignaturePad';
import { brl, Feedback, inputStyle, localDate, primary, secondary, useLocalAction } from '@/app/_shared/components/local/LocalUi';
import { conditionsOf, deliveryLesson, deliverTickets, termGate, ticketEvent } from '@/app/_shared/services/local/courseRules';
import type { Enrollment, Group, LocalData } from '@/app/_shared/services/local/types';
import { AdminDialog } from './AdminDialog';
import { receiptDeclaration } from './printTicketReceipt';

const muted = 'text-xs text-[var(--muted)]';

// Entrega individual dos ingressos: aula (com presença), quantidade do combinado aceito, números do bloco em papel
// (opcional) e a assinatura do recebimento. Sem assinatura nada é vinculado; o servidor recusa a segunda entrega.
export function TicketDeliveryDialog({ data, enrollment, group, onClose, onDone, method }: { data: LocalData; enrollment: Enrollment; group: Group; onClose: () => void; onDone: (text: string) => void; method?: 'manual' | 'site' }) {
  const action = useLocalAction();
  const conditions = enrollment.conditions ?? conditionsOf(data, group);
  const lessons = group.lessons.map((lesson, index) => ({ lesson, index })).filter(item => item.lesson.status !== 'AGENDADA');
  const target = group.lessons[deliveryLesson(group) - 1];
  const [lessonId, setLessonId] = useState((lessons.find(item => item.lesson.status === 'ABERTA') ?? lessons.find(item => item.lesson.id === target?.id) ?? lessons.at(-1))?.lesson.id ?? '');
  const [present, setPresent] = useState(true);
  const [quantity, setQuantity] = useState(String(conditions.delivery));
  const [paper, setPaper] = useState('');
  const [signer, setSigner] = useState(enrollment.participant.name);
  const [drawn, setDrawn] = useState(false);
  const [collecting, setCollecting] = useState(!method);
  const pad = useRef<SignaturePadHandle>(null);
  // Uma tentativa por abertura: reenviar (rede caiu, clique repetido) devolve o mesmo recibo, sem entregar de novo.
  const [requestId] = useState(() => crypto.randomUUID());
  const event = ticketEvent(data, group);
  const gate = termGate(data, group, enrollment, 'delivery');
  const confirm = () => void action.run(async () => {
    const result = await deliverTickets(enrollment.id, { lessonId: lessonId || undefined, markPresent: Boolean(lessonId) && present, quantity: Number(quantity), paper: paper.trim() || undefined, signer, signature: pad.current?.toDataUrl() ?? '', requestId });
    onDone(`${result.count} ingressos entregues${result.numbers ? ` (nº ${result.numbers})` : ''}${result.dueAt ? `, acerto até ${new Date(result.dueAt).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' })}` : ''}.`);
  });
  return <AdminDialog title="Entregar ingressos" subtitle={`${enrollment.participant.name}${event ? ` · ${event.title}` : ''}`} busy={action.busy} onClose={onClose}
    footer={<><button type="button" className={secondary} disabled={action.busy} onClick={onClose}>Cancelar</button><button type="button" className={secondary} disabled={action.busy} onClick={() => pad.current?.clear()}>Limpar quadro</button><button type="button" className={primary} disabled={action.busy || !drawn || gate === null || !event || (method === 'manual' && !paper.trim())} onClick={confirm}><FontAwesomeIcon icon={faCheck} className="mr-2" aria-hidden="true" />Confirmar entrega</button></>}>
    <div className="grid gap-3 text-sm">
      {!event && <p className="rounded-lg bg-red-50 p-3 text-red-800">A turma não tem o baile dos ingressos. Configure em Cadastro de turmas › Combinado de ingressos.</p>}
      {gate === null && <p className="flex gap-2 rounded-lg bg-amber-50 p-3 text-amber-900"><FontAwesomeIcon icon={faTriangleExclamation} className="mt-0.5" aria-hidden="true" />O termo de compromisso está pendente. Colete a assinatura do termo ou registre uma autorização excepcional na ficha do aluno antes de entregar.</p>}
      {gate && <p className="rounded-lg bg-amber-50 p-3 text-amber-900">Entrega com autorização excepcional: {gate.reason}. O termo continua pendente.</p>}
      <p className={muted}>Combinado aceito na inscrição: {conditions.delivery} ingressos para o compromisso de {enrollment.commitment ?? conditions.commitment}, {brl(conditions.ticketPrice)} cada, entrega na {conditions.deliveryLesson}ª aula.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {lessons.length ? <label className="grid gap-1.5 font-semibold">Aula da entrega<select className={inputStyle} value={lessonId} onChange={item => setLessonId(item.target.value)}>{lessons.map(({ lesson, index }) => <option key={lesson.id} value={lesson.id}>{index + 1}ª aula · {localDate(lesson.date)}{lesson.status === 'ABERTA' ? ' · aberta' : ''}</option>)}<option value="">Fora de aula</option></select></label> : <p>Nenhuma aula aberta ou encerrada ainda: a entrega fica sem aula.</p>}
        <label className="grid gap-1.5 font-semibold">Quantidade<input className={inputStyle} inputMode="numeric" value={quantity} onChange={item => setQuantity(item.target.value.replace(/\D/g, '').slice(0, 2))} /></label>
      </div>
      {lessonId && <label className="flex min-h-11 items-center gap-2"><input type="checkbox" className="size-4 accent-[#005b25]" checked={present} onChange={item => setPresent(item.target.checked)} />Registrar a presença do aluno nesta aula</label>}
      {method !== 'site' && <label className="grid gap-1.5 font-semibold">Números do bloco em papel{method === 'manual' ? ' (obrigatório)' : ' (opcional)'}<input className={inputStyle} value={paper} maxLength={200} placeholder="Ex.: 011-020" onChange={item => setPaper(item.target.value)} /><span className={`${muted} font-normal`}>{method === 'manual' ? 'Informe os números impressos no bloco, com a mesma quantidade da entrega.' : 'Vazio: a plataforma numera os ingressos na sequência do baile.'}</span></label>}
      {method && <div className="grid gap-3 border-t border-[var(--line)] pt-4"><h4 className="font-display text-lg font-bold">Recibo de entrega</h4><p className={muted}>Colete a assinatura do aluno para confirmar o recebimento. Este recibo é separado do termo de compromisso.</p>{!collecting && <button type="button" className={`${secondary} w-fit`} onClick={() => setCollecting(true)}>Coletar assinatura</button>}</div>}
      {collecting && <><label className="grid gap-1.5 font-semibold">Nome de quem recebe<input className={inputStyle} value={signer} maxLength={120} onChange={item => setSigner(item.target.value)} /></label>
        <p className={muted}>{receiptDeclaration}</p>
        <SignaturePad ref={pad} onChange={setDrawn} label="Quadro para a assinatura do recebimento dos ingressos" />
        <p className={muted} aria-live="polite">{drawn ? 'Assinatura pronta. Confira e confirme a entrega.' : 'Assine dentro do quadro com o dedo, a caneta ou o mouse. A entrega só é confirmada com a assinatura.'}</p></>}
      <Feedback error={action.error} />
    </div>
  </AdminDialog>;
}
