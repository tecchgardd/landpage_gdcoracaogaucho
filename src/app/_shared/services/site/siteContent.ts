// Conteúdo editável da landing (Configurações › Site). Os valores abaixo são o texto original do site;
// o que a equipe salvar no painel substitui campo a campo, e o que ficar em branco volta ao original.
export type SiteContent = {
  hero: { eyebrow: string; title: string; script: string; text: string; highlight: string; poster: string; video: string };
  experiences: { script: string; title: string; dance: string; learn: string; wear: string };
  journey: { script: string; title: string; steps: Array<{ title: string; text: string }>; note: string };
  founders: { eyebrow: string; title: string; highlight: string; text: string; photo: string; photoAlt: string; signature: string; stats: Array<{ value: number; suffix: string; label: string }> };
  graduations: { script: string; title: string };
  contact: { script: string; title: string; text: string; chat: string[] };
  social: { script: string; instagramText: string; youtubeText: string };
  footer: { about: string };
};

export type CompanyProfile = {
  name: string; legalName: string; cnpj: string; email: string; whatsapp: string; hours: string;
  address: string; city: string; state: string; pixKey: string;
  instagramUrl: string; instagramHandle: string; youtubeUrl: string; youtubeHandle: string; logo: string;
  // Endereço do site impresso nos documentos oficiais (rodapé do termo).
  site: string;
};

export const defaultSiteContent: SiteContent = {
  hero: {
    eyebrow: 'Grupo de Danças • desde 2012', title: 'Tradição', script: 'que se dança',
    text: 'Há mais de 13 anos formando dançarinos, amizades e histórias.', highlight: 'Venha para o baile, entre numa turma ou comece hoje pelas aulas online.',
    poster: '/assets/bg-hero.png', video: '/videos/v1.mp4'
  },
  experiences: {
    script: 'e aí, tchê?', title: 'O que você quer viver?',
    dance: 'Ingresso pela loja, QR code direto na sua conta. É só chegar e dançar.',
    learn: 'No salão com a turma ou em casa no seu ritmo. Não precisa ter par nem experiência.',
    wear: 'Pilcha, acessórios e a camiseta oficial para levar o Coração Gaúcho com você.'
  },
  journey: {
    script: 'a jornada', title: 'Do primeiro passo\nà formatura.',
    steps: [
      { title: 'Inscrição', text: 'Taxa única, sem mensalidade. Não precisa ter par.' },
      { title: '10 aulas', text: 'Um encontro por semana, roupa confortável, no seu tempo.' },
      { title: 'Ritmos', text: 'Bugio, marchinha, vanera, chamamé, milonga, valsa e xote.' },
      { title: 'Formatura', text: 'O Baile de Formatura, com família e amigos na plateia.' }
    ],
    note: 'Prefere começar de casa?'
  },
  founders: {
    eyebrow: 'Quem conduz a roda', title: 'Mais que professores.', highlight: 'Família.',
    text: 'O professor Alan de Abreu conduz cada turma respeitando o tempo de cada aluno. Eliane transforma cada encontro num lugar leve, acolhedor e familiar. Juntos, mantêm viva a tradição gaúcha desde 2012.',
    photo: '/assets/Foto_sobre_1.jpg', photoAlt: 'Professor Alan de Abreu e Eliane dançando', signature: 'Alan & Eliane',
    stats: [{ value: 13, suffix: '+', label: 'anos de história' }, { value: 500, suffix: '+', label: 'alunos' }, { value: 100, suffix: '+', label: 'eventos' }, { value: 1000, suffix: '+', label: 'famílias' }]
  },
  graduations: { script: 'formaturas', title: 'Cada turma, uma noite\ninesquecível.' },
  contact: {
    script: 'dúvida?', title: 'Chama no WhatsApp.',
    text: 'Nosso assistente responde na hora, a qualquer hora, e encaminha você para a pessoa certa do grupo. Escolha um assunto:',
    chat: ['Bah, seja bem-vindo ao Coração Gaúcho! 💚❤️💛 Como posso te ajudar?', 'Quero aprender a dançar, mas não tenho par 😅', 'Sem problema nenhum! No curso não precisa de par. Já te passo as próximas turmas e te coloco em contato com a equipe do grupo pra fazer a inscrição.']
  },
  social: { script: 'siga o fandango', instagramText: 'Bastidores, bailes e as turmas em ação.', youtubeText: 'Apresentações completas e vídeos dos bailes.' },
  footer: { about: 'Tradição gaúcha, cultura e dança que conectam gerações desde 2012.' }
};

export const defaultCompany: CompanyProfile = {
  name: 'Grupo de Danças Coração Gaúcho', legalName: '', cnpj: '', email: 'contato@coracaogaucho.com.br', whatsapp: '554892210952',
  hours: 'Seg. a sex., 13h30–22h • Sáb., 8h–12h', address: '', city: 'Palhoça', state: 'SC', pixKey: '',
  instagramUrl: 'https://www.instagram.com/gdcoracaogaucho/', instagramHandle: '@gdcoracaogaucho',
  youtubeUrl: 'https://www.youtube.com/@nossoscaminhos_gdcoracaogaucho', youtubeHandle: 'Nossos Caminhos', logo: '/assets/logo.jpg',
  site: 'gdcoracaogaucho.com.br'
};

const filled = <T extends Record<string, unknown>>(base: T, saved?: Partial<T>): T => {
  const result = { ...base };
  for (const key of Object.keys(base) as Array<keyof T>) {
    const value = saved?.[key];
    const original = base[key];
    if (typeof original === 'string' && typeof value === 'string' && value.trim()) result[key] = value as T[keyof T];
    else if (typeof original === 'number' && typeof value === 'number' && Number.isFinite(value)) result[key] = value as T[keyof T];
    else if (Array.isArray(original) && Array.isArray(value) && value.length === original.length) result[key] = original.map((item, index) => {
      const savedItem = value[index];
      if (item && typeof item === 'object') return filled(item as Record<string, unknown>, savedItem && typeof savedItem === 'object' && !Array.isArray(savedItem) ? savedItem : undefined);
      return typeof savedItem === typeof item && (typeof savedItem !== 'string' || savedItem.trim()) ? savedItem : item;
    }) as T[keyof T];
  }
  return result;
};

export function mergeSiteContent(saved?: Partial<SiteContent>): SiteContent {
  const result = {} as SiteContent;
  for (const section of Object.keys(defaultSiteContent) as Array<keyof SiteContent>) (result as Record<string, unknown>)[section] = filled(defaultSiteContent[section] as Record<string, unknown>, saved?.[section] as Record<string, unknown> | undefined);
  return result;
}

export const mergeCompany = (saved?: Partial<CompanyProfile>) => filled(defaultCompany, saved);

// Telefone exibido: 554892210952 → +55 48 9221-0952.
export const formatWhatsapp = (digits: string) => { const d = digits.replace(/\D/g, ''); const m = d.match(/^(\d{2})(\d{2})(\d{4,5})(\d{4})$/); return m ? `+${m[1]} ${m[2]} ${m[3]}-${m[4]}` : d; };
export const isDataImage = (src: string) => src.startsWith('data:');
