export interface GuideFaq {
  q: string;
  a: string;
}

export interface GuideTableRow {
  col1: string;
  col2: string;
  col3: string;
}

export interface GuideSeoPage {
  slug: string;
  categoryId: 'smart-tvs' | 'ar-condicionado' | 'projetores' | 'tv-box' | 'casa-inteligente' | 'automotivo';
  shortTitle: string;
  subtitle: string;
  badge: string;
  icon: 'tv' | 'ac' | 'projector' | 'box' | 'cam' | 'car';
  seoTitle: string;
  seoDescription: string;
  h1: string;
  intro: string;
  ctaTitle: string;
  ctaDesc: string;
  ctaButton: string;
  guideHeading: string;
  guideIntro: string;
  tableHeaders: [string, string, string];
  tableRows: GuideTableRow[];
  tips: { title: string; text: string }[];
  faqs: GuideFaq[];
}

export const GUIDE_PAGES: GuideSeoPage[] = [
  {
    slug: 'smart-tv',
    categoryId: 'smart-tvs',
    shortTitle: 'Smart TVs',
    subtitle: '32" a 75" • LED, QLED, Mini LED e OLED',
    badge: 'Mais usado',
    icon: 'tv',
    seoTitle: 'Qual Smart TV Comprar em 2027? Teste Grátis e Descubra a Ideal',
    seoDescription:
      'Não sabe qual Smart TV comprar? Responda 4 perguntas sobre distância do sofá, luz da sala, jogos ou filmes e orçamento para ver o Top 3 com preços atualizados.',
    h1: 'Qual Smart TV comprar? Descubra o modelo ideal em 30 segundos',
    intro:
      'Responda 4 perguntas rápidas sobre o seu espaço, iluminação e orçamento para receber o Top 3 de Smart TVs recomendadas pelo canal Aprendemos Juntos — já com preço atualizado.',
    ctaTitle: 'Em dúvida de qual Smart TV comprar?',
    ctaDesc:
      'Responda 4 perguntas rápidas sobre tamanho da sala, iluminação e orçamento e veja o Top 3 ideal para você.',
    ctaButton: 'Descobrir minha Smart TV ideal →',
    guideHeading: 'Como escolher a Smart TV certa sem errar',
    guideIntro:
      'Antes de decidir pela promoção mais chamativa, três fatores determinam se você vai ficar satisfeito com a TV por anos: o tamanho proporcional à distância do sofá, a tecnologia do painel para a luz da sua sala e a taxa de atualização (Hz) se você joga videogame.',
    tableHeaders: ['Distância do sofá', 'Tamanho ideal', 'Perfil indicado'],
    tableRows: [
      { col1: 'Até 1,8 metro', col2: '32" a 43"', col3: 'Quartos compactos, cozinha ou escritório' },
      { col1: '1,8 m a 2,3 m', col2: '50 polegadas', col3: 'Salas pequenas ou quartos amplos em 4K' },
      { col1: '2,2 m a 3,0 m', col2: '55" a 58"', col3: 'Sala padrão — melhor equilíbrio de preço e imersão' },
      { col1: 'Acima de 3,0 m', col2: '65" ou 75"', col3: 'Salas grandes e experiência cinema em casa' },
    ],
    tips: [
      {
        title: 'LED 4K, QLED, Mini LED ou OLED?',
        text: 'TVs LED 4K resolvem bem o uso diário gastando menos. QLED/QNED entregam cores mais vivas e mais brilho. Mini LED é a campeã em salas bem claras com alto contraste, enquanto OLED oferece preto absoluto imbatível para cinema à noite.',
      },
      {
        title: '60Hz ou 120Hz / 144Hz?',
        text: 'Para TV aberta, YouTube, Netflix e novelas, 60Hz atende perfeitamente. Já para PlayStation 5, Xbox Series X/S ou PC gamer, procure modelos 120Hz/144Hz com VRR e HDMI 2.1.',
      },
      {
        title: 'Sistema operacional faz diferença',
        text: 'Google TV (TCL), Tizen (Samsung) e webOS (LG) rodam todos os grandes streamings do Brasil. O Google TV se destaca pela variedade de apps da Play Store; Tizen e webOS brilham pela praticidade no controle.',
      },
    ],
    faqs: [
      {
        q: 'Qual a melhor marca de Smart TV custo-benefício atualmente?',
        a: 'TCL, Samsung, LG e Hisense lideram o custo-benefício no Brasil. A TCL se destaca em QLED e Mini LED 144Hz agressivos no preço (como P7L e C6K), enquanto Samsung e LG oferecem ótimo equilíbrio em QLED, QNED e OLED.',
      },
      {
        q: 'Vale a pena pagar mais por uma TV Mini LED ou OLED?',
        a: 'Sim, se você assiste muitos filmes em HDR, joga em consoles da nova geração ou tem uma sala muito clara com janelas. Para assistir TV aberta e streaming casual, uma boa 4K LED ou QLED já entrega excelente resultado.',
      },
      {
        q: 'Qual o tamanho ideal de Smart TV para sala pequena?',
        a: 'Para distâncias entre 1,8m e 2,3m do sofá até o painel, 50 polegadas em resolução 4K costuma ser o ponto doce. Abaixo de 1,8m, 43 polegadas é mais confortável.',
      },
      {
        q: 'Os preços do Guia de Compra são atualizados?',
        a: 'Sim. Nosso sistema verifica automaticamente todos os dias os preços vigentes no Mercado Livre e na Amazon para evitar recomendações fora do seu orçamento.',
      },
    ],
  },
  {
    slug: 'ar-condicionado',
    categoryId: 'ar-condicionado',
    shortTitle: 'Ar-Condicionado',
    subtitle: '9.000 a 24.000 BTUs • Inverter e WindFree',
    badge: 'Economia',
    icon: 'ac',
    seoTitle: 'Qual Ar-Condicionado Inverter Comprar? Calcule BTUs e Veja o Top 3',
    seoDescription:
      'Descubra qual ar-condicionado Inverter escolher pelo tamanho do quarto ou sala, ciclo Só Frio ou Quente e Frio, WindFree e menor consumo de energia.',
    h1: 'Qual ar-condicionado inverter comprar? Calcule os BTUs e veja o ideal',
    intro:
      'Não sabe quantos BTUs precisa ou qual marca gasta menos energia? Responda 4 perguntas rápidas e receba o Top 3 de aparelhos Inverter recomendados pelo canal.',
    ctaTitle: 'Quer descobrir o ar-condicionado Inverter ideal?',
    ctaDesc:
      'Informe o tamanho do ambiente em m², se precisa de Quente/Frio e sua prioridade — calculamos os BTUs e o Top 3 na hora.',
    ctaButton: 'Calcular BTUs e ver Top 3 →',
    guideHeading: 'Como escolher ar-condicionado Inverter sem gastar demais na conta de luz',
    guideIntro:
      'Escolher a potência errada (BTUs de menos) faz o compressor trabalhar no máximo o tempo inteiro e dispara a conta de energia. Veja a referência prática por metragem do ambiente:',
    tableHeaders: ['Tamanho do ambiente', 'BTUs recomendados', 'Indicação típica'],
    tableRows: [
      { col1: 'Até 15 m²', col2: '9.000 BTUs', col3: 'Quartos pequenos e médios ou home office' },
      { col1: '15 m² a 22 m²', col2: '12.000 BTUs', col3: 'Suítes grandes, salas compactas ou quartos com sol da tarde' },
      { col1: '22 m² a 30 m²', col2: '18.000 BTUs', col3: 'Salas médias e ambientes com mais pessoas' },
      { col1: 'Acima de 30 m²', col2: '24.000 BTUs', col3: 'Salas amplas e ambientes integrados com cozinha' },
    ],
    tips: [
      {
        title: 'Olhe o índice IDRS na etiqueta do Inmetro',
        text: 'Mais importante que apenas "Selo A" é o número de IDRS: quanto maior o IDRS, menos energia o aparelho consome. Modelos como Midea AI Ecomaster, Samsung WindFree AI e LG Dual Inverter lideram em eficiência.',
      },
      {
        title: 'Sem vento direto (WindFree / Brisa Suave)',
        text: 'Se o aparelho fica apontado para a cama ou mesa de trabalho, tecnologias como Samsung WindFree e TCL BreezeIn espalham o ar por microfuros sem jato gelado direto no rosto.',
      },
      {
        title: 'Só Frio ou Quente e Frio?',
        text: 'Se você mora em regiões com inverno rigoroso (Sul e partes do Sudeste), a pequena diferença no modelo Quente/Frio compensa muito mais do que usar aquecedor elétrico portátil.',
      },
    ],
    faqs: [
      {
        q: 'Qual o ar-condicionado Inverter mais econômico atualmente?',
        a: 'Modelos com alto índice IDRS e modos de economia por inteligência artificial, como Midea AI Ecomaster, Samsung WindFree AI Pro, LG Dual Inverter e Daikin EcoSwing, estão entre os que menos consomem energia no Brasil.',
      },
      {
        q: 'Se bate muito sol no quarto à tarde, devo subir de 9.000 para 12.000 BTUs?',
        a: 'Sim. Em ambientes próximos de 14–15 m² com sol forte à tarde, eletrônicos ligados ou mais de duas pessoas, pular para 12.000 BTUs Inverter garante resfriamento mais rápido e menor esforço do compressor.',
      },
      {
        q: 'Ar-condicionado Inverter realmente economiza energia?',
        a: 'Sim. Diferente do modelo convencional (On/Off), o Inverter mantém o compressor em rotação baixa contínua sem picos de religamento, podendo economizar de 40% a mais de 60% na conta de luz.',
      },
      {
        q: 'Qual a marca mais silenciosa para dormir?',
        a: 'LG Dual Inverter, Daikin EcoSwing, Samsung WindFree e Midea AI Ecomaster possuem modo sono extremamente silencioso, ideais para quartos.',
      },
    ],
  },
  {
    slug: 'projetor',
    categoryId: 'projetores',
    shortTitle: 'Projetores',
    subtitle: 'Quarto, Cinema na Sala e Alto Brilho',
    badge: 'Cinema',
    icon: 'projector',
    seoTitle: 'Qual Projetor Comprar? Guia Interativo (Quarto, Sala e Alto Brilho)',
    seoDescription:
      'Descubra qual projetor comprar para substituir TV ou montar cinema no quarto. Compare modelos com Google TV oficial, brilho ANSI real e preço atualizado.',
    h1: 'Qual projetor comprar? Descubra o ideal para o seu ambiente',
    intro:
      'Quer montar um cinema de 100 polegadas sem gastar errado? Responda 4 perguntas sobre a luz do ambiente, sistema oficial e orçamento para ver o Top 3 testado pelo canal.',
    ctaTitle: 'Quer descobrir o projetor ideal para o seu quarto ou sala?',
    ctaDesc:
      'Responda 4 perguntas sobre iluminação, portabilidade e Google TV para ver os 3 projetores certos para o seu orçamento.',
    ctaButton: 'Encontrar meu projetor ideal →',
    guideHeading: 'O que olhar antes de comprar um projetor',
    guideIntro:
      'O erro mais comum na compra de projetores é olhar apenas números inflados de "Lumens" em anúncios. O que define a qualidade real na parede é o brilho em ANSI Lumens, a resolução nativa e o sistema operacional.',
    tableHeaders: ['Ambiente de uso', 'Brilho recomendado', 'Faixa típica'],
    tableRows: [
      { col1: 'Quarto totalmente escuro', col2: '260 a 900 ANSI', col3: 'Projetores de entrada portáteis (até R$ 950)' },
      { col1: 'Sala à noite / meia-luz', col2: '1.000 a 1.700 ANSI', col3: 'Intermediários Full HD com ótima nitidez' },
      { col1: 'Sala com luz ambiente', col2: '2.000+ ANSI / Laser / 3LCD', col3: 'Avançados DLP, Laser ALPD ou Epson 3LCD' },
    ],
    tips: [
      {
        title: 'Google TV oficial vs. Android genérico',
        text: 'Projetores com Google TV oficial rodam Netflix, Prime Video e Disney+ em Full HD direto no controle sem gambiarras. Nos modelos sem certificação, você sempre pode plugar um Fire TV Stick ou Xiaomi Stick no HDMI.',
      },
      {
        title: 'Projetor substitui uma Smart TV?',
        text: 'Para assistir à noite no quarto ou criar cinema na sala, entrega tela gigante de 100" por fração do preço de uma TV grande. Já para uso contínuo sob sol forte durante o dia, uma Smart TV ainda leva vantagem.',
      },
      {
        title: 'Tela anti-luz faz milagre',
        text: 'Projetar em parede branca funciona bem no escuro, mas uma tela de projeção cinza anti-luz (ALR) aumenta drasticamente o contraste quando há alguma claridade no cômodo.',
      },
    ],
    faqs: [
      {
        q: 'Qual o melhor projetor bom e barato para usar no quarto?',
        a: 'Na faixa de entrada até R$ 900, modelos como Magcubic HY350GT (já com Google TV), Byintek U4, Thundeal TD80 Pro e Bettdow AC1041 entregam ótimo custo-benefício no escuro.',
      },
      {
        q: 'Qual projetor funciona bem com a luz acesa?',
        a: 'Para ambientes com claridade, procure modelos acima de 1.700–2.000 ANSI reais, projeção a Laser ou 3LCD — como Epson EpiqVision FH02 (3.000 Lumens), Byintek V80 DLP ou Dangbei Atom Laser.',
      },
      {
        q: 'Todo projetor roda Netflix direto?',
        a: 'Não em alta definição. Para abrir Netflix, Prime Video e Globoplay oficialmente em Full HD sem travar, prefira modelos com Google TV certificado ou conecte um Fire TV Stick na porta HDMI.',
      },
    ],
  },
  {
    slug: 'tv-box',
    categoryId: 'tv-box',
    shortTitle: 'TV Box & Sticks',
    subtitle: 'Google TV, Fire TV e Roku (HD e 4K)',
    badge: 'Streaming',
    icon: 'box',
    seoTitle: 'Qual TV Box ou Stick Comprar? Google TV, Fire TV ou Roku',
    seoDescription:
      'Compare Xiaomi TV Box S 3ª Geração, Fire TV Stick 4K, Roku Streaming Stick e Intelbras Izy Play. Responda 4 perguntas e escolha o melhor aparelho homologado.',
    h1: 'Qual TV Box ou Streaming Stick comprar para sua TV?',
    intro:
      'Transforme uma TV antiga em Smart ou deixe sua TV atual muito mais rápida. Responda 4 perguntas e descubra o Top 3 de aparelhos oficiais e homologados.',
    ctaTitle: 'Quer deixar sua TV mais rápida ou transformar em Smart?',
    ctaDesc:
      'Compare Google TV, Fire TV e Roku em 30 segundos e veja qual Stick ou TV Box homologado combina com a sua TV.',
    ctaButton: 'Escolher TV Box ou Stick →',
    guideHeading: 'TV Box ou Streaming Stick: qual escolher?',
    guideIntro:
      'Esqueça aparelhos piratas sem certificação que travam e comprometem sua rede Wi-Fi. Hoje existem Sticks e TV Boxes oficiais, rápidos e homologados pela Anatel para todos os bolsos:',
    tableHeaders: ['Sistema', 'Ponto forte', 'Para quem é ideal'],
    tableRows: [
      { col1: 'Google TV / Android TV', col2: 'Play Store completa e Chromecast integrado', col3: 'Quem quer máxima liberdade de apps (Xiaomi, Intelbras, Vivensis)' },
      { col1: 'Fire TV (Amazon)', col2: 'Rápido, ótimo preço e controle com Alexa', col3: 'Quem busca melhor custo-benefício 4K com comandos de voz' },
      { col1: 'Roku OS', col2: 'Interface ultraleve e super intuitiva', col3: 'Quem quer zero complicação, inclusive para pais e idosos' },
    ],
    tips: [
      {
        title: 'Stick atrás da TV ou TV Box na estante?',
        text: 'O Stick fica escondido direto na entrada HDMI, ideal para TVs na parede. Já a TV Box (como Xiaomi TV Box S ou Intelbras Izy Play) oferece porta USB física e tende a esquentar menos em uso intenso.',
      },
      {
        title: 'Vale comprar modelo 4K mesmo em TV Full HD?',
        text: 'Se couber no orçamento, sim: versões 4K (como Fire TV Stick 4K Plus/Max e Xiaomi 2ª/3ª Ger.) trazem processadores mais potentes e Wi-Fi mais rápido, deixando os menus bem mais fluidos.',
      },
      {
        title: 'Controle que liga e controla o volume da TV',
        text: 'Fire TV Stick, Roku Streaming Stick e Xiaomi já vêm com infravermelho no controle remoto para ligar/desligar a TV e ajustar o volume sem precisar de dois controles.',
      },
    ],
    faqs: [
      {
        q: 'Qual a melhor TV Box 4K homologada atualmente?',
        a: 'A Xiaomi TV Box S 4K (3ª Geração) com Google TV e o Fire TV Stick 4K Max lideram em desempenho e recursos; para garantia nacional Intelbras, a Izy Play 4K é excelente.',
      },
      {
        q: 'Qual o aparelho mais fácil de usar para idosos?',
        a: 'O Roku Streaming Stick (HD ou 4K) tem o menu mais limpo e simples do mercado, com botões grandes e sem excesso de propagandas na tela inicial.',
      },
      {
        q: 'Funciona em qualquer TV antiga?',
        a: 'Basta a TV ter pelo menos uma entrada HDMI disponível e rede Wi-Fi em casa. Em minutos ela ganha acesso a YouTube, Netflix, Globoplay, Prime Video e Disney+.',
      },
    ],
  },
  {
    slug: 'cameras',
    categoryId: 'casa-inteligente',
    shortTitle: 'Câmeras & Casa',
    subtitle: 'Wi-Fi Externa, Interna, Solar e Alexa',
    badge: 'Segurança',
    icon: 'cam',
    seoTitle: 'Qual Câmera Wi-Fi Comprar? Guia de Segurança e Casa Inteligente',
    seoDescription:
      'Externa à prova de chuva, interna para pets/bebês, solar sem tomada ou câmera lâmpada? Responda 3 perguntas e descubra a melhor câmera Wi-Fi para sua casa.',
    h1: 'Qual câmera Wi-Fi ou dispositivo de casa inteligente comprar?',
    intro:
      'Escolha o modelo certo sem cair em apps cheios de anúncios ou câmeras que não aguentam chuva. Responda 3 perguntas rápidas e veja o Top 3 recomendado.',
    ctaTitle: 'Procurando câmera Wi-Fi confiável para sua casa?',
    ctaDesc:
      'Interna, externa IP65, solar sem tomada ou lâmpada: descubra em 3 perguntas quais modelos valem a pena hoje.',
    ctaButton: 'Escolher câmera Wi-Fi ideal →',
    guideHeading: 'Como escolher câmera de segurança Wi-Fi sem dor de cabeça',
    guideIntro:
      'Na hora de comprar uma câmera Wi-Fi, o aplicativo usado no dia a dia pesa tanto quanto a lente. Veja o perfil de cada família:',
    tableHeaders: ['Tipo de uso', 'O que priorizar', 'Opções recomendadas'],
    tableRows: [
      { col1: 'Quintal, rua ou garagem', col2: 'Proteção IP65/IP66 contra chuva e visão noturna', col3: 'TP-Link Tapo C500 V2, iCSee externa ou Kit 2 câmeras' },
      { col1: 'Sala, quarto, pets ou bebês', col2: 'App limpo sem propagandas e áudio bidirecional', col3: 'Intelbras Mibo Smart, TP-Link Tapo ou Xiaomi Mi 2K' },
      { col1: 'Muro, sítio ou local sem tomada', col2: 'Bateria interna + painel solar integrado', col3: 'Câmera Wi-Fi com Placa Solar' },
    ],
    tips: [
      {
        title: 'TP-Link Tapo / Intelbras Mibo vs. iCSee / Yoosee',
        text: 'TP-Link Tapo e Intelbras Mibo custam um pouco mais, mas oferecem aplicativo muito mais rápido, sem anúncios intrusivos e maior estabilidade. Yoosee e iCSee vencem quando a prioridade é gastar o mínimo possível.',
      },
      {
        title: 'Câmera Lâmpada funciona bem?',
        text: 'É a opção mais prática para quem não quer furar parede nem passar fio — basta rosquear no bocal E27 (deixando o interruptor ligado).',
      },
      {
        title: 'Cartão microSD para gravar sem mensalidade',
        text: 'Quase todas as câmeras recomendadas gravam direto em cartão microSD (prefira cartões originais Classe 10/High Endurance), dispensando assinatura mensal em nuvem.',
      },
    ],
    faqs: [
      {
        q: 'Qual o melhor aplicativo de câmera Wi-Fi sem anúncios?',
        a: 'TP-Link Tapo, Intelbras Mibo Smart e Xiaomi Home são os mais limpos, rápidos e confiáveis do mercado brasileiro.',
      },
      {
        q: 'Existe câmera Wi-Fi que funciona sem energia elétrica?',
        a: 'Sim: câmeras com bateria recarregável e placa solar mantêm o monitoramento ativo em muros, portões afastados, obras e sítios onde não há tomada por perto (precisam apenas de sinal Wi-Fi).',
      },
      {
        q: 'Posso ver câmeras de marcas diferentes no mesmo app?',
        a: 'Modelos compatíveis com padrão ONVIF ou integrados à Alexa permitem centralizar a visualização — confira também nosso tutorial completo sobre o tema aqui no portal.',
      },
    ],
  },
  {
    slug: 'automotivo',
    categoryId: 'automotivo',
    shortTitle: 'Automotivo',
    subtitle: 'Android Auto, CarPlay, YouTube e Dashcam',
    badge: 'Carro',
    icon: 'car',
    seoTitle: 'Android Auto Sem Fio ou Carlinkit: Qual Escolher para o Seu Carro?',
    seoDescription:
      'Quer apenas tirar o cabo do Android Auto/CarPlay ou liberar YouTube e Netflix na multimídia original? Responda 2 perguntas e veja o acessório certo.',
    h1: 'Qual adaptador Android Auto, CarPlay ou Carlinkit comprar?',
    intro:
      'Resolva desconexões, elimine o cabo ou transforme a multimídia original do carro em uma central Android completa em menos de 20 segundos.',
    ctaTitle: 'Quer deixar a multimídia do seu carro muito mais completa?',
    ctaDesc:
      'Descubra se você precisa de um adaptador sem fio compacto, de uma Carlinkit T-Box com YouTube/Netflix ou de um cabo blindado.',
    ctaButton: 'Ver acessório ideal pro carro →',
    guideHeading: 'Adaptador Sem Fio vs. Streaming Box (Carlinkit): qual a diferença?',
    guideIntro:
      'Muita gente compra errado por confundir um simples adaptador sem fio com uma Streaming Box Android. Entenda a diferença antes de comprar:',
    tableHeaders: ['Categoria', 'O que faz na multimídia', 'Faixa de preço'],
    tableRows: [
      { col1: 'Adaptador Sem Fio', col2: 'Elimina o cabo mantendo o Android Auto / CarPlay padrão (Waze, Maps, Spotify)', col3: 'R$ 75 a R$ 190' },
      { col1: 'Streaming Box (Carlinkit)', col2: 'Roda Android próprio na tela com YouTube, Netflix, Globoplay, IPTV e Waze', col3: 'R$ 800 a R$ 950' },
      { col1: 'Cabo Blindado / Dashcam', col2: 'Elimina quedas no cabo USB ou grava todo o trajeto em alta definição', col3: 'R$ 54 (cabo) / Dashcam' },
    ],
    tips: [
      {
        title: 'Requisito obrigatório antes de comprar',
        text: 'Tanto o adaptador sem fio quanto a Carlinkit T-Box exigem que a multimídia original do carro já tenha Android Auto ou Apple CarPlay funcionando por cabo de fábrica.',
      },
      {
        title: 'Por que o Android Auto desconecta sozinho?',
        text: 'Em grande parte dos casos o problema não é o carro nem o celular, e sim um cabo USB comum feito só para carregamento. Um cabo de dados blindado (como o Ugreen) costuma resolver na hora.',
      },
    ],
    faqs: [
      {
        q: 'Adaptador sem fio barato libera YouTube e Netflix na multimídia?',
        a: 'Não. Adaptadores sem fio simples apenas removem o cabo do Android Auto / Apple CarPlay. Para assistir YouTube, Netflix e outros apps na tela do carro, você precisa de uma Streaming Box como a Carlinkit T-Box LED.',
      },
      {
        q: 'A Carlinkit T-Box perde a garantia do carro?',
        a: 'Não. Ela é plugada diretamente na porta USB original do painel (plug-and-play), sem cortar fios nem alterar o sistema de fábrica do veículo.',
      },
      {
        q: 'Qual a vantagem de instalar uma câmera veicular (Dashcam)?',
        a: 'Uma dashcam como a DDPAI Z90 grava continuamente em alta definição, servindo como prova em caso de colisões, batidas em estacionamento ou imprevistos no trânsito.',
      },
    ],
  },
];

