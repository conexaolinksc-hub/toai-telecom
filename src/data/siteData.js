/* ==========================================================================
   TOAÍ TELECOM: FONTE ÚNICA DE DADOS v6 (Gemini Frontend Design)
   Sentence case, linguagem curta, humana e direta, zero travessões e
   zero menção a fusão de marcas
   ========================================================================== */

const BASE_URL = import.meta.env?.BASE_URL || './'

/**
 * Resolve caminho de ativo público em `public/` respeitando `base: './'` do Vite.
 * @param {string} relativePath Ex: 'brand/logo-completa.svg' ou 'images/hero-casal.webp'
 * @returns {string}
 */
export function publicAsset(relativePath = '') {
  const clean = String(relativePath).replace(/^\.?\//, '')
  return `${BASE_URL}${clean}`
}

export const BRAND_INFO = {
  name: 'Toaí Telecom',
  shortName: 'toaí',
  tagline: 'Conexão para o seu dia a dia.',
  manifesto: 'Pessoas que conectam pessoas.',
  institutionalSummary: 'Internet fibra e atendimento local na Grande Vitória.',
  legalName: 'Toaí Telecomunicações Ltda.',
  region: 'Grande Vitória e Região, ES',
  copyrightYear: 2026,
  logos: {
    completa: publicAsset('brand/logo-completa-ajustada.png'),
    completaWhite: publicAsset('brand/logo-completa-white.svg'),
    complete: publicAsset('brand/logo-completa-ajustada.png'),
    completeWhite: publicAsset('brand/logo-completa-white.svg'),
    positive: publicAsset('brand/logo-completa-ajustada.png'),
    negative: publicAsset('brand/logo-completa-white.svg'),
    wordmark: publicAsset('brand/logo-wordmark.svg'),
    wordmarkWhite: publicAsset('brand/logo-wordmark-white.svg'),
    wordmarkNegative: publicAsset('brand/logo-wordmark-negative.svg'),
    movel: publicAsset('brand/logo-toai-movel.png'),
    movelWhite: publicAsset('brand/logo-toai-movel-white.png'),
    symbolSmile: publicAsset('brand/symbol-smile.svg'),
    symbolSmileWhite: publicAsset('brand/symbol-smile-white.svg'),
    smileArc: publicAsset('brand/smile-arc.svg'),
    favicon: publicAsset('brand/favicon.svg'),
    faviconPng: publicAsset('brand/favicon.png'),
  },
  heroCasal: publicAsset('images/hero-casal.webp'),
  banners: {
    heroCasal: publicAsset('images/hero-casal.webp'),
    heroMovel: publicAsset('images/hero-movel-cafe.webp'),
    heroHomeOffice: publicAsset('images/hero-homeoffice.webp'),
    movelChip: publicAsset('images/banner-movel-chip.webp'),
    frotaStrada: publicAsset('images/banner-frota-strada.webp'),
    empresasStudio: publicAsset('images/banner-empresas-studio.webp'),
    empresasHotelaria: publicAsset('images/banner-empresas-hotelaria.jpg'),
    mascoteTecnico: publicAsset('images/mascote-tecnico-toai.webp'),
  },
}

export const CHANNELS = {
  whatsappNumber: '552740428624',
  whatsappDisplay: '(27) 4042-8624',
  phone0800: '0800 027 8624',
  phoneHref: 'tel:+552740428624',
  email: 'atendimento@toaitelecom.com.br',
  emailB2b: 'empresas@toaitelecom.com.br',
  serviceHours: 'Segunda a sábado, das 8h às 20h · Suporte 24h',
  regionBadge: 'Serra e Grande Vitória, ES',
  subscriberPortalUrl: '#/area-do-cliente',
  subscriberPortalLabel: 'Área do cliente',
  secondCopyLabel: '2ª via',
  instagramUrl: 'https://www.instagram.com/toai.telecom/',
  instagramHandle: '@toai.telecom',
  linkedinUrl: 'https://www.linkedin.com/',
}

/**
 * Monta URL oficial do WhatsApp com mensagem contextual codificada.
 * @param {string} [message]
 * @returns {string}
 */
export function buildWhatsAppUrl(
  message = 'Olá! Gostaria de consultar cobertura e planos da Toaí Telecom.'
) {
  const encoded = encodeURIComponent(message)
  return `https://wa.me/${CHANNELS.whatsappNumber}?text=${encoded}`
}

/**
 * Formata CEP brasileiro (00000-000).
 * @param {string} value
 * @returns {string}
 */
export function formatCep(value = '') {
  const digits = String(value).replace(/\D/g, '').slice(0, 8)
  if (digits.length <= 5) return digits
  return `${digits.slice(0, 5)}-${digits.slice(5)}`
}

/**
 * Gera Protocolo TOAI único rastreável desde o primeiro registro do wizard.
 * @returns {string}
 */
export function generateToaiProtocol() {
  const year = new Date().getFullYear()
  const rand = Math.floor(100000 + Math.random() * 900000)
  return `TOAI-${year}-${rand}`
}

export const NAV_LINKS = [
  { id: 'inicio', label: 'Para você', href: '#inicio' },
  { id: 'empresas', label: 'Para empresas', href: '#empresas' },
  { id: 'atendimento', label: 'Atendimento', href: '#atendimento' },
]

/* --------------------------------------------------------------------------
   PLANOS RESIDENCIAIS OFICIAIS V2 (100, 300, 600 e 800 Mega)
   -------------------------------------------------------------------------- */
export const PLAN_COMPARISON_ROWS = [
  { key: 'usage', label: 'Perfil de uso' },
  { key: 'wifi', label: 'Wi-Fi' },
  { key: 'support', label: 'Instalação e suporte' },
]

export const RESIDENTIAL_PLANS = [
  {
    id: '100',
    ixcPlanId: 'TOAI-RES-100',
    name: 'Navegue, estude e assista com tranquilidade.',
    tierLabel: 'Essencial',
    badge: null,
    featured: false,
    speedNumber: '100',
    speedUnit: 'Mega',
    downloadMbps: 100,
    uploadMbps: 50,
    monthlyPrice: 79.9,
    priceCurrency: 'R$',
    priceAmount: '79',
    priceCents: ',90',
    pricePeriod: '/mês',
    priceFormatted: 'R$ 79,90',
    wifiIncluded: true,
    wifiSpec: 'Roteador Wi-Fi incluso',
    audience: 'Essencial',
    shortDescription: 'Navegue, estude e assista com tranquilidade.',
    ctaLabel: 'Quero 100 Mega',
    highlights: [
      'Navegue, estude e assista com tranquilidade',
      'Roteador Wi-Fi incluso',
      'Instalação grátis',
    ],
    features: [
      { key: 'usage', label: 'Navegue, estude e assista com tranquilidade', included: true },
      { key: 'wifi', label: 'Roteador Wi-Fi incluso', included: true },
      { key: 'support', label: 'Instalação grátis', included: true },
    ],
  },
  {
    id: '300',
    ixcPlanId: 'TOAI-RES-300',
    name: 'Para trabalhar, assistir e conectar vários dispositivos.',
    tierLabel: 'Mais ritmo',
    badge: null,
    featured: false,
    speedNumber: '300',
    speedUnit: 'Mega',
    downloadMbps: 300,
    uploadMbps: 150,
    monthlyPrice: 89.9,
    priceCurrency: 'R$',
    priceAmount: '89',
    priceCents: ',90',
    pricePeriod: '/mês',
    priceFormatted: 'R$ 89,90',
    wifiIncluded: true,
    wifiSpec: 'Roteador Wi-Fi incluso',
    audience: 'Mais ritmo',
    shortDescription: 'Para trabalhar, assistir e conectar vários dispositivos.',
    ctaLabel: 'Quero 300 Mega',
    highlights: [
      'Para trabalhar, assistir e conectar vários dispositivos',
      'Roteador Wi-Fi incluso',
      'Instalação grátis',
    ],
    features: [
      { key: 'usage', label: 'Para trabalhar, assistir e conectar vários dispositivos', included: true },
      { key: 'wifi', label: 'Roteador Wi-Fi incluso', included: true },
      { key: 'support', label: 'Instalação grátis', included: true },
    ],
  },
  {
    id: '600',
    ixcPlanId: 'TOAI-RES-600',
    name: 'Jogos online, vídeos em 4K e várias pessoas conectadas.',
    tierLabel: 'Casa conectada',
    badge: 'Casa conectada',
    featured: true,
    speedNumber: '600',
    speedUnit: 'Mega',
    downloadMbps: 600,
    uploadMbps: 300,
    monthlyPrice: 99.9,
    priceCurrency: 'R$',
    priceAmount: '99',
    priceCents: ',90',
    pricePeriod: '/mês',
    priceFormatted: 'R$ 99,90',
    wifiIncluded: true,
    wifiSpec: 'Wi-Fi de maior alcance incluso',
    audience: 'Casa conectada',
    shortDescription: 'Jogos online, vídeos em 4K e várias pessoas conectadas.',
    ctaLabel: 'Quero 600 Mega',
    highlights: [
      'Jogos online, vídeos em 4K e várias pessoas conectadas',
      'Wi-Fi de maior alcance incluso',
      'Instalação grátis e suporte prioritário',
    ],
    features: [
      {
        key: 'usage',
        label: 'Jogos online, vídeos em 4K e várias pessoas conectadas',
        included: true,
        emphasized: true,
      },
      {
        key: 'wifi',
        label: 'Wi-Fi de maior alcance incluso',
        included: true,
        emphasized: true,
      },
      {
        key: 'support',
        label: 'Instalação grátis e suporte prioritário',
        included: true,
        emphasized: true,
      },
    ],
  },
  {
    id: '800',
    ixcPlanId: 'TOAI-RES-800',
    name: 'Mais velocidade para casas com muitos dispositivos.',
    tierLabel: 'Mais velocidade',
    badge: null,
    featured: false,
    speedNumber: '800',
    speedUnit: 'Mega',
    downloadMbps: 800,
    uploadMbps: 400,
    monthlyPrice: 104.9,
    priceCurrency: 'R$',
    priceAmount: '104',
    priceCents: ',90',
    pricePeriod: '/mês',
    priceFormatted: 'R$ 104,90',
    wifiIncluded: true,
    wifiSpec: 'Wi-Fi de alta capacidade incluso',
    audience: 'Mais velocidade',
    shortDescription: 'Mais velocidade para casas com muitos dispositivos.',
    ctaLabel: 'Quero 800 Mega',
    highlights: [
      'Mais velocidade para casas com muitos dispositivos',
      'Wi-Fi de alta capacidade incluso',
      'Instalação grátis e suporte prioritário',
    ],
    features: [
      { key: 'usage', label: 'Mais velocidade para casas com muitos dispositivos', included: true },
      { key: 'wifi', label: 'Wi-Fi de alta capacidade incluso', included: true },
      { key: 'support', label: 'Instalação grátis e suporte prioritário', included: true },
    ],
  },
]

/* --------------------------------------------------------------------------
   CAMPANHA TOAÍ MÓVEL
   -------------------------------------------------------------------------- */
export const MOBILE_OFFER = {
  id: 'toai-movel',
  name: 'Toaí Móvel',
  headline: 'Toaí em todos os momentos',
  description:
    'Chip com cobertura nacional, portabilidade simples e atendimento no mesmo WhatsApp.',
  logo: publicAsset('brand/logo-toai-movel.png'),
  logoWhite: publicAsset('brand/logo-toai-movel-white.png'),
  image: publicAsset('images/banner-movel-chip.webp'),
  imageAlt: 'Cliente sorrindo e apresentando o chip Toaí Móvel',
  heroImage: publicAsset('images/hero-movel-cafe.webp'),
  ctaLabel: 'Quero o chip Toaí Móvel',
  whatsappMessage: 'Olá! Quero conhecer os planos e pedir o chip Toaí Móvel.',
  whatsappHref: buildWhatsAppUrl('Olá! Quero conhecer os planos e pedir o chip Toaí Móvel.'),
}

/* --------------------------------------------------------------------------
   PLANOS E SOLUÇÕES EMPRESARIAIS (Personalizados sob consulta, sem preços inventados)
   -------------------------------------------------------------------------- */
export const BUSINESS_PLANS = [
  {
    id: 'b2b-empresas',
    shortName: 'Empresas',
    name: 'Internet para empresas',
    tierLabel: 'Comércios e escritórios',
    subject: 'fibra-empresarial',
    featured: false,
    priceLabel: 'Plano personalizado',
    subLabel: 'Sob consulta',
    highlights: [
      'Wi-Fi bem distribuído para sua equipe',
      'Atendimento técnico prioritário',
      'Nota fiscal no CNPJ',
    ],
    features: [
      { key: 'wifi', label: 'Wi-Fi bem distribuído para sua equipe', included: true },
      { key: 'support', label: 'Atendimento técnico prioritário', included: true },
      { key: 'invoice', label: 'Nota fiscal no CNPJ', included: true },
    ],
    ctaLabel: 'Falar com consultor',
  },
  {
    id: 'b2b-dedicado',
    shortName: 'Link dedicado',
    name: 'Link dedicado',
    tierLabel: 'Mais procurado',
    subject: 'link-dedicado',
    featured: true,
    priceLabel: 'Projeto sob medida',
    subLabel: 'Personalizado para sua empresa',
    highlights: [
      'Conexão exclusiva sem divisão de banda',
      'IP fixo para servidores, VPN e câmeras',
      'SLA em contrato e suporte prioritário',
    ],
    features: [
      { key: 'exclusive', label: 'Conexão exclusiva sem divisão de banda', included: true },
      { key: 'ip', label: 'IP fixo para servidores, VPN e câmeras', included: true },
      { key: 'sla', label: 'SLA em contrato e suporte prioritário', included: true },
    ],
    ctaLabel: 'Solicitar proposta',
  },
  {
    id: 'b2b-eventos',
    shortName: 'Eventos',
    name: 'Eventos',
    tierLabel: 'Feiras, shows e lives',
    subject: 'eventos',
    featured: false,
    priceLabel: 'Por diária ou período',
    subLabel: 'Sob consulta',
    highlights: [
      'Internet temporária no local do evento',
      'Rede dedicada para vendas, Pix e lives',
      'Acompanhamento técnico dedicado',
    ],
    features: [
      { key: 'temp', label: 'Internet temporária no local do evento', included: true },
      { key: 'sales', label: 'Rede dedicada para vendas, Pix e lives', included: true },
      { key: 'team', label: 'Acompanhamento técnico dedicado', included: true },
    ],
    ctaLabel: 'Cotar meu evento',
  },
]

export const BUSINESS_SOLUTIONS = [
  {
    id: 'link-dedicado',
    subject: 'link-dedicado',
    icon: 'Server',
    title: 'Link dedicado',
    description: 'Conexão exclusiva com IP fixo e suporte prioritário.',
    ctaLabel: 'Cotar link dedicado',
  },
  {
    id: 'internet-empresas',
    subject: 'internet-empresarial',
    icon: 'ShieldCheck',
    title: 'Internet para empresas',
    description: 'Wi-Fi bem distribuído e atendimento rápido para sua equipe.',
    ctaLabel: 'Falar com um consultor',
  },
  {
    id: 'hotelaria-pousadas',
    subject: 'hotelaria',
    icon: 'Building2',
    title: 'Hotelaria e pousadas',
    description: 'Cobertura de alta performance nos quartos e áreas comuns.',
    ctaLabel: 'Projeto para hotelaria',
  },
  {
    id: 'eventos-temporarios',
    subject: 'eventos',
    icon: 'Radio',
    title: 'Eventos',
    description: 'Internet temporária para feiras, shows, vendas e lives.',
    ctaLabel: 'Falar sobre meu evento',
  },
]

/* --------------------------------------------------------------------------
   EQUIPE PRÓPRIA E ATENDIMENTO NO ESPÍRITO SANTO
   -------------------------------------------------------------------------- */
export const SUPPORT_CENTER = {
  headline: 'Estamos aqui para te atender',
  description: 'Nossa central e nossa equipe ficam no Espírito Santo, perto de você.',
  image: publicAsset('images/banner-frota-strada.webp'),
  imageAlt: 'Veículo da frota própria Toaí Telecom em atendimento na Grande Vitória',
  caption: '',
  imageCaption: '',
  bannerEmpresas: publicAsset('images/banner-empresas-studio.webp'),
  wallQuote: 'Conexão para o seu dia a dia.',
  manifesto: 'Pessoas que conectam pessoas.',
  kpis: [],
  quickActions: [
    {
      id: 'second-copy',
      icon: 'FileText',
      title: '2ª via e Pix',
      description: 'Peça no WhatsApp e receba na hora.',
      whatsappMessage: 'Olá! Gostaria de solicitar a 2ª via da minha fatura Toaí Telecom.',
      ctaLabel: 'Pedir 2ª via',
    },
    {
      id: 'resume-order',
      icon: 'Search',
      title: 'Continuar meu pedido',
      description: 'Digite o número do pedido para seguir de onde parou.',
      action: 'resume-assistant',
      ctaLabel: 'Continuar pedido',
    },
    {
      id: 'technical-support',
      icon: 'Headset',
      title: 'Precisa de ajuda?',
      description: 'WhatsApp (27) 4042-8624 ou 0800 027 8624.',
      whatsappMessage: 'Olá! Preciso de ajuda com minha internet Toaí Telecom.',
      ctaLabel: 'Chamar suporte',
    },
  ],
}

/* --------------------------------------------------------------------------
   BLOG DICAS DO TÉCNICO (Atalho editorial na Home e páginas individuais)
   -------------------------------------------------------------------------- */
export const BLOG_TECH_TIPS = [
  {
    id: 'dicas-wifi',
    title: '5 dicas de Wi-Fi',
    fullTitle: '5 Dicas de Conectividade para Melhorar seu Wi-Fi!',
    summary: 'Guia prático para otimizar sua navegação diária.',
    author: 'Equipe Técnica Toaí Telecom',
    readTime: '3 min',
    image: publicAsset('images/blog-dicas-wifi.webp'),
    alt: 'Ambiente residencial com boa cobertura de Wi-Fi',
    intro: [
      'Você já teve a sensação de que a sua internet não está rendendo o esperado, mesmo com um ótimo plano contratado? Na maioria das vezes, o problema não está na velocidade que chega até a sua residência, mas sim na forma como o sinal Wi-Fi está sendo distribuído pelos cômodos da casa.',
      'Para ajudar você a tirar o máximo proveito da sua conexão, nosso time técnico separou 5 dicas simples e fáceis de aplicar hoje mesmo:',
    ],
    sections: [
      {
        heading: '1. A posição do roteador faz toda a diferença',
        paragraphs: [
          'O maior erro é esconder o roteador dentro de armários, gavetas, atrás da TV ou no chão. O sinal Wi-Fi se propaga em ondas pelo ar. Portanto, coloque o aparelho em um local central da casa, de preferência em uma posição alta e livre de obstáculos físicos.',
        ],
      },
      {
        heading: '2. Fuja das interferências',
        paragraphs: [
          'Você sabia que alguns eletrodomésticos podem "brigar" com o seu Wi-Fi? Fornos micro-ondas, telefones sem fio antigos, babás eletrônicas e até grandes espelhos ou aquários podem enfraquecer o sinal. Mantenha seu roteador longe deles.',
        ],
      },
      {
        heading: '3. Saiba escolher: 2.4GHz ou 5GHz?',
        paragraphs: [
          'A grande maioria dos roteadores modernos transmite o sinal em duas redes:',
        ],
        bullets: [
          'Rede 5GHz: oferece velocidade máxima, ideal para vídeos em alta resolução e jogos, mas tem um alcance menor. É ideal para usar no mesmo cômodo onde está o roteador.',
          'Rede 2.4GHz: é um pouco mais lenta, mas o sinal vai muito mais longe e atravessa paredes com maior facilidade. É a melhor opção para cômodos mais distantes.',
        ],
      },
      {
        heading: '4. Dê uma pausa para o seu equipamento',
        paragraphs: [
          'Assim como um celular ou computador, o roteador também acumula processos. Desligá-lo da tomada, esperar 30 segundos e ligá-lo novamente ajuda a limpar a memória e pode resolver travamentos e lentidões instantaneamente.',
        ],
      },
      {
        heading: '5. Controle os "Vampiros de Banda"',
        paragraphs: [
          'Celulares antigos não utilizados, Smart TVs conectadas em segundo plano e tablets na gaveta podem estar consumindo sua internet com atualizações automáticas. Desconecte do Wi-Fi os aparelhos que você não utiliza com frequência.',
        ],
      },
    ],
    closingHeading: 'Quer extrair ainda mais velocidade em casa?',
    closingText:
      'Se mesmo aplicando essas dicas você sentir que precisa de mais velocidade para suprir a demanda da família toda, fale com a equipe da Toaí Telecom e conheça nossos planos de ultravelocidade.',
    ctaType: 'plans',
    ctaLabel: 'Conhecer nossos planos',
  },
  {
    id: 'internet-lenta-plano',
    title: 'Internet lenta ou plano pequeno?',
    fullTitle: 'Internet Lenta ou Plano Pequeno? Descubra a Verdade',
    summary: 'Como saber a hora certa de aumentar o plano.',
    author: 'Equipe Técnica Toaí Telecom',
    readTime: '4 min',
    image: publicAsset('images/blog-plano-velocidade.webp'),
    alt: 'Casa conectada com vários dispositivos usando internet fibra',
    intro: [
      'Você senta no sofá para assistir àquela série em 4K e a temida "rodinha de carregamento" aparece. A primeira coisa que vem à mente é: "Minha internet está lenta!". Mas será que a culpa é realmente do sinal, ou o seu plano de internet simplesmente ficou pequeno para a sua casa?',
      'Nas instalações e manutenções de rede feitas diariamente pela nossa equipe, um padrão se repete: muitas vezes o cliente acredita que a internet tem falhas, quando, na verdade, a matemática do consumo simplesmente não fecha. Entenda o porquê.',
    ],
    sections: [
      {
        heading: 'A matemática dos aparelhos: a internet é dividida',
        paragraphs: [
          'Pare e conte: quantos dispositivos estão conectados ao seu Wi-Fi neste exato momento? A lista costuma ser maior do que imaginamos:',
        ],
        bullets: [
          'Smartphones de toda a família;',
          'Smart TVs na sala e no quarto;',
          'Videogames ou PCs gamers;',
          'Notebooks de trabalho e estudos;',
          'Dispositivos de casa inteligente (lâmpadas, câmeras, tomadas e assistentes virtuais).',
        ],
      },
      {
        heading: 'A divisão de banda na prática',
        paragraphs: [
          'A regra de ouro da conectividade é que a sua internet não é multiplicada, ela é dividida. Se vários aparelhos fazem downloads pesados ou consomem vídeos ao mesmo tempo em um plano menor, cada um recebe apenas uma fatia menor da banda.',
        ],
      },
      {
        heading: 'Qual é o seu perfil de uso?',
        paragraphs: [
          'A forma como você e sua família utilizam a rede determina diretamente a necessidade de velocidade. Avalie em qual cenário sua casa se encaixa:',
        ],
        bullets: [
          'Uso básico: troca de mensagens de texto, redes sociais e leitura de e-mails. Para esse perfil, planos iniciais dão conta com tranquilidade.',
          'Uso intenso: trabalho constante com arquivos na nuvem, reuniões em vídeo, jogos competitivos online ou streaming em 4K simultâneo. Aqui, planos mais robustos fazem toda a diferença.',
        ],
      },
      {
        heading: 'O teste de fogo: como ter certeza?',
        paragraphs: [
          'Antes de se frustrar com a conexão, faça o teste definitivo: desligue o Wi-Fi do seu computador, conecte-o diretamente ao roteador com um cabo de rede e meça a velocidade.',
          'Se a velocidade contratada chega perfeitamente no cabo, mas o Wi-Fi começa a travar na hora em que toda a família chega em casa e conecta os celulares, o diagnóstico é claro: vale atualizar o seu plano ou melhorar o alcance do Wi-Fi.',
        ],
      },
      {
        heading: 'A tecnologia evolui, e a sua internet precisa acompanhar',
        paragraphs: [
          'Nossa necessidade de velocidade cresce a cada dia. De nada adianta ter uma Smart TV de última geração — uma verdadeira "Ferrari" — e tentar rodar com ela em uma conexão limitada.',
        ],
      },
    ],
    closingHeading: 'Hora de dar um upgrade na sua conexão?',
    closingText:
      'Faça um levantamento de quantos aparelhos estão conectados hoje em casa. Se percebeu que é hora de subir de velocidade, confira os planos da Toaí Telecom feitos para o seu ritmo.',
    ctaType: 'plans',
    ctaLabel: 'Conferir planos de fibra',
  },
  {
    id: 'proteja-rede-wifi',
    title: 'Proteja sua rede Wi-Fi',
    fullTitle: 'Proteja sua Rede Wi-Fi: Conexão Segura',
    summary: 'Passos essenciais para blindar sua conexão contra invasores.',
    author: 'Equipe Técnica Toaí Telecom',
    readTime: '3 min',
    image: publicAsset('images/blog-proteja-wifi.webp'),
    alt: 'Smartphone e roteador representando segurança na rede Wi-Fi',
    intro: [
      'Deixar a sua rede Wi-Fi desprotegida ou com uma senha muito simples é como sair de casa e deixar a porta da frente encostada. Uma rede vulnerável traz dois grandes problemas:',
      'Internet mais lenta, por permitir que terceiros usem a sua banda sem autorização, e riscos de privacidade, expondo dispositivos conectados na sua rede doméstica.',
      'Siga estes passos simples recomendados pelos técnicos da Toaí Telecom para blindar a sua conexão:',
    ],
    sections: [
      {
        heading: '1. Mude a senha e o nome da rede (SSID)',
        paragraphs: [
          'Pequenos ajustes na identificação e na senha da rede já fecham a porta para a maioria dos acessos indevidos:',
        ],
        bullets: [
          'Crie uma senha forte: jamais mantenha senhas óbvias ou fáceis de adivinhar. Combine letras maiúsculas, minúsculas, números e símbolos.',
          'Proteja sua identidade: ao escolher o nome da sua rede Wi-Fi, evite colocar nome completo, telefone ou número do apartamento.',
        ],
      },
      {
        heading: '2. Crie uma rede para visitantes',
        paragraphs: [
          'Vai receber amigos ou fazer uma reunião em casa? Sempre que disponível no roteador, ative uma rede separada para convidados.',
          'Assim seus visitantes navegam perfeitamente, mas ficam isolados da sua rede principal e dos seus equipamentos particulares.',
        ],
      },
      {
        heading: '3. Mantenha seus aparelhos atualizados',
        paragraphs: [
          'A segurança também começa nos seus próprios dispositivos. Mantenha o sistema operacional do celular, computador e smart TVs sempre em dia para evitar vulnerabilidades locais.',
        ],
      },
    ],
    closingHeading: 'Precisa de ajuda?',
    closingText:
      'Se precisar de auxílio para alterar os dados da sua rede ou trocar a senha do seu Wi-Fi com segurança, o suporte técnico da Toaí Telecom está à disposição pelo WhatsApp.',
    ctaType: 'whatsapp',
    ctaLabel: 'Falar com o suporte no WhatsApp',
    whatsappMessage: 'Olá! Gostaria de ajuda para alterar a senha ou configurar a segurança do meu Wi-Fi Toaí Telecom.',
  },
  {
    id: 'internet-para-gamers',
    title: 'Internet para gamers',
    fullTitle: 'Internet para Gamers: O Segredo para Jogar sem Lag',
    summary: 'O segredo para jogar com ping baixo e máxima estabilidade.',
    author: 'Equipe Técnica Toaí Telecom',
    readTime: '4 min',
    image: publicAsset('images/blog-gamers.webp'),
    alt: 'Setup gamer conectado com internet fibra de baixa latência',
    intro: [
      'Para quem leva os jogos online a sério — seja no PC, PlayStation, Xbox ou no mobile —, velocidade de download alta não é o único fator que importa para a vitória. Nada é mais frustrante do que o lag na hora decisiva.',
      'No mundo dos games competitivos, o segredo do sucesso atende por dois nomes: Ping Baixo (latência) e Estabilidade. O ping mede os milissegundos entre o comando no seu controle e a resposta do servidor do jogo. Veja como otimizar sua rede:',
    ],
    sections: [
      {
        heading: '1. O cabo de rede é obrigatório para PCs e consoles',
        paragraphs: [
          'Essa é a regra de ouro do Dicas do Técnico para gamers. O Wi-Fi é excelente para celular e TV, mas sofre micro-interferências pelo ar o tempo todo.',
          'Se você quer jogar com precisão máxima, conecte seu console ou PC diretamente ao roteador com um cabo de rede de boa qualidade. A estabilidade do ping melhora na hora.',
        ],
      },
      {
        heading: '2. Joga no mobile? Priorize a rede 5GHz',
        paragraphs: [
          'Joga pelo celular e não usa cabo? Garanta que o smartphone esteja conectado na rede Wi-Fi 5GHz e jogue próximo ao roteador. Essa frequência entrega mais velocidade com menos interferência em curtas distâncias.',
        ],
      },
      {
        heading: '3. Cuidado com downloads em segundo plano',
        paragraphs: [
          'Se outros dispositivos estão baixando atualizações pesadas ou fazendo streaming em 4K simultaneamente em um plano apertado, a latência pode oscilar durante a partida.',
          'Antes de abrir a ranqueada, verifique se Steam, Epic Games, consoles ou atualizações automáticas do sistema não estão puxando banda em silêncio.',
        ],
      },
      {
        heading: '4. O poder da Fibra Óptica',
        paragraphs: [
          'Para ter latência baixa de verdade, a tecnologia da conexão faz toda a diferença. A rede 100% fibra óptica da Toaí Telecom sofre mínima interferência externa e entrega pacotes de dados com estabilidade contínua.',
        ],
      },
    ],
    closingHeading: 'Chega de passar raiva nas ranqueadas!',
    closingText:
      'Quer mais estabilidade e ping baixo para o seu setup? Confira os planos de 600 Mega e 800 Mega da Toaí Telecom e jogue sem interrupções.',
    ctaType: 'plans',
    ctaLabel: 'Ver planos ideais para jogar',
  },
]

/* --------------------------------------------------------------------------
   PÁGINA SOBRE NÓS (Adaptada à identidade visual V2 da Toaí Telecom)
   -------------------------------------------------------------------------- */
export const ABOUT_PAGE_DATA = {
  hero: {
    titlePrefix: 'Conectando pessoas através da ',
    titleAccent: 'tecnologia.',
    lead: 'Internet 100% fibra óptica com atendimento local, transparente e próximo de você na Grande Vitória.',
    photo: publicAsset('images/v2/institucional-fachada.webp'),
    photoAlt: 'Fachada da central Toaí Telecom na Grande Vitória',
  },
  story: {
    heading: 'Sobre a Toaí Telecom',
    photo: publicAsset('images/v2/institucional-evento.webp'),
    photoAlt: 'Equipe e estrutura da Toaí Telecom no Espírito Santo',
    paragraphs: [
      {
        prefix: 'A Toaí Telecom nasceu com o propósito de levar internet ',
        strong: '100% fibra óptica',
        suffix: ' com estabilidade real e atendimento próximo para casas, empresas e eventos na Grande Vitória.',
      },
      {
        prefix: 'Operamos com ',
        strong: 'licença da Anatel (SCM)',
        suffix: ' e rede própria monitorada, entregando velocidade consistente para trabalhar, estudar, assistir e jogar sem dor de cabeça.',
      },
      {
        prefix: 'Nossa central e nossa equipe técnica ficam no ',
        strong: 'Espírito Santo',
        suffix: ', prontas para resolver tudo com agilidade, linguagem clara e gente de verdade do outro lado.',
      },
      {
        prefix: 'Acreditamos que uma boa conexão transforma o dia a dia. Por isso unimos ',
        strong: 'tecnologia atual, clareza nos planos e respeito',
        suffix: ' em cada atendimento.',
      },
    ],
  },
  missionVisionValues: [
    {
      id: 'missao',
      icon: 'Target',
      tone: 'blue',
      title: 'Missão',
      description:
        'Conectar casas, empresas e eventos com internet 100% fibra óptica de alta estabilidade, unindo tecnologia atual e atendimento humano de verdade.',
    },
    {
      id: 'visao',
      icon: 'Eye',
      tone: 'orange',
      title: 'Visão',
      description:
        'Ser a operadora referência em qualidade de conexão, transparência e proximidade na Grande Vitória e em todo o Espírito Santo.',
    },
    {
      id: 'valores',
      icon: 'HeartHandshake',
      tone: 'mint',
      title: 'Valores',
      description:
        'Transparência sem letras miúdas, agilidade no suporte, respeito com cada cliente e paixão por inovar todos os dias.',
    },
  ],
  pillars: {
    heading: 'Nossos pilares',
    subtitle: 'O que guia cada instalação, cada atendimento e cada plano da Toaí Telecom.',
    items: [
      {
        id: 'preco-velocidade-atendimento',
        icon: 'Gauge',
        title: 'Preço, velocidade e atendimento',
        description:
          'Preço justo, alta velocidade e ótimo atendimento são nossos pilares. Você não precisa abrir mão da qualidade para pagar menos. Nosso compromisso é com a sua satisfação e confiança.',
      },
      {
        id: 'mais-tecnologia',
        icon: 'Cpu',
        title: 'Mais tecnologia',
        description:
          'Somos apaixonados por inovação, e isso se reflete na qualidade da sua conexão. Buscamos sempre estar à frente no mercado de telecom para entregar a melhor experiência.',
      },
      {
        id: 'sem-letras-miudas',
        icon: 'ShieldCheck',
        title: 'Sem letras miúdas',
        description:
          'Transparência é a base da nossa relação. Explicamos planos, prazos e condições com clareza para você fazer escolhas conscientes, sem surpresas e sem pressão.',
      },
    ],
  },
  careers: {
    eyebrow: 'Trabalhe conosco',
    heading: 'Quer fazer parte da nossa equipe?',
    description:
      'Estamos sempre em busca de novos talentos no Espírito Santo. Envie seu currículo para uma de nossas vagas.',
    ctaLabel: 'Enviar currículo',
    whatsappMessage:
      'Olá! Vi a página Sobre Nós no site da Toaí Telecom e gostaria de enviar meu currículo para trabalhar com vocês.',
    emailSubject: 'Currículo - Trabalhe Conosco Toaí Telecom',
  },
}

/* --------------------------------------------------------------------------
   PERGUNTAS FREQUENTES (Exclusivas na Área do cliente, 1 a 2 frases curtas)
   -------------------------------------------------------------------------- */
export const FAQ_ITEMS = [
  {
    id: 'segunda-via',
    question: 'Como tiro a 2ª via ou o Pix?',
    answer:
      'Use o atalho 2ª via e Pix acima ou chame nosso WhatsApp (27) 4042-8624 para receber na hora.',
    defaultOpen: true,
  },
  {
    id: 'senha-wifi',
    question: 'Como mudar a senha do meu Wi-Fi?',
    answer:
      'Fale com nosso suporte técnico pelo WhatsApp para fazermos o ajuste remoto junto com você.',
    defaultOpen: false,
  },
  {
    id: 'luz-los',
    question: 'A luz vermelha (LOS) do roteador acendeu. O que fazer?',
    answer:
      'Verifique se o cabo de fibra está firme e sem dobras. Se a luz continuar vermelha, chame nosso suporte pelo WhatsApp.',
    defaultOpen: false,
  },
  {
    id: 'prazo-instalacao',
    question: 'Quanto tempo leva para instalar?',
    answer:
      'Assim que confirmamos a cobertura no seu CEP, combinamos o melhor dia e horário pelo WhatsApp.',
    defaultOpen: false,
  },
  {
    id: 'wifi-incluso',
    question: 'O roteador Wi-Fi está incluso?',
    answer:
      'Sim, em todos os planos. Se precisar de suporte, configuração ou troca, nossa equipe resolve.',
    defaultOpen: false,
  },
  {
    id: 'upgrade-chip',
    question: 'Posso mudar de plano ou pedir o chip Toaí Móvel?',
    answer:
      'Sim. Você pode aumentar sua velocidade ou pedir o chip Toaí Móvel diretamente pelo nosso WhatsApp.',
    defaultOpen: false,
  },
  {
    id: 'limite-consumo',
    question: 'A internet tem limite de uso?',
    answer:
      'Não. Você navega à vontade, sem franquia nem redução de velocidade.',
    defaultOpen: false,
  },
]

/* --------------------------------------------------------------------------
   PARÂMETROS DO WORKFLOW DE ADESÃO (Bureau TEIAH)
   -------------------------------------------------------------------------- */
export const ADHESION_WORKFLOW_CONFIG = {
  creditBureau: 'TEIAH',
  creditCheckLabel: 'Consultar CPF na TEIAH',
  resolveIxcPlanLabel: 'Escolher plano e confirmar pedido',
  inconclusiveCreditNote:
    'Não conseguimos confirmar seu CPF agora. Seu pedido ficou salvo e concluímos com você pelo WhatsApp.',
  reviewOfferLabel: 'Confira seu pedido antes de confirmar.',
  gatewayRetryNote:
    'Pagamento expirado ou recusado: você pode tentar novamente neste pedido.',
  recurrencePrompt: 'Deseja ativar a cobrança mensal no cartão?',
  steps: [
    { number: 1, key: 'address', label: 'Endereço', shortTitle: 'Onde será a instalação?' },
    { number: 2, key: 'plans', label: 'Plano', shortTitle: 'Escolha seu plano' },
    { number: 3, key: 'customer', label: 'Seus dados', shortTitle: 'Dados do titular' },
    { number: 4, key: 'payment', label: 'Pagamento', shortTitle: 'Confira seu pedido' },
    { number: 5, key: 'done', label: 'Pronto', shortTitle: 'Pedido confirmado!' },
  ],
  advancePaymentTargetItem: '1ª mensalidade',
  paymentTimeoutSeconds: 300,
  defaultDemoLookupCeps: {
    '29162450': {
      cep: '29162-450',
      street: 'Rua Pau Brasil',
      neighborhood: 'Parque Residencial Laranjeiras',
      city: 'Serra',
      uf: 'ES',
      viability: 'viable',
    },
  },
}
