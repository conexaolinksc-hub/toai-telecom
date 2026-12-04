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
    mascoteTecnico: publicAsset('images/mascote-tecnico-toai.png'),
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
  { id: 'planos', label: 'Planos', href: '#planos' },
  { id: 'movel', label: 'Toaí Móvel', href: '#movel' },
  { id: 'atendimento', label: 'Atendimento', href: '#atendimento' },
  { id: 'empresas', label: 'Empresas', href: '#empresas' },
  { id: 'blog', label: 'Blog', href: '#blog' },
]

/* --------------------------------------------------------------------------
   PLANOS RESIDENCIAIS OFICIAIS (100, 300 e 600 Mega)
   Sem apps inclusos; 3 benefícios curtos e diretos de 1 linha por card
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
    name: 'Redes sociais, estudos e streaming',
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
    shortDescription: 'Redes sociais, estudos e streaming.',
    ctaLabel: 'Quero o 100 Mega',
    highlights: [
      'Redes sociais, estudos e streaming',
      'Roteador Wi-Fi incluso',
      'Instalação grátis',
    ],
    features: [
      { key: 'usage', label: 'Redes sociais, estudos e streaming', included: true },
      { key: 'wifi', label: 'Roteador Wi-Fi incluso', included: true },
      { key: 'support', label: 'Instalação grátis', included: true },
    ],
  },
  {
    id: '300',
    ixcPlanId: 'TOAI-RES-300',
    name: 'Home office, videochamadas e TV 4K',
    tierLabel: 'Casa conectada',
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
    audience: 'Casa conectada',
    shortDescription: 'Home office, videochamadas e TV 4K.',
    ctaLabel: 'Quero o 300 Mega',
    highlights: [
      'Home office, videochamadas e TV 4K',
      'Roteador Wi-Fi incluso',
      'Instalação grátis',
    ],
    features: [
      { key: 'usage', label: 'Home office, videochamadas e TV 4K', included: true },
      { key: 'wifi', label: 'Roteador Wi-Fi incluso', included: true },
      { key: 'support', label: 'Instalação grátis', included: true },
    ],
  },
  {
    id: '600',
    ixcPlanId: 'TOAI-RES-600',
    name: 'Várias telas, jogos e 4K ao mesmo tempo',
    tierLabel: 'Mais escolhido',
    badge: 'Mais escolhido',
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
    audience: 'Mais escolhido',
    shortDescription: 'Várias telas, jogos e 4K ao mesmo tempo.',
    ctaLabel: 'Quero o 600 Mega',
    highlights: [
      'Várias telas, jogos e 4K ao mesmo tempo',
      'Wi-Fi de maior alcance incluso',
      'Instalação grátis e suporte prioritário',
    ],
    features: [
      {
        key: 'usage',
        label: 'Várias telas, jogos e 4K ao mesmo tempo',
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
   BLOG DICAS DO TÉCNICO (Atalho editorial na Home e na Área do cliente)
   -------------------------------------------------------------------------- */
export const BLOG_TECH_TIPS = [
  {
    id: 'dicas-wifi',
    title: '5 dicas de Wi-Fi',
    summary: 'Guia prático para otimizar sua navegação diária.',
    image: publicAsset('images/blog-dicas-wifi.jpg'),
    alt: 'Ambiente residencial com boa cobertura de Wi-Fi',
  },
  {
    id: 'internet-lenta-plano',
    title: 'Internet lenta ou plano pequeno?',
    summary: 'Como saber a hora certa de aumentar o plano.',
    image: publicAsset('images/blog-plano-velocidade.jpg'),
    alt: 'Casa conectada com vários dispositivos usando internet fibra',
  },
  {
    id: 'proteja-rede-wifi',
    title: 'Proteja sua rede Wi-Fi',
    summary: 'Passos essenciais para blindar sua conexão contra invasores.',
    image: publicAsset('images/blog-proteja-wifi.jpg'),
    alt: 'Smartphone e roteador representando segurança na rede Wi-Fi',
  },
  {
    id: 'internet-para-gamers',
    title: 'Internet para gamers',
    summary: 'O segredo para jogar com ping baixo e máxima estabilidade.',
    image: publicAsset('images/blog-gamers.jpg'),
    alt: 'Setup gamer conectado com internet fibra de baixa latência',
  },
]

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