export const GUIDE_BY_SLUG = Object.fromEntries(GUIDE_PAGES.map((g) => [g.slug, g])) as Record<
  string,
  GuideSeoPage
>;

export const GUIDE_BY_CAT = Object.fromEntries(GUIDE_PAGES.map((g) => [g.categoryId, g])) as Record<
  string,
  GuideSeoPage
>;

export function matchArticleToGuide(title: string, category: string, tags: string[] = []): GuideSeoPage {
  const txt = `${title} ${category} ${tags.join(' ')}`.toLowerCase();
  if (/ar[- ]?condicionado|inverter|windfree|ecomaster|btu|climatiza/.test(txt)) {
    return GUIDE_BY_SLUG['ar-condicionado'];
  }
  if (/projetor|bettdow|byintek|magcubic|thundeal|wanbo|epson|freestyle/.test(txt)) {
    return GUIDE_BY_SLUG['projetor'];
  }
  if (/tv box|tv stick|fire tv|roku|izy play|vivensis|aqu[aá]rio|mi box/.test(txt)) {
    return GUIDE_BY_SLUG['tv-box'];
  }
  if (/c[aâ]mera|icsee|yoosee|tapo|intelbras|alexa|echo dot|casa inteligente/.test(txt)) {
    return GUIDE_BY_SLUG['cameras'];
  }
  if (/android auto|carplay|carlinkit|multim[ií]dia|dashcam|ddpai|carro/.test(txt)) {
    return GUIDE_BY_SLUG['automotivo'];
  }
  if (category === 'smart-tvs' || /smart tv|mini ?led|oled|qled|qned|tcl|hisense/.test(txt)) {
    return GUIDE_BY_SLUG['smart-tv'];
  }
  return GUIDE_BY_SLUG['smart-tv'];
}
