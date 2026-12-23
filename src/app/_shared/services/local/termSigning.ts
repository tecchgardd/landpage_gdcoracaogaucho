import { nowIso, requireAccount } from './accounts';
import { audit } from './audit';
import { command } from './command';
import { termHash, termValues } from './documents';
import { LocalError } from './mode';
import { readLocal, updateLocal } from './storage';
import type { Group, LocalData, SignedTerm } from './types';
import { deliveryPending, termGate } from './courseRules';
import { currentAcceptance, findGroup, grantsOf, maySign, ownEnrollment, reconcileQuotas, requireStaff } from './workflow';
import type { TermValues } from '../documents/templates';
import { queueTermConfirmation } from './termNotices';
import { onlyDigits } from '../../utils/validators';

// Assinatura eletrônica do Termo de Compromisso. As mesmas regras valem na demonstração (comando termos/aceitar)
// e no servidor (POST /api/termos/assinar, que ainda gera o PDF e guarda tudo em área privada).
// inPerson: a equipe coleta a assinatura na aula, no aparelho do painel (professor com Frequência ou equipe com Termos).
// mode ACEITE: aceite eletrônico pela Minha Conta, sem desenhar (a identidade é a sessão da conta do titular).
export type TermSignInput = { enrollmentId: string; version: number; contentHash: string; accepted: boolean; signature: string; inPerson?: boolean; mode?: 'ASSINATURA' | 'ACEITE'; read?: boolean };
export type PreparedSignature = { values: TermValues; contentHash: string; signedAt: string };

export const signatureLimit = 400_000;
// Assinatura: PNG em data URL (o quadro do navegador). O servidor ainda confere se há traço (server/signatureInk.ts).
export function signatureBytes(value: unknown) {
  const text = typeof value === 'string' ? value : '';
  const match = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(text);
  if (!match || text.length > signatureLimit) return null;
  const binary = atob(match[1]);
  const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  return bytes.length > 200 && png.every((byte, index) => bytes[index] === byte) ? bytes : null;
}

// Conferência do traço: o servidor registra a sua (server/signatureInk.ts, lê os pixels do PNG); na demonstração do
// navegador vale só o formato. validSignature é a regra única do recibo de entrega dos ingressos.
let inkCheck: ((bytes: Uint8Array) => boolean) | undefined;
export const setSignatureInkCheck = (check: (bytes: Uint8Array) => boolean) => { inkCheck = check; };
export function signatureProblem(value: unknown): string | undefined {
  if (typeof value === 'string' && value.length > signatureLimit) return 'A imagem da assinatura ficou grande demais. Limpe o quadro e assine de novo.';
  const bytes = signatureBytes(value);
  if (!bytes || (inkCheck && !inkCheck(bytes))) return 'A assinatura não foi reconhecida. Peça para assinar de novo no quadro antes de confirmar.';
  return undefined;
}
// Recibo já gravado com assinatura (leitura barata: o formato foi validado na gravação).
export const hasSignature = (value: unknown) => typeof value === 'string' && value.startsWith('data:image/png;base64,') && value.length > 300;

function check(data: LocalData, input: TermSignInput) {
  if (input?.inPerson === true) return checkInPerson(data, input);
  const account = requireAccount(data);
  const enrollment = ownEnrollment(data, String(input?.enrollmentId ?? ''));
  // O compromisso é individual, inclusive em casal: só o titular da inscrição assina (mesmo CPF da conta).
  if (onlyDigits(account.profile.cpf ?? '') !== onlyDigits(enrollment.participant.cpf ?? '')) throw new LocalError('O termo é individual: só o(a) aluno(a) desta inscrição pode assiná-lo, com a própria conta.', 403);
  const group = findGroup(data, enrollment.groupId);
  if (enrollment.status !== 'ATIVA') throw new LocalError('Esta inscrição não está ativa.', 409);
  if (!maySign(group, enrollment)) throw new LocalError('A assinatura online abre ao fim da primeira aula ou quando a equipe liberar.', 409);
  const term = data.terms.at(-1);
  if (!term) throw new LocalError('O termo ainda não foi publicado pela equipe.', 409);
  if (term.version !== Number(input.version)) throw new LocalError('Uma nova versão do termo foi publicada. Leia a versão atual antes de assinar.', 409, 'TERMO_ATUALIZADO');
  return { enrollment, group, term, actor: 'aluno' as const };
}

// Na aula, com a equipe presente: vale como o papel (não espera a 1ª aula encerrar), mas com assinatura e PDF.
function checkInPerson(data: LocalData, input: TermSignInput) {
  const actor = requireStaff(data, grantsOf(data).includes('termos') ? 'termos' : 'frequencia');
  const enrollment = data.enrollments.find(item => item.id === String(input.enrollmentId ?? ''));
  if (!enrollment) throw new LocalError('Inscrição não encontrada.', 404);
  if (enrollment.status !== 'ATIVA') throw new LocalError('Esta inscrição não está ativa.', 409);
  const group = findGroup(data, enrollment.groupId);
  const term = data.terms.at(-1);
  if (!term) throw new LocalError('Publique o termo antes de coletar assinaturas.', 409);
  if (term.version !== Number(input.version)) throw new LocalError('Uma nova versão do termo foi publicada. Abra o termo de novo antes de assinar.', 409, 'TERMO_ATUALIZADO');
  return { enrollment, group, term, actor };
}

