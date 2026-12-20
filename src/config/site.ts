export interface CategoryInfo {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  accent: string;
}

export const SITE = {
  name: 'Aprendemos Juntos',
  tagline:
    'Tecnologia prática, casa conectada, eletrodomésticos e mobilidade para quem quer comprar certo e aproveitar ao máximo.',
  description:
    'Portal oficial do canal Aprendemos Juntos (299,9K inscritos e 73,8M de views). Tutoriais de Smart TVs, celulares, Windows, casa inteligente, eletrodomésticos e reviews honestos em vídeo e texto.',
  url: 'https://aprendemosjuntos.net',
  locale: 'pt-BR',
  email: 'contato@aprendemosjuntos.net',
  whatsappDisplay: '(51) 99623-0693',
  whatsappNumber: '5551996230693',
  youtubeHandle: '@Aprendemos.Juntos',
  youtubeUrl: 'https://www.youtube.com/@Aprendemos.Juntos',
  youtubeChannelId: 'UCi7uJOATAjOsoi9UlTl_3DQ',
  instagramCanal: 'https://www.instagram.com/canalaprendemosjuntos/',
  instagramMateus: 'https://www.instagram.com/mateus_pelisser/',
  instagramDiego: 'https://www.instagram.com/diegomoralesnunes/',
  defaultAuthor: 'Mateus Pelisser',
  adsenseClient: '',
};

export const CATEGORIES: CategoryInfo[] = [
  {
    slug: 'smart-tvs',
    name: 'Smart TVs, TV Box & Casa Conectada',
    shortName: 'Smart TVs',
    description:
      'Guias de configuração, Mini LED, Samsung, LG, TCL, Google TV, Fire TV, câmeras Wi-Fi, Alexa e automação residencial.',
    accent: '#3b82f6',
  },
  {
    slug: 'windows-e-pc',
    name: 'Windows, Informática & Projetores',
    shortName: 'Windows & PC',
    description:
      'Tutoriais práticos para Windows 11, notebooks, periféricos, projetores, otimização de desempenho e produtividade.',
    accent: '#0ea5e9',
  },
  {
    slug: 'android-e-celulares',
    name: 'Smartphones, Conectividade & Automotivo',
    shortName: 'Celulares',
    description:
      'Celulares Android, planos de operadoras, Starlink, Wi-Fi, Android Auto, GPS e acessórios automotivos.',
    accent: '#10b981',
  },
  {
    slug: 'noticias-e-seguranca',
    name: 'Notícias & Segurança Digital',
    shortName: 'Notícias',
    description:
      'Novidades do setor de telecom, TV por assinatura, alertas de golpes virtuais e mudanças importantes em tecnologia.',
    accent: '#ef4444',
  },
  {
    slug: 'reviews-e-produtos',
    name: 'Reviews, Climatização & Guias de Compra',
    shortName: 'Reviews',
    description:
      'Análises sinceras, comparativos e listas de melhor custo-benefício em tablets, ar-condicionado Inverter, eletrônicos e eletrodomésticos.',
    accent: '#8b5cf6',
  },
  {
    slug: 'streaming-e-apps',
    name: 'Streaming & Aplicativos',
    shortName: 'Apps & Streaming',
    description:
      'YouTube TV, Primetime Channels, Netflix, Spotify, Google Drive, inteligência artificial e serviços digitais.',
    accent: '#f59e0b',
  },
];

export const CATEGORY_MAP: Record<string, CategoryInfo> = Object.fromEntries(
  CATEGORIES.map((c) => [c.slug, c])
);

/**
 * Mídia Kit Oficial 2026 / 2027 — Dados verificados via YouTube Studio & YouTube Data API v3
 * Atualizado em 19/12/2026. Edite aqui sempre que quiser atualizar os números do portal.
 */
