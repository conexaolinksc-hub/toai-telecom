/* ==========================================================================
   TOAÍ TELECOM — FONTE ÚNICA DE DADOS v2 (Padrão Estúdio Autoral)
   Copy enxuto (~50% menor), Sinergia 04 -> 01 com 4 logos reais e bureau TEIAH
   ========================================================================== */

const BASE_URL = import.meta.env?.BASE_URL || './'

/**
 * Resolve caminho de ativo público em `public/` respeitando `base: './'` do Vite.
 * @param {string} relativePath Ex: 'brand/logo-wordmark.svg' ou 'images/embaixadora-hero.webp'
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
  region: 'Grande Vitória e Região · ES',
  copyrightYear: 2026,
  logos: {
    // Regra expressa do Header v2: apenas 'toaí' sem moldura e sem 'Telecom'
    wordmark: publicAsset('brand/logo-wordmark.svg'),
    wordmarkWhite: publicAsset('brand/logo-wordmark-white.svg'),
    symbolSmile: publicAsset('brand/symbol-smile.svg'),
    symbolSmileWhite: publicAsset('brand/symbol-smile-white.svg'),
    smileArc: publicAsset('brand/smile-arc.svg'),
    // Mantidos para compatibilidade com rodapé/modais quando desejado
    positive: publicAsset('brand/logo-positive.svg'),
    negative: publicAsset('brand/logo-negative.svg'),
    wordmarkNegative: publicAsset('brand/logo-wordmark-negative.svg'),
    favicon: publicAsset('brand/favicon.svg'),
    faviconPng: publicAsset('brand/favicon.png'),
  },
  ambassador: {
    hero: publicAsset('images/embaixadora-hero.webp'),
    b2b: publicAsset('images/embaixadora-b2b.webp'),
  },
}

export const CHANNELS = {
  whatsappNumber: '552740428624',
  whatsappDisplay: '(27) 4042-8624',
  phone0800: '0800 027 8624',
  phoneHref: 'tel:+552740428624',
  email: 'atendimento@toaitelecom.com.br',
  emailB2b: 'empresas@toaitelecom.com.br',
  serviceHours: 'Seg a Sáb · 08h às 20h | Suporte 24h',
  regionBadge: 'Serra e Grande Vitória · ES',
  subscriberPortalUrl: 'https://wa.me/552740428624?text=Ol%C3%A1%21%20Quero%20acessar%20a%202%C2%AA%20via%20ou%20atendimento%20do%20assinante%20Toa%C3%AD.',
  subscriberPortalLabel: 'Área do Cliente',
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
  { id: 'solucoes', label: 'Soluções', href: '#solucoes' },
  { id: 'atendimento', label: 'Atendimento', href: '#atendimento' },
  { id: 'empresas', label: 'Para Empresas', href: '#empresas' },
  { id: 'duvidas', label: 'Dúvidas', href: '#duvidas' },
]

/* --------------------------------------------------------------------------
   PLANOS RESIDENCIAIS OFICIAIS (100, 300 e 600 Mega)
   Máx. 4 itens curtos por plano — ZERO repetição de Download/Upload/Wi-Fi!
   -------------------------------------------------------------------------- */
export const PLAN_COMPARISON_ROWS = [
  { key: 'fiber', label: 'Rede óptica' },
  { key: 'wifi', label: 'Equipamento Wi-Fi' },
  { key: 'usage', label: 'Perfil de uso' },
  { key: 'install', label: 'Instalação e suporte' },
]