// Antes de gravar (fora da trava): valida tudo e confere que o conteúdo é o mesmo que a pessoa leu.
export async function prepareTermSignature(data: LocalData, input: TermSignInput): Promise<PreparedSignature | { existing: SignedTerm | undefined }> {
  const { enrollment, group, term } = check(data, input);
  const existing = currentAcceptance(data, enrollment);
  if (existing) return { existing: existing.document };
  if (input.accepted !== true) throw new LocalError('Marque a declaração de que leu, compreendeu e concorda com o termo.', 400);
  if (input.mode === 'ACEITE') {
    if (input.inPerson) throw new LocalError('Na aula, use o aceite com código de segurança (Coletar aceite presencial).', 400);
    if (input.read !== true) throw new LocalError('Marque a declaração de que leu integralmente o termo.', 400);
  } else if (!signatureBytes(input.signature)) throw new LocalError('Faça a sua assinatura no quadro antes de confirmar.', 400);
  const { values, missing } = termValues(data, enrollment, group, term);
  if (missing.length) throw new LocalError(`Atualize seu cadastro em Minha conta › Perfil antes de assinar: falta ${missing.join(', ')}.`, 422, 'CADASTRO_INCOMPLETO');
  const contentHash = await termHash(values);
  if (contentHash !== input.contentHash) throw new LocalError('O termo mudou enquanto você lia (dados da turma ou do cadastro). Leia o documento atualizado e assine de novo.', 409, 'TERMO_ATUALIZADO');
  return { values, contentHash, signedAt: nowIso() };
}

// Dentro da trava: confere de novo (outra aba pode ter assinado) e registra o aceite. Repetir não duplica nada.
export function recordTermSignature(data: LocalData, input: TermSignInput, prepared: PreparedSignature, document: SignedTerm) {
  const { enrollment, group, term, actor } = check(data, input);
  const existing = currentAcceptance(data, enrollment);
  if (existing) return { created: false, document: existing.document, enrollment, term };
  if (JSON.stringify(termValues(data, enrollment, group, term).values) !== JSON.stringify(prepared.values)) throw new LocalError('O termo mudou enquanto você assinava. Leia o documento atualizado e assine de novo.', 409, 'TERMO_ATUALIZADO');
  const accepted = input.mode === 'ACEITE' && actor === 'aluno';
  enrollment.terms.push({ ...term, signer: prepared.values.student.name, signedAt: prepared.signedAt, ...(actor === 'aluno' ? { channel: 'ONLINE' as const } : { channel: 'PRESENCIAL' as const, registeredBy: data.staff?.name ?? actor }), method: accepted ? 'ACEITE' : 'ASSINATURA', ...(accepted ? { identity: 'SESSAO' as const } : {}), document });
  delete enrollment.termRefusal;
  for (const item of enrollment.termRequests ?? []) if (['CRIADA', 'ENVIADA', 'VISUALIZADA', 'FALHOU'].includes(item.status)) Object.assign(item, { status: 'REVOGADA', revokedAt: prepared.signedAt, revokedBy: 'sistema', reason: 'Termo formalizado' });
  audit(data, actor, accepted ? 'Termo aceito eletronicamente' : actor === 'aluno' ? 'Termo assinado' : 'Termo assinado na aula', enrollment.id, { after: `versão ${term.version} · ${document.code}${accepted ? ' · sessão da conta' : ''}` });
  queueTermConfirmation(data, enrollment, document.code);
  // Assinou depois da aula da cota: a elegibilidade é reavaliada na hora (sem duplicar a cota já entregue).
  reconcileQuotas(data);
  return { created: true, document, enrollment, term };
}

// Código de autenticação impresso no rodapé do termo.
export const termCode = () => { const hex = crypto.randomUUID().replaceAll('-', '').toUpperCase(); return `TC-${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}`; };

// Demonstração local: sem servidor, o snapshot e a imagem da assinatura ficam no próprio registro do aceite.
export const signTerm = command('termos/aceitar', async (input: TermSignInput) => {
  const prepared = await prepareTermSignature(readLocal(), input);
  if ('existing' in prepared) return prepared.existing?.code ?? '';
  const code = termCode();
  const document = input.mode === 'ACEITE' ? { code, contentHash: prepared.contentHash, snapshot: { ...prepared.values, code }, electronic: { identity: 'SESSAO' as const, at: prepared.signedAt } } : { code, contentHash: prepared.contentHash, snapshot: { ...prepared.values, code }, signature: input.signature };
  const result = await updateLocal(data => recordTermSignature(data, input, prepared, document));
  return result.document?.code ?? code;
});

// Painel: situação do termo na turma. "Aguardando atualização" = assinou uma versão anterior; "aptos" = cota já
// entregue ou pronta para sair; "com pendência" = já passou da aula da cota e ainda não pode receber os ingressos.
export function termOverview(data: LocalData, group: Group) {
  const students = data.enrollments.filter(item => item.groupId === group.id && item.status === 'ATIVA');
  const signed = students.filter(item => currentAcceptance(data, item));
  const outdated = students.filter(item => !currentAcceptance(data, item) && item.terms.length > 0);
  const apt = students.filter(item => item.quotaIssued || termGate(data, group, item, 'delivery') !== null);
  return { enrolled: students.length, signed: signed.length, pending: students.length - signed.length - outdated.length, outdated: outdated.length, apt: apt.length, blocked: students.filter(item => deliveryPending(data, item)).length };
}