export const MEDIA_KIT = {
  edition: 'Mídia Kit Oficial · Parcerias & Publicidade · 2026 / 2027',
  updatedAt: '19/12/2026',
  dataSource: 'Dados verificados via YouTube Studio & YouTube Data API v3',
  periodLabel: '21/11 a 18/12/2026',
  headline: 'Onde a decisão',
  headlineAccent: 'de compra acontece.',
  subheadline:
    'Tecnologia prática, casa conectada, eletrodomésticos e mobilidade para uma audiência adulta, qualificada e de altíssima intenção no Brasil.',

  heroStats: [
    { value: '299,9K', label: 'Inscritos' },
    { value: '73,8M', label: 'Views Totais' },
    { value: '2,15M', label: 'Views / 28 dias' },
    { value: '1,58M', label: 'Likes' },
    { value: '96,9%', label: 'Público Brasil' },
  ],

  authority: {
    since: 'Desde dezembro de 2019',
    title: 'Mais que alcance: audiência pronta para decidir.',
    subtitle:
      'Um ecossistema consolidado há quase 7 anos que acompanha o consumidor desde a pesquisa até a instalação do produto.',
    cardTitle: 'Educação prática & reviews que geram confiança.',
    paragraphs: [
      'Desde dezembro de 2019, o Aprendemos Juntos simplifica tecnologia para quem quer comprar certo e aproveitar ao máximo seus equipamentos.',
      'Diferente de canais baseados em entretenimento passageiro, nossos vídeos respondem dúvidas reais de compra, configuração, comparativos lado a lado e testes práticos — conectando marcas diretamente a consumidores no fundo do funil.',
    ],
    miniStats: [
      { value: '3,15M h', label: 'Horas assistidas' },
      { value: '1.570', label: 'Conteúdos publicados' },
      { value: '8,92%', label: 'CTR histórico médio' },
    ],
    differentials: [
      {
        title: 'Tráfego Orgânico de Alta Intenção',
        badge: '92,9% Não Inscritos',
        description:
          '66,3% do público mensal são novos espectadores chegando via busca ativa por soluções, comparativos e análises — ideal para captação de novos clientes.',
      },
      {
        title: 'Efeito Evergreen de Longo Prazo',
        badge: 'Catálogo Vivo',
        description:
          'Sua campanha não desaparece em 48 horas. Vídeos de 2024 e início de 2026 seguem entregando de 26 mil a 52 mil visualizações mensais continuamente.',
      },
      {
        title: 'Presença Forte na Sala de Estar',
        badge: '39,5% em TV · 1,44x',
        description:
          'Quase 40% das horas assistidas acontecem em Smart TVs com taxa de covisualização de 1,44 — ampliando a visibilidade da marca em ambiente familiar.',
      },
    ],
  },

  scale: {
    title: 'Previsibilidade acima de 13 milhões de views/ano.',
    subtitle:
      'Performance consolidada dos últimos 28 dias (21/11 a 18/12/2026) e estabilidade histórica nos últimos 4 anos.',
    cards28d: [
      {
        kicker: 'Visualizações · 28 dias',
        value: '2,15M',
        detail: '1,02M visualizações intencionais · média de 36,6K/dia',
      },
      {
        kicker: 'Alcance Único · 28 dias',
        value: '1,23M',
        detail: '734,5K espectadores únicos mensais (1,39 views/pessoa)',
      },
      {
        kicker: 'Impressões · 28 dias',
        value: '7,37M',
        detail: 'CTR de 7,26% nos últimos 28d (468,3M histórico)',
      },
      {
        kicker: 'Tempo de Exibição · 28 dias',
        value: '67,8K h',
        detail: 'Duração média 3m27s · 75,8% continuam assistindo',
      },
    ],
    quickHighlights: [
      { value: '139.471', label: 'Views em 48 horas' },
      { value: '+3.585', label: 'Novos inscritos (28d)' },
      { value: '1,58M', label: 'Likes acumulados' },
    ],
    annualEvolution: [
      { year: '2020', value: 0.516, label: '516K' },
      { year: '2021', value: 4.89, label: '4,89M' },
      { year: '2022', value: 9.51, label: '9,51M' },
      { year: '2023', value: 13.8, label: '13,80M' },
      { year: '2024', value: 14.02, label: '14,02M' },
      { year: '2025', value: 13.59, label: '13,59M' },
      { year: '2026*', value: 13.46, label: '13,46M' },
    ],
    monthly2026: [
      { month: 'Jan', value: 1.42, label: '1,42M' },
      { month: 'Fev', value: 1.07, label: '1,07M' },
      { month: 'Mar', value: 1.32, label: '1,32M' },
      { month: 'Abr', value: 1.1, label: '1,10M' },
      { month: 'Mai', value: 1.2, label: '1,20M' },
      { month: 'Jun', value: 1.05, label: '1,05M' },
      { month: 'Jul', value: 1.24, label: '1,24M' },
      { month: 'Ago', value: 1.17, label: '1,17M' },
      { month: 'Set', value: 1.01, label: '1,01M' },
      { month: 'Out', value: 1.15, label: '1,15M' },
      { month: 'Nov', value: 1.05, label: '1,05M' },
      { month: 'Dez*', value: 0.69, label: '0,69M', partial: true },
    ],
  },

  demographics: {
    title: 'Público adulto, decisor e 96,9% brasileiro.',
    subtitle:
      'Recorte demográfico dos últimos 28 dias: 9 em cada 10 espectadores têm 25+ anos, concentrados na faixa de maior poder de compra.',
    gender: [
      { label: 'Masculino', pct: 84.8, color: '#2563eb' },
      { label: 'Feminino', pct: 15.1, color: '#38bdf8' },
      { label: 'Especificado', pct: 0.1, color: '#64748b' },
    ],
    ageGroups: [
      { range: '13–17', pct: 4.4, core: false },
      { range: '18–24', pct: 5.4, core: false },
      { range: '25–34', pct: 19.1, core: true },
      { range: '35–44', pct: 23.0, core: true },
      { range: '45–54', pct: 20.6, core: true },
      { range: '55–64', pct: 14.7, core: false },
      { range: '65+', pct: 12.6, core: false },
    ],
    geo: [
      { country: 'Brasil', pct: 96.9 },
      { country: 'Portugal', pct: 1.2 },
      { country: 'EUA · Angola · Moçambique', pct: 0.5 },
    ],
    behavior: [
      { label: 'Novos (455,5K)', pct: 66.3, color: '#2563eb' },
      { label: 'Casuais (207,0K)', pct: 29.7, color: '#38bdf8' },
      { label: 'Frequentes (27,9K)', pct: 4.0, color: '#a855f7' },
    ],
  },

  devices: {
    title: 'No bolso na hora do clique. Na TV na hora da decisão.',
    subtitle:
      'Combinação rara entre consumo mobile (48,6%) e tela grande em casa (39,5% em TV), com atenção concentrada no horário nobre.',
    breakdown: [
      { label: 'Celular (Mobile)', pct: 48.6, color: '#2563eb' },
      { label: 'Smart TV', pct: 39.5, color: '#38bdf8' },
      { label: 'Computador', pct: 10.6, color: '#818cf8' },
      { label: 'Tablet', pct: 1.2, color: '#64748b' },
    ],
    engagement: [
      { value: '75,8%', label: 'Continuam assistindo (28d)' },
      { value: '84,7%', label: 'Retenção média em Shorts' },
      { value: '3m27s', label: 'Tempo médio / view (28d)' },
    ],
    // 0 = baixa, 1 = média, 2 = pico (Dom, Seg, Ter, Qua, Qui, Sex, Sáb)
    heatmapDays: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
    heatmapRows: [
      { slot: '00h–07h', levels: [0, 0, 0, 0, 0, 0, 0] },
      { slot: '08h–11h', levels: [1, 1, 1, 1, 1, 1, 1] },
      { slot: '12h–15h', levels: [2, 1, 1, 1, 1, 1, 2] },
      { slot: '16h–18h', levels: [2, 1, 1, 1, 1, 1, 2] },
      { slot: '19h–21h', levels: [2, 2, 2, 2, 2, 2, 2] },
      { slot: '22h–23h', levels: [1, 1, 1, 1, 1, 1, 1] },
    ],
  },

  verticals: [
    {
      title: 'Smartphones, Apps & Conectividade',
      examples: 'Celulares, Starlink, operadoras, apps e Wi-Fi',
      views: '31,6M views',
      videos: '473 vídeos',
      pct: 100,
    },
    {
      title: 'Smart TVs, TV Box & Streaming',
      examples: 'Samsung, LG, TCL, Google TV, Fire TV, streaming',
      views: '31,4M views',
      videos: '589 vídeos',
      pct: 99,
    },
    {
      title: 'Informática, Windows & Projetores',
      examples: 'Notebooks, periféricos, Windows e projetores',
      views: '10,8M views',
      videos: '131 vídeos',
      pct: 34,
    },
    {
      title: 'Automotivo, GPS & Android Auto',
      examples: 'Multimídias, Carlinkit, Waze, Maps e acessórios',
      views: '5,7M views',
      videos: '54 vídeos',
      pct: 18,
    },
    {
      title: 'Casa Inteligente, Câmeras & Alexa',
      examples: 'Câmeras Wi-Fi, Echo Dot, automação residencial',
      views: '4,7M views',
      videos: '39 vídeos',
      pct: 15,
    },
    {
      title: 'Climatização & Eletrodomésticos',
      examples: 'Ar-condicionado Inverter, Midea, testes práticos',
      views: '3,0M views',
      videos: '34 vídeos',
      pct: 10,
    },
  ],

  brandFits: [
    {
      title: 'Eletrônicos & Linha Branca',
      description: 'Smart TVs, ar-condicionado, projetores, eletroportáteis e áudio.',
    },
    {
      title: 'Casa Inteligente & Segurança',
      description: 'Câmeras Wi-Fi, fechaduras digitais, Alexa, iluminação e automação.',
    },
    {
      title: 'Conectividade, Telecom & Apps',
      description: 'Operadoras, roteadores Mesh, streaming, fintechs e apps de mobilidade.',
    },
    {
      title: 'E-commerce & Marketplaces',
      description: 'Campanhas de performance, cupons e datas sazonais (Amazon, ML, Magalu).',
    },
    {
      title: 'Tecnologia Automotiva',
      description: 'Multimídias, adaptadores CarPlay/Android Auto e acessórios.',
    },
  ],

  cases: [
    {
      tag: 'Evergreen · Casa Inteligente',
      title: 'Câmera de Segurança com App ICSEE — Guia Completo',
      metricPrimary: '1,36M views totais',
      metricSecondary: '43,6K só nos últimos 28d',
      youtubeId: '35zbP5dzn0E',
    },
    {
      tag: 'Conectividade · Tendência',
      title: 'Starlink na Vivo — Como Ativar o Vivo Satélite',
      metricPrimary: '472K views totais',
      metricSecondary: 'CTR 10,6% (28d)',
      youtubeId: 'uOk45hStsSM',
    },
    {
      tag: 'Smart Home · Alexa',
      title: 'Alexa Echo Dot 5 — Configuração Passo a Passo',
      metricPrimary: '385K views totais',
      metricSecondary: '26,2K nos últimos 28d',
      youtubeId: 'KFPc6xPHVbk',
    },
    {
      tag: 'Automotivo · Android Auto',
      title: 'YouTube no Android Auto — Tutorial Completo',
      metricPrimary: '322K views totais',
      metricSecondary: 'CTR 12,8% · +190 inscr. (28d)',
      youtubeId: 'E7hy0rKcVjg',
    },
    {
      tag: 'Alcance Rápido · Streaming',
      title: 'O Fim da TV por Assinatura: Claro Desliga Satélite',
      metricPrimary: '262,5K em 16 dias',
      metricSecondary: '+240 inscritos (28d)',
      youtubeId: 'pjXWfpS4WuQ',
    },
    {
      tag: 'Review Técnico · Climatização',
      title: 'Ar-Condicionado Midea AI EcoMaster — Guia & Análise',
      metricPrimary: '261,2K views totais',
      metricSecondary: '6m51s retenção · CTR 9,98%',
      youtubeId: 'mPO5oE2wpFI',
    },
  ],

  casesSummary: [
    '4 vídeos acima de 1 milhão de views no catálogo histórico (até 1,39M views por vídeo)',
    '1,16M visualizações intencionais/mês de média em 2026',
    '112,8 mil comentários de dúvidas reais e pedidos de recomendação',
  ],

  pricing: [
    {
      badge: '8 a 12 min',
      title: 'Vídeo Dedicado',
      price: '$200',
      currency: 'USD',
      featured: true,
      description:
        'Conteúdo exclusivo de 8 a 12 minutos inteiramente dedicado ao produto, software ou serviço da marca. Contempla apresentação completa, demonstração prática de uso, configuração passo a passo, destaque dos principais benefícios, chamada para ação (CTA) ao longo do vídeo, além de link em destaque no topo da descrição e no comentário fixado.',
    },
    {
      badge: '30 seg',
      title: 'Inserção no Vídeo',
      price: '$100',
      currency: 'USD',
      featured: false,
      description:
        'Bloco publicitário integrado de 30 segundos inserido de forma orgânica durante um vídeo temático do canal. Apresenta os diferenciais essenciais da solução com chamada direta para conversão, acompanhado de link parametrizado no topo da descrição e no comentário fixado.',
    },
    {
      badge: '6 meses',
      title: 'Link na Descrição & Comentário Fixado',
      price: '$70',
      currency: 'USD',
      featured: false,
      description:
        'Inserção estratégica de link direto (com ou sem cupom de desconto) posicionado no topo da descrição e no comentário fixado em vídeo do canal pelo período garantido de 6 meses contínuos, aproveitando o tráfego orgânico de busca.',
    },
  ],

  barter: {
    badge: 'Permuta · Produtos físicos',
    thresholdLabel: 'Valor comercial acima de',
    thresholdValue: 'US$ 200',
    description:
      'No caso de envio de produtos físicos individuais ou combo de produtos físicos cujo valor comercial somado seja acima de US$ 200 (duzentos dólares), a parceria pode ser realizada integralmente no formato de permuta, mediante alinhamento prévio sobre a aderência do equipamento aos eixos temáticos do canal.',
    guidelines: [
      {
        title: 'Autenticidade e Didática',
        description:
          'Todas as integrações e análises mantêm o padrão editorial técnico, transparente e didático que construiu a credibilidade do canal junto aos mais de 299 mil inscritos.',
      },
      {
        title: 'Mensuração de Performance',
        description:
          'Suporte completo à utilização de links rastreáveis (UTM), páginas de destino dedicadas e cupons promocionais exclusivos para acompanhamento de cliques e vendas em tempo real.',
      },
      {
        title: 'Permanência Perpétua',
        description:
          'Vídeos dedicados e inserções permanecem publicados no acervo oficial do canal por tempo indeterminado, gerando resultados contínuos no longo prazo.',
      },
    ],
  },

  formats: [
    {
      number: '01 · DEDICADO',
      title: 'Vídeo Review / Guia Completo',
      description:
        'Análise prática aprofundada, demonstração real de uso, comparativo e CTA dedicado na descrição, comentário fixado e artigo SEO permanente em aprendemosjuntos.net.',
    },
    {
      number: '02 · INTEGRAÇÃO',
      title: 'Inserção Nativa (30s)',
      description:
        'Menção contextualizada dentro de vídeos de alta busca, com link rastreável, menção no portal e integração fluida à narrativa do canal.',
    },
    {
      number: '03 · VERTICAL',
      title: 'YouTube Shorts & Cortes',
      description:
        'Formato ágil para lançamentos, ofertas e demonstrações rápidas — apoiado em 84,7% de retenção média no canal e distribuição cruzada.',
    },
    {
      number: '04 · CAMPANHA',
      title: 'Projetos Especiais & Sazonais',
      description:
        'Pacotes sob medida para lançamentos, Black Friday, datas comerciais e ações contínuas em vídeo + portal com entrega de relatório.',
    },
  ],

  team: [
    {
      name: 'Mateus Pelisser',
      role: 'Apresentação, Roteiro e Estratégia Editorial',
      bio: 'Especialista em traduzir tecnologia complexa para uma linguagem direta, clara e acessível. Conduz os tutoriais, análises e parcerias comerciais do Aprendemos Juntos desde dezembro de 2019.',
      instagram: 'https://www.instagram.com/mateus_pelisser/',
      handle: '@mateus_pelisser',
    },
    {
      name: 'Diego Morales Nunes',
      role: 'Edição, Pós-Produção e Acabamento Audiovisual',
      bio: 'Responsável pelo ritmo visual, clareza didática na edição e qualidade de acabamento que sustentam a alta retenção do público do início ao fim dos vídeos.',
      instagram: 'https://www.instagram.com/diegomoralesnunes/',
      handle: '@diegomoralesnunes',
    },
  ],
};