export const RESIDENTIAL_PLANS = [
  {
    id: '100',
    ixcPlanId: 'TOAI-RES-100',
    name: 'Toaí 100 Mega',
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
    wifiSpec: 'Wi-Fi Dual Band incluso',
    audience: 'Estudo e rotina diária',
    shortDescription: 'Estabilidade todo dia para navegar, estudar e assistir.',
    ctaLabel: 'Escolher 100 Mega',
    features: [
      { key: 'fiber', label: 'Fibra pura até dentro de casa', included: true },
      { key: 'wifi', label: 'Roteador Wi-Fi Dual Band incluso', included: true },
      { key: 'usage', label: 'Até 4 dispositivos simultâneos', included: true },
      { key: 'install', label: 'Instalação grátis agendada', included: true },
    ],
  },
  {
    id: '300',
    ixcPlanId: 'TOAI-RES-300',
    name: 'Toaí 300 Mega',
    tierLabel: 'Equilíbrio',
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
    wifiSpec: 'Wi-Fi Dual Band incluso',
    audience: 'Home office e TV 4K',
    shortDescription: 'Fôlego para chamadas de vídeo e streaming em 4K.',
    ctaLabel: 'Escolher 300 Mega',
    features: [
      { key: 'fiber', label: 'Fibra pura até dentro de casa', included: true },
      { key: 'wifi', label: 'Roteador Wi-Fi Dual Band incluso', included: true },
      { key: 'usage', label: 'Até 8 telas e home office fluido', included: true },
      { key: 'install', label: 'Instalação grátis agendada', included: true },
    ],
  },
  {
    id: '600',
    ixcPlanId: 'TOAI-RES-600',
    name: 'Toaí 600 Mega',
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
    wifiSpec: 'Wi-Fi de alta performance incluso',
    audience: 'Casa toda + games e 4K',
    shortDescription: 'O dobro de velocidade por apenas +R$ 10/mês.',
    ctaLabel: 'Assinar 600 Mega',
    features: [
      { key: 'fiber', label: 'Fibra pura até dentro de casa', included: true },
      { key: 'wifi', label: 'Wi-Fi de alta performance incluso', included: true, emphasized: true },
      { key: 'usage', label: '+12 telas, jogos e múltiplos 4K', included: true, emphasized: true },
      { key: 'install', label: 'Instalação grátis + suporte prioritário', included: true, emphasized: true },
    ],
  },
]

/* --------------------------------------------------------------------------
   SOLUÇÕES EMPRESARIAIS (B2B, Link Dedicado e Eventos — textos diretos)
   -------------------------------------------------------------------------- */
export const BUSINESS_PLANS = [
  {
    id: 'b2b-pro-600',
    name: 'Fibra CNPJ 600 Mega',
    subject: 'internet-empresarial',
    badge: 'Comércio e escritórios',
    speedNumber: '600',
    speedUnit: 'Mega',
    priceLabel: 'Condição exclusiva CNPJ',
    shortDescription: 'Velocidade estável para PDVs, clínicas e equipes em nuvem.',
    highlights: [
      'Prioridade técnica para CNPJ',
      'Wi-Fi dimensionado para o ambiente',
      'Nota fiscal corporativa',
    ],
    ctaLabel: 'Solicitar proposta PJ',
  },
  {
    id: 'b2b-dedicado',
    name: 'Link Dedicado Full',
    subject: 'link-dedicado',
    badge: 'SLA · IP Fixo',
    speedNumber: '100%',
    speedUnit: 'Simétrico',
    priceLabel: 'Projeto sob medida',
    shortDescription: 'Banda exclusiva 1:1 com IP fixo e monitoramento ativo.',
    highlights: [
      'Download e upload 100% simétricos',
      'IP fixo público para VPN e servidores',
      'SLA corporativo garantido em contrato',
    ],
    ctaLabel: 'Cotar Link Dedicado',
  },
  {
    id: 'b2b-eventos',
    name: 'Internet para Eventos',
    subject: 'eventos',
    badge: 'Temporário',
    speedNumber: 'Ao',
    speedUnit: 'Vivo',
    priceLabel: 'Por diária ou período',
    shortDescription: 'Fibra e Wi-Fi de alta densidade para feiras, shows e lives.',
    highlights: [
      'Banda dedicada para transmissão',
      'Rede isolada para PIX e bilheteria',
      'Suporte técnico durante o evento',
    ],
    ctaLabel: 'Planejar evento',
  },
]

export const BUSINESS_SOLUTIONS = [
  {
    id: 'link-dedicado',
    subject: 'link-dedicado',
    icon: 'Server',
    title: 'Link dedicado simétrico',
    description: 'Banda 1:1 garantida, IP fixo e SLA para operações que não podem parar.',
    ctaLabel: 'Cotar projeto dedicado',
  },
  {
    id: 'operacao-acompanhada',
    subject: 'internet-empresarial',
    icon: 'ShieldCheck',
    title: 'Fibra corporativa CNPJ',
    description: 'Da análise técnica à ativação acompanhada na sua empresa ou condomínio.',
    ctaLabel: 'Falar com consultor PJ',
  },
  {
    id: 'eventos-temporarios',
    subject: 'eventos',
    icon: 'Radio',
    title: 'Conectividade para eventos',
    description: 'Links temporários para transmissões ao vivo, credenciamento e público.',
    ctaLabel: 'Planejar meu evento',
  },
]

