/* ==========================================================================
   TOAÍ TELECOM: FONTE ÚNICA DE DADOS v3 (Gemini Frontend Design)
   Sentence case, títulos inteiros orientados a benefício, zero travessões
   ========================================================================== */

const BASE_URL = import.meta.env?.BASE_URL || './'

/**
 * Resolve caminho de ativo público em `public/` respeitando `base: './'` do Vite.
 * @param {string} relativePath Ex: 'brand/logo-completa.svg' ou 'images/embaixadora-hero.webp'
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
  legalName: 'Toaí Telecomunicações Ltda.',
  region: 'Grande Vitória e Região, ES',
  copyrightYear: 2026,
  logos: {
    completa: publicAsset('brand/logo-completa.svg'),
    completaWhite: publicAsset('brand/logo-completa-white.svg'),
    complete: publicAsset('brand/logo-completa.svg'),
    completeWhite: publicAsset('brand/logo-completa-white.svg'),
    positive: publicAsset('brand/logo-completa.svg'),
    negative: publicAsset('brand/logo-completa-white.svg'),
    wordmark: publicAsset('brand/logo-wordmark.svg'),
    wordmarkWhite: publicAsset('brand/logo-wordmark-white.svg'),
    wordmarkNegative: publicAsset('brand/logo-wordmark-negative.svg'),
    symbolSmile: publicAsset('brand/symbol-smile.svg'),
    symbolSmileWhite: publicAsset('brand/symbol-smile-white.svg'),
    smileArc: publicAsset('brand/smile-arc.svg'),
    favicon: publicAsset('brand/favicon.svg'),
    faviconPng: publicAsset('brand/favicon.png'),
  },
  ambassador: {
    hero: publicAsset('images/embaixadora-hero.webp'),
    b2b: publicAsset('images/embaixadora-b2b.webp'),
  },
  heroCasal: publicAsset('images/hero-casal.webp'),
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
  subscriberPortalUrl:
    'https://wa.me/552740428624?text=Ol%C3%A1%21%20Quero%20acessar%20a%202%C2%AA%20via%20ou%20atendimento%20do%20assinante%20Toa%C3%AD.',
  subscriberPortalLabel: 'Área do cliente',
  secondCopyLabel: '2ª via',
  instagramUrl: 'https://www.instagram.com/',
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
  { id: 'solucoes', label: 'Quem somos', href: '#quem-somos' },
  { id: 'atendimento', label: 'Atendimento', href: '#atendimento' },
  { id: 'empresas', label: 'Empresas', href: '#empresas' },
  { id: 'duvidas', label: 'Dúvidas', href: '#duvidas' },
]

/* --------------------------------------------------------------------------
   PLANOS RESIDENCIAIS OFICIAIS (100, 300 e 600 Mega)
   Cada card diz pra quem serve e o que só ele tem; o comum vai na nota abaixo
   -------------------------------------------------------------------------- */
export const PLAN_COMPARISON_ROWS = [
  { key: 'wifi', label: 'Equipamento Wi-Fi' },
  { key: 'extra', label: 'Diferencial do plano' },
]

