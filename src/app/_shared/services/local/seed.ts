import type { Group, LocalData } from './types';

export const poster = '/assets/bg-hero.png';
const danceProgram = 'Você começa pelos passos básicos e aprende a acompanhar o compasso do seu par. Ao longo dos encontros, pratica vanera, xote, chamamé, bugio, marchinha, milonga e valsa. As aulas acolhem quem está começando. Venha com roupa confortável para dançar.';
const integrationDance = 'O baile de integração reúne a turma e seus convidados no salão. É a oportunidade de levar para a pista os passos das aulas e conhecer outros pares ao som dos ritmos gaúchos.';
const integrationProgram = '20h30 · abertura do salão\n21h · recepção e integração das turmas\n21h30 · baile com ritmos gaúchos\nDurante a noite, a equipe orienta quem está começando e apresenta os professores.';

// Atualiza apenas os exemplos originais de navegadores que já iniciaram a demonstração.
export function refreshSampleCopy(data: LocalData) {
  const demoAccess = data.onlineAccess.find(item => item.id === 'acesso-demo');
  if (demoAccess && !demoAccess.accountId) demoAccess.accountId = DEMO_ID;
  for (const group of data.groups) {
    if (group.program !== undefined) continue;
    const originalClass = (group.id === 201 && group.slug === 'turma-palhoca' && group.description === 'Aulas presenciais às quartas-feiras, às 20h. Você pode se inscrever sem par.')
      || (group.id === 202 && group.slug === 'turma-pinheira' && group.description === 'Aulas presenciais às terças-feiras, às 20h. Você pode se inscrever sem par.');
    if (originalClass) group.program = danceProgram;
  }
  const event = data.events.find(item => item.id === 100 && item.slug === 'baile-coracao-gaucho');
  if (event?.description === 'Baile de integração do grupo. Os ingressos desta vitrine fazem parte da demonstração local.') {
    event.description = integrationDance;
    event.program = integrationProgram;
  }
  if (event?.description === integrationDance && event.program === undefined) event.program = integrationProgram;
}
export const DEMO_ID = 'aluno-demonstracao';
export const trialCourse = {
  id: 'danca-online', slug: 'introducao-a-danca-gaucha', title: 'Introdução à dança gaúcha',
  subtitle: 'Primeiros passos para praticar em casa', image: poster, price: 89, durationMinutes: 12, maxDevices: 2,
  modules: [{ id: 'fundamentos', title: 'Fundamentos', lessons: [
    { id: 'primeiros-passos', title: 'Primeiros passos', durationMinutes: 6 },
    { id: 'ritmo-e-compasso', title: 'Ritmo e compasso', durationMinutes: 6 }
  ] }]
};
export const trialProduct = {
  id: 'camiseta-cg', slug: 'camiseta-coracao-gaucho', title: 'Camiseta Coração Gaúcho', category: 'Vestuário',
  description: 'Peça de demonstração da loja do grupo.', images: ['/assets/logo.jpg'], price: 65, available: 30,
  variants: ['P', 'M', 'G'].map(label => ({ id: label, label, available: 10 }))
};
export const trialAlbum = {
  id: 'memorias', slug: 'memorias-do-grupo', title: 'Memórias do grupo', coverImage: '/assets/Foto_sobre_1.jpg',
  description: 'Conheça um pouco da trajetória do Coração Gaúcho.',
  images: [{ id: 'foto-do-grupo', url: '/assets/Foto_sobre_1.jpg', alt: 'Professores do Coração Gaúcho' }]
};

export function lessonsFrom(date: string, count: number, groupId: number): Group['lessons'] {
  return Array.from({ length: count }, (_, index) => ({
    id: `${groupId}-${index + 1}`,
    date: new Date(new Date(date).getTime() + index * 7 * 86_400_000).toISOString(),
    status: 'AGENDADA'
  }));
}

export function seedLocalData(): LocalData {
  const now = new Date();
  const next = (day: number) => {
    const date = new Date(now);
    date.setUTCDate(date.getUTCDate() + ((day - date.getUTCDay() + 7) % 7 || 7));
    date.setUTCHours(23, 0, 0, 0);
    return date.toISOString();
  };
  const rules = {
    studentTicketsEnabled: true, eventId: 100, quotaSize: 7, quotaLesson: 4, graduationLesson: 4, requireTerm: true,
    minimumAttendances: 0, absenceAlert: 3, minimumCertificateAttendances: 0, ceremony: 'Cerimônia de demonstração. Local a confirmar.'
  };
  const groups: Group[] = [
    { id: 201, slug: 'turma-palhoca', title: 'Dança gaúcha em Palhoça', city: 'Palhoça', place: 'Salão de dança', description: 'Aulas presenciais às quartas-feiras, às 20h. Você pode se inscrever sem par.', price: 30, capacity: 30, status: 'PUBLICADO', lessons: lessonsFrom(next(3), 10, 201), scheduleVersion: 1, rules },
    { id: 202, slug: 'turma-pinheira', title: 'Dança gaúcha na Pinheira', city: 'Pinheira', place: 'Salão de dança', description: 'Aulas presenciais às terças-feiras, às 20h. Você pode se inscrever sem par.', price: 30, capacity: 30, status: 'PUBLICADO', lessons: lessonsFrom(next(2), 10, 202), scheduleVersion: 1, rules: { ...rules } }
  ];
  const eventDate = new Date(now.getTime() + 13 * 7 * 86_400_000);
  eventDate.setUTCHours(23, 30, 0, 0);
  return {
    version: 1, session: null, staff: null, carts: {},
    accounts: [{ id: DEMO_ID, profile: {
      userId: DEMO_ID, name: 'Aluna Demonstração', email: 'aluna@example.test', cpf: '52998224725', phone: '48999999999',
      birthDate: '1995-01-01', gender: 'NAO_INFORMADO', cep: '88130000', address: 'Rua de Exemplo',
      number: '10', complement: '', neighborhood: 'Centro', city: 'Palhoça', state: 'SC', complete: true
    } }],
    groups: groups.map(group => ({ ...group, program: danceProgram })), events: [{ id: 100, slug: 'baile-coracao-gaucho', title: 'Baile do Coração Gaúcho', city: 'Palhoça', place: 'Salão de dança',
      description: integrationDance,
      program: integrationProgram,
      price: 30, capacity: 120, date: eventDate.toISOString(), status: 'PUBLICADO' }],
    orders: [], enrollments: [], tickets: [], quotaRequests: [], notices: [], audit: [], incidents: [], devices: [], recovery: [],
    onlineAccess: [{ id: 'acesso-demo', accountId: DEMO_ID, courseId: trialCourse.id, code: 'CURSODEMO', completed: [] }],
    terms: [{ version: 1, at: now.toISOString(), text: 'Termo de demonstração. A turma prevê aulas presenciais e colaboração na distribuição de ingressos da formatura. Nesta simulação, vagas, preços, cotas e condições podem ser configurados. O aceite local serve apenas para testar o fluxo e não gera obrigação financeira.' }]
  };
}