/* --------------------------------------------------------------------------
   SINERGIA: 04 -> 01 (Com as 4 Logos Oficiais Reais em /brand/founders/)
   -------------------------------------------------------------------------- */
export const ORIGIN_STORY = {
  code: '04 → 01',
  conceptTitle: 'Sinergia: 04 → 01',
  eyebrow: 'SINERGIA: 04 → 01',
  headline: 'Quatro histórias locais. Uma só rede ainda mais forte.',
  description:
    'NV7, Conect Mais, Conexão Link e WVN Fibra uniram rede própria e equipes para criar a Toaí.',
  brands: ['NV7', 'Conect Mais', 'Conexão Link', 'WVN Fibra'],
  brandsInline: 'NV7 · Conect Mais · Conexão Link · WVN Fibra',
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
    id: 'home',
    variant: 'photo-large',
    eyebrow: 'FIBRA RESIDENCIAL',
    title: 'Casa conectada o tempo todo',
    description: 'Vídeo, jogos e streaming 4K fluindo juntos em todos os cômodos.',
    image: publicAsset('images/casa-conectada.webp'),
    imageAlt: 'Família conectada na sala de estar iluminada',
    actionType: 'scroll',
    href: '#planos',
    ctaLabel: 'Ver planos',
  },
  {
    id: 'origin',
    variant: 'navy-origin',
    code: ORIGIN_STORY.code,
    eyebrow: ORIGIN_STORY.eyebrow,
    brands: ORIGIN_STORY.brands,
    founders: ORIGIN_STORY.founders,
    title: ORIGIN_STORY.headline,
    description: ORIGIN_STORY.description,
    actionType: 'scroll',
    href: '#atendimento',
    ctaLabel: 'Conhecer estrutura',
  },
  {
    id: 'business',
    variant: 'tint',
    icon: 'Building2',
    eyebrow: 'EMPRESAS',
    title: 'Planos fibra para CNPJ',
    description: 'Conexão estável para vendas, nuvem e atendimento.',
    actionType: 'b2b',
    subject: 'internet-empresarial',
    ctaLabel: 'Soluções PJ',
  },
  {
    id: 'dedicated',
    variant: 'surface',
    icon: 'Network',
    eyebrow: 'MISSÃO CRÍTICA',
    title: 'Link dedicado com SLA',
    description: 'Banda simétrica garantida e IP fixo corporativo.',
    actionType: 'b2b',
    subject: 'link-dedicado',
    ctaLabel: 'Cotar projeto',
  },
  {
    id: 'events',
    variant: 'photo-wide',
    eyebrow: 'PROJETOS AO VIVO',
    title: 'Conectividade temporária para eventos',
    description: 'Infraestrutura óptica sob medida para feiras, shows e transmissões.',
    image: publicAsset('images/eventos-conexao.webp'),
    imageAlt: 'Equipe técnica operando transmissão ao vivo em evento',
    actionType: 'b2b',
    subject: 'eventos',
    ctaLabel: 'Planejar evento',
  },
]

/* --------------------------------------------------------------------------
   CENTRAL DE ATENDIMENTO HUMANO E KPIS REAIS (atendimento-toai.webp)
   -------------------------------------------------------------------------- */
export const SUPPORT_CENTER = {
  eyebrow: 'ATENDIMENTO DE VERDADE',
  headline: 'Pessoas reais prontas para resolver rápido.',
  description: 'Central própria no Espírito Santo, sem labirintos de robôs.',
  image: publicAsset('images/atendimento-toai.webp'),
  imageAlt: 'Equipe de atendimento da Toaí Telecom na central de relacionamento',
  wallQuote: 'Conexão para o seu dia a dia.',
  manifesto: 'Pessoas que conectam pessoas.',
  kpis: [
    {
      value: '96%',
      label: 'Satisfação dos clientes',
      detail: 'Avaliação real na central',
    },
    {
      value: '02:18',
      label: 'Tempo médio de espera',
      detail: 'Atendimento ágil e humano',
    },
    {
      value: '04 → 01',
      label: 'Equipes locais unidas',
      detail: 'Cobertura técnica ampliada',
    },
  ],
  quickActions: [
    {
      id: 'second-copy',
      icon: 'FileText',
      title: '2ª via e PIX rápido',
      description: 'Receba seu boleto ou código PIX em segundos.',
      whatsappMessage: 'Olá! Gostaria de solicitar a 2ª via da minha fatura Toaí Telecom.',
      ctaLabel: 'Pedir 2ª via',
    },
    {
      id: 'resume-protocol',
      icon: 'SearchCheck',
      title: 'Retomar pedido',
      description: 'Continue sua assinatura de onde parou com o protocolo.',
      action: 'resume-assistant',
      ctaLabel: 'Usar protocolo TOAI',
    },
    {
      id: 'technical-support',
      icon: 'Headset',
      title: 'Suporte técnico',
      description: 'Fale direto com especialistas da nossa equipe local.',
      whatsappMessage: 'Olá! Preciso de suporte técnico para minha internet Toaí Telecom.',
      ctaLabel: 'Chamar suporte',
    },
  ],
}