export const RESIDENTIAL_PLANS = [
  {
    id: '100',
    ixcPlanId: 'TOAI-RES-100',
    name: 'Redes sociais, aula online e streaming em uma TV',
    tierLabel: 'Para o dia a dia',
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
    wifiSpec: 'Roteador Wi-Fi dual band',
    audience: 'Dia a dia',
    shortDescription: 'Redes sociais, aula online e streaming em uma TV.',
    ctaLabel: 'Quero o 100 Mega',
    features: [
      { key: 'wifi', label: 'Roteador Wi-Fi dual band', included: true },
    ],
  },
  {
    id: '300',
    ixcPlanId: 'TOAI-RES-300',
    name: 'Quem trabalha de casa e tem TV 4K na sala',
    tierLabel: 'Trabalho e 4K',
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
    wifiSpec: 'Roteador Wi-Fi dual band',
    audience: 'Trabalho e 4K',
    shortDescription: 'Quem trabalha de casa e tem TV 4K na sala.',
    ctaLabel: 'Quero o 300 Mega',
    features: [
      { key: 'wifi', label: 'Roteador Wi-Fi dual band', included: true },
      { key: 'extra', label: 'Upload bom pra videochamada e envio de arquivos', included: true },
    ],
  },
  {
    id: '600',
    ixcPlanId: 'TOAI-RES-600',
    name: 'Todo mundo conectado, game e 4K sem disputa',
    tierLabel: 'Casa cheia',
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
    wifiSpec: 'Roteador Wi-Fi de alta performance',
    audience: 'Casa cheia',
    shortDescription: 'Todo mundo conectado, game e 4K sem disputa.',
    ctaLabel: 'Quero o 600 Mega',
    features: [
      { key: 'wifi', label: 'Roteador Wi-Fi de alta performance', included: true, emphasized: true },
      { key: 'extra', label: 'Atendimento com prioridade no suporte', included: true, emphasized: true },
    ],
  },
]

/* --------------------------------------------------------------------------
   SOLUÇÕES EMPRESARIAIS (Linguagem direta sem campos inventados)
   -------------------------------------------------------------------------- */
export const BUSINESS_PLANS = [
  {
    id: 'b2b-pro-600',
    name: 'Fibra para empresas',
    subject: 'internet-empresarial',
    badge: null,
    tierLabel: 'Lojas, clínicas e escritórios',
    speedNumber: '600',
    speedUnit: 'Mega',
    priceLabel: 'Preço sob consulta',
    shortDescription: 'Internet estável pra maquininha, sistema na nuvem e equipe trabalhando ao mesmo tempo.',
    highlights: [
      'Atendimento técnico com prioridade',
      'Wi-Fi dimensionado pro tamanho do espaço',
      'Nota fiscal no CNPJ',
    ],
    ctaLabel: 'Pedir proposta',
  },
  {
    id: 'b2b-dedicado',
    name: 'Link dedicado',
    subject: 'link-dedicado',
    badge: null,
    tierLabel: 'IP fixo e SLA',
    speedNumber: 'Mesma',
    speedUnit: 'velocidade pra baixar e enviar',
    priceLabel: 'Projeto sob medida',
    shortDescription: 'Banda só da sua empresa, sem dividir com ninguém, com monitoramento o tempo todo.',
    highlights: [
      'Upload igual ao download',
      'IP fixo pra VPN, câmeras e servidores',
      'SLA em contrato para reparo prioritário',
    ],
    ctaLabel: 'Cotar link dedicado',
  },
  {
    id: 'b2b-eventos',
    name: 'Internet para eventos',
    subject: 'eventos',
    badge: null,
    tierLabel: 'Por dia ou temporada',
    speedNumber: 'Sob medida',
    speedUnit: 'pro tamanho do evento',
    priceLabel: 'Por diária ou período',
    shortDescription: 'Internet e Wi-Fi pra feira, show, congresso ou transmissão ao vivo.',
    highlights: [
      'Banda separada só pra transmissão',
      'Rede isolada pra maquininha e bilheteria: o Pix não cai na hora da fila',
      'Acompanhamento técnico para o evento',
    ],
    ctaLabel: 'Falar sobre meu evento',
  },
]

export const BUSINESS_SOLUTIONS = [
  {
    id: 'link-dedicado',
    subject: 'link-dedicado',
    icon: 'Server',
    title: 'Link dedicado',
    description: 'Banda exclusiva, IP fixo e SLA em contrato. Pra quem roda sistema, VPN ou servidor.',
    ctaLabel: 'Cotar link dedicado',
  },
  {
    id: 'operacao-acompanhada',
    subject: 'internet-empresarial',
    icon: 'ShieldCheck',
    title: 'Fibra para CNPJ',
    description: 'Nosso técnico visita o local antes, dimensiona o Wi-Fi e acompanha a ativação. Serve pra loja, escritório e condomínio.',
    ctaLabel: 'Falar com um consultor',
  },
  {
    id: 'eventos-temporarios',
    subject: 'eventos',
    icon: 'Radio',
    title: 'Eventos',
    description: 'Internet temporária pra transmissão ao vivo, credenciamento e Wi-Fi do público.',
    ctaLabel: 'Falar sobre meu evento',
  },
]

