import type { Group, LocalData } from './types';

export const poster = '/assets/bg-hero.png';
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
    eventId: 100, quotaSize: 7, quotaLesson: 4, graduationLesson: 4, requireTerm: true, termLesson: 1, closingCardLesson: 9, deliveryRequiresAttendance: false,
    minimumAttendances: 0, absenceAlert: 3, minimumCertificateAttendances: 0, ceremony: 'Cerimônia de demonstração. Local a confirmar.'
  };
  const groups: Group[] = [
    { id: 201, slug: 'turma-palhoca', title: 'Dança gaúcha em Palhoça', city: 'Palhoça', place: 'Salão de dança', description: 'Aulas presenciais às quartas-feiras, às 20h. Você pode se inscrever sem par.', price: 30, capacity: 30, status: 'PUBLICADO', lessons: lessonsFrom(next(3), 10, 201), scheduleVersion: 1, rules,
      details: { schedule: '20h às 21h30', address: 'Endereço de demonstração, Palhoça/SC', professor: 'Professor de demonstração', professorEmail: 'professor@coracaogaucho.test' },
      closing: { place: 'Salão de dança', address: 'Endereço de demonstração, Palhoça/SC', description: 'Coquetel de encerramento da turma após a décima aula.', guidance: 'Data, cardápio e orientações a confirmar pela escola.' } },
    { id: 202, slug: 'turma-pinheira', title: 'Dança gaúcha na Pinheira', city: 'Pinheira', place: 'Salão de dança', description: 'Aulas presenciais às terças-feiras, às 20h. Você pode se inscrever sem par.', price: 30, capacity: 30, status: 'PUBLICADO', lessons: lessonsFrom(next(2), 10, 202), scheduleVersion: 1, rules: { ...rules },
      details: { schedule: '20h às 21h30', address: 'Endereço de demonstração, Pinheira/SC', professor: 'Outro professor', professorEmail: 'outro.professor@coracaogaucho.test' } }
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
    groups, events: [{ id: 100, slug: 'baile-coracao-gaucho', title: 'Baile do Coração Gaúcho', city: 'Palhoça', place: 'Salão de dança',
      description: 'Baile de integração do grupo. Os ingressos desta vitrine fazem parte da demonstração local.',
      price: 30, capacity: 120, date: eventDate.toISOString(), status: 'PUBLICADO' }],
    orders: [], enrollments: [], tickets: [], quotaRequests: [], notices: [], audit: [], incidents: [], devices: [], recovery: [],
    onlineAccess: [{ id: 'acesso-demo', courseId: trialCourse.id, code: 'CURSODEMO', completed: [] }],
    terms: [{ version: 1, at: now.toISOString(), text: 'Termo de demonstração. A turma prevê aulas presenciais e colaboração na distribuição de ingressos da formatura. Nesta simulação, vagas, preços, cotas e condições podem ser configurados. O aceite local serve apenas para testar o fluxo e não gera obrigação financeira.' }]
  };
}