/* --------------------------------------------------------------------------
   PERGUNTAS FREQUENTES (Enxutas, diretas e abertas sobre superfície limpa)
   -------------------------------------------------------------------------- */
export const FAQ_ITEMS = [
  {
    id: 'fusao-marcas',
    question: 'Sou cliente NV7, Conect Mais, Conexão Link ou WVN Fibra. O que muda?',
    answer:
      'Sua conexão segue ativa normalmente e agora conta com a rede ampliada e os canais unificados da Toaí Telecom para 2ª via, suporte e upgrades.',
    defaultOpen: true,
  },
  {
    id: 'segunda-via',
    question: 'Como emito a 2ª via da fatura ou código PIX?',
    answer:
      'Basta clicar em "Área do Cliente" no topo ou pedir pelo nosso WhatsApp oficial para receber o PIX copia e cola ou boleto na hora.',
    defaultOpen: false,
  },
  {
    id: 'wifi-incluso',
    question: 'O roteador Wi-Fi já está incluso no valor mensal?',
    answer:
      'Sim. Todos os planos já incluem roteador Wi-Fi em comodato instalado pela nossa equipe, sem taxa extra.',
    defaultOpen: false,
  },
  {
    id: 'prazo-instalacao',
    question: 'Como consulto cobertura e agendo a instalação?',
    answer:
      'Digite seu CEP no site para validar disponibilidade na hora. Ao concluir o pedido, nossa equipe confirma o agendamento pelo WhatsApp.',
    defaultOpen: false,
  },
  {
    id: 'protocolo-toai',
    question: 'Como funciona o Protocolo TOAI?',
    answer:
      'Ele é gerado logo na consulta do CEP e acompanha todo o pedido até a instalação, permitindo retomar o atendimento a qualquer momento.',
    defaultOpen: false,
  },
  {
    id: 'planos-empresas-eventos',
    question: 'Vocês atendem empresas com Link Dedicado e eventos?',
    answer:
      'Sim. Oferecemos planos CNPJ, Link Dedicado simétrico com IP fixo/SLA e links temporários sob medida para eventos.',
    defaultOpen: false,
  },
]

/* --------------------------------------------------------------------------
   PARÂMETROS DO WORKFLOW DE ADESÃO (Atualizado com Bureau TEIAH — Draw.io PDF)
   -------------------------------------------------------------------------- */
export const ADHESION_WORKFLOW_CONFIG = {
  creditBureau: 'TEIAH',
  creditCheckLabel: 'Consultar crédito na TEIAH',
  resolveIxcPlanLabel: 'Escolher oferta e resolver o ID do plano de venda no IXC',
  inconclusiveCreditNote: 'Consulta inconclusiva: aguardar nova consulta ou revisão comercial.',
  reviewOfferLabel: 'Revisar endereço, plano, mensalidade, taxas e valor a pagar hoje',
  gatewayRetryNote: 'Expirado/recusado: registrar e oferecer nova tentativa. Pendente: continuar a consulta.',
  recurrencePrompt: 'Autoriza a recorrência?',
  steps: [
    { number: 1, key: 'address', label: 'Endereço', shortTitle: 'Onde vamos instalar?' },
    { number: 2, key: 'plans', label: 'Planos', shortTitle: 'Escolha sua velocidade' },
    { number: 3, key: 'customer', label: 'Seus dados', shortTitle: 'Dados do titular' },
    { number: 4, key: 'payment', label: 'Pagamento', shortTitle: 'Resumo e confirmação' },
    { number: 5, key: 'done', label: 'Tudo pronto', shortTitle: 'Solicitação concluída' },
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