/* --------------------------------------------------------------------------
   QUEM SOMOS: QUATRO PROVEDORES DAQUI VIRARAM UM SÓ (4 em 1)
   -------------------------------------------------------------------------- */
export const ORIGIN_STORY = {
  code: '4 em 1',
  conceptTitle: 'Quatro provedores daqui viraram um só',
  eyebrow: 'Quem somos',
  headline: 'Quatro provedores daqui viraram um só',
  description:
    'NV7, Conect Mais, Conexão Link e WVN Fibra juntaram rede e equipe técnica. Agora somos a Toaí, com fibra própria e atendimento num lugar só.',
  brands: ['NV7', 'Conect Mais', 'Conexão Link', 'WVN Fibra'],
  brandsInline: 'Antes NV7, Conect Mais, Conexão Link e WVN Fibra. Agora, Toaí.',
  founders: [
    {
      id: 'nv7',
      name: 'NV7 Telecom',
      logo: publicAsset('brand/founders/nv7.webp'),
      logoFallback: publicAsset('brand/founders/nv7.png'),
      aspect: 'stacked',
    },
    {
      id: 'conect-mais',
      name: 'Conect Mais Telecom',
      logo: publicAsset('brand/founders/conect-mais.webp'),
      logoFallback: publicAsset('brand/founders/conect-mais.png'),
      aspect: 'wide',
    },
    {
      id: 'conexao-link',
      name: 'Conexão Link',
      logo: publicAsset('brand/founders/conexao-link.svg'),
      logoFallback: publicAsset('brand/founders/conexao-link.svg'),
      aspect: 'ultra-wide',
    },
    {
      id: 'wvn-fibra',
      name: 'WVN Fibra',
      logo: publicAsset('brand/founders/wvn-fibra.webp'),
      logoFallback: publicAsset('brand/founders/wvn-fibra.png'),
      aspect: 'stacked',
    },
  ],
}

export const CONSTELLATION_CARDS = [
  {
    id: 'origin',
    variant: 'navy-origin',
    code: ORIGIN_STORY.code,
    eyebrow: ORIGIN_STORY.conceptTitle,
    brands: ORIGIN_STORY.brands,
    founders: ORIGIN_STORY.founders,
    title: ORIGIN_STORY.headline,
    description: ORIGIN_STORY.description,
    actionType: 'scroll',
    href: '#planos',
    ctaLabel: 'Ver planos',
  },
]

/* --------------------------------------------------------------------------
   ATENDIMENTO HUMANO LOCAL (Linguagem direta, sem números sem fonte)
   -------------------------------------------------------------------------- */
export const SUPPORT_CENTER = {
  eyebrow: 'Atendimento',
  headline: 'Chamou, quem responde é gente. E gente daqui.',
  description: 'Nossa central fica no Espírito Santo. Quem atende conhece a rede e sabe onde fica sua rua.',
  image: publicAsset('images/atendimento-toai.webp'),
  imageAlt: 'Equipe de atendimento da Toaí Telecom na central de relacionamento',
  wallQuote: 'Conexão para o seu dia a dia.',
  manifesto: 'Pessoas que conectam pessoas.',
  kpis: [],
  quickActions: [
    {
      id: 'second-copy',
      icon: 'FileText',
      title: '2ª via e Pix',
      description: 'Peça no WhatsApp e o boleto ou o código Pix chega na hora.',
      whatsappMessage: 'Olá! Gostaria de solicitar a 2ª via da minha fatura Toaí Telecom.',
      ctaLabel: 'Pedir 2ª via',
    },
    {
      id: 'technical-support',
      icon: 'Headset',
      title: 'Internet com problema?',
      description: 'Chame no WhatsApp (27) 4042-8624 ou ligue 0800 027 8624.',
      whatsappMessage: 'Olá! Preciso de suporte técnico para minha internet Toaí Telecom.',
      ctaLabel: 'Chamar suporte',
    },
  ],
}

/* --------------------------------------------------------------------------
   PERGUNTAS FREQUENTES (Diretas, começando por sim ou não)
   -------------------------------------------------------------------------- */
export const FAQ_ITEMS = [
  {
    id: 'fusao-marcas',
    question: 'Eu era cliente da NV7, Conect Mais, Conexão Link ou WVN. O que muda pra mim?',
    answer:
      'Agora é tudo pelo WhatsApp (27) 4042-8624 e pela Área do cliente da Toaí, com mais cobertura de rede e equipe unificada.',
    defaultOpen: true,
  },
  {
    id: 'segunda-via',
    question: 'Como tiro a 2ª via ou o Pix da fatura?',
    answer:
      'Pela Área do cliente, no topo do site, ou pelo WhatsApp. Chega na hora.',
    defaultOpen: false,
  },
  {
    id: 'wifi-incluso',
    question: 'O roteador Wi-Fi está incluso?',
    answer:
      'Sim, em todos os planos. O roteador é da Toaí e fica emprestado com você enquanto durar o contrato. Se der defeito, a gente troca.',
    defaultOpen: false,
  },
  {
    id: 'prazo-instalacao',
    question: 'Como sei se a Toaí chega na minha rua?',
    answer:
      'Digite seu CEP aqui no site. Se tiver cobertura, você já escolhe o plano e a gente combina o dia da instalação pelo WhatsApp.',
    defaultOpen: false,
  },
  {
    id: 'planos-empresas-eventos',
    question: 'Vocês atendem empresa e evento?',
    answer:
      'Sim. Temos planos para CNPJ, link dedicado com IP fixo e internet temporária para eventos. Fale com um consultor pelo botão Empresas.',
    defaultOpen: false,
  },
  {
    id: 'limite-consumo',
    question: 'Tem limite de consumo?',
    answer:
      'Não. Você usa o quanto quiser, sem redução de velocidade.',
    defaultOpen: false,
  },
  {
    id: 'internet-lenta',
    question: 'Minha internet está lenta. O que eu faço?',
    answer:
      'Primeiro, desligue o roteador da tomada por 30 segundos e ligue de novo. Se continuar, chame no WhatsApp: a gente testa sua conexão à distância e, se precisar, manda um técnico.',
    defaultOpen: false,
  },
  {
    id: 'mudanca-endereco',
    question: 'Vou me mudar. Levo a internet comigo?',
    answer:
      'Se o novo endereço tiver cobertura, sim. Avise nossa equipe pelo WhatsApp para verificar disponibilidade e agendar a transferência.',
    defaultOpen: false,
  },
]

/* --------------------------------------------------------------------------
   PARÂMETROS DO WORKFLOW DE ADESÃO (Bureau TEIAH)
   -------------------------------------------------------------------------- */
export const ADHESION_WORKFLOW_CONFIG = {
  creditBureau: 'TEIAH',
  creditCheckLabel: 'Consultar crédito na TEIAH',
  resolveIxcPlanLabel: 'Escolher oferta e resolver o ID do plano de venda no IXC',
  inconclusiveCreditNote:
    'Não conseguimos concluir a análise do seu CPF agora. Seu pedido está guardado e a gente termina com você pelo WhatsApp.',
  reviewOfferLabel: 'Veja se está tudo certo antes de confirmar.',
  gatewayRetryNote:
    'Expirado ou recusado: você pode tentar novamente neste mesmo pedido.',
  recurrencePrompt: 'Quer que a mensalidade seja cobrada automático no cartão?',
  steps: [
    { number: 1, key: 'address', label: 'Endereço', shortTitle: 'Onde vai ser a instalação?' },
    { number: 2, key: 'plans', label: 'Plano', shortTitle: 'Escolha seu plano' },
    { number: 3, key: 'customer', label: 'Seus dados', shortTitle: 'Quem vai ser o titular?' },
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
