/* ==========================================================================
   TOAÍ TELECOM: FONTE ÚNICA DE DADOS v4 (Gemini Frontend Design)
   Sentence case, títulos inteiros orientados a benefício, português natural,
   zero travessões e zero menção a fusão de marcas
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
  institutionalSummary:
    'Provedor de fibra óptica na Grande Vitória, com rede e equipe técnica próprias.',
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
  heroCasal: publicAsset('images/hero-casal.webp'),
  banners: {
    heroCasal: publicAsset('images/hero-casal.webp'),
    heroMovel: publicAsset('images/hero-movel-cafe.webp'),
    heroHomeOffice: publicAsset('images/hero-homeoffice.webp'),
    movelChip: publicAsset('images/banner-movel-chip.webp'),
    frotaStrada: publicAsset('images/banner-frota-strada.webp'),
    empresasStudio: publicAsset('images/banner-empresas-studio.webp'),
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
  { id: 'movel', label: 'Toaí Móvel', href: '#movel' },
  { id: 'atendimento', label: 'Atendimento', href: '#atendimento' },
  { id: 'empresas', label: 'Empresas', href: '#empresas' },
  { id: 'duvidas', label: 'Dúvidas', href: '#duvidas' },
]

/* --------------------------------------------------------------------------
   PLANOS RESIDENCIAIS OFICIAIS (100, 300 e 600 Mega)
   Sem apps inclusos; 3 benefícios reais, equilibrados e profissionais por card
   -------------------------------------------------------------------------- */
export const PLAN_COMPARISON_ROWS = [
  { key: 'usage', label: 'Perfil de uso' },
  { key: 'wifi', label: 'Equipamento Wi-Fi' },
  { key: 'support', label: 'Ativação e suporte' },
]

export const RESIDENTIAL_PLANS = [
  {
    id: '100',
    ixcPlanId: 'TOAI-RES-100',
    name: 'Ideal para redes sociais, aulas online e streaming em uma TV',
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
    wifiSpec: 'Roteador Wi-Fi dual band em comodato',
    audience: 'Essencial',
    shortDescription: 'Ideal para redes sociais, aulas online e streaming em uma TV.',
    ctaLabel: 'Quero o 100 Mega',
    highlights: [
      'Ideal para redes sociais, aulas online e streaming em uma TV',
      'Roteador Wi-Fi dual band em comodato',
      'Instalação grátis na área de cobertura',
    ],
    features: [
      {
        key: 'usage',
        label: 'Ideal para redes sociais, aulas online e streaming em uma TV',
        included: true,
      },
      {
        key: 'wifi',
        label: 'Roteador Wi-Fi dual band em comodato',
        included: true,
      },
      {
        key: 'support',
        label: 'Instalação grátis na área de cobertura',
        included: true,
      },
    ],
  },
  {
    id: '300',
    ixcPlanId: 'TOAI-RES-300',
    name: 'Estável para home office, reuniões e TV em 4K',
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
    wifiSpec: 'Roteador Wi-Fi dual band em comodato',
    audience: 'Casa conectada',
    shortDescription: 'Estável para home office, reuniões e TV em 4K.',
    ctaLabel: 'Quero o 300 Mega',
    highlights: [
      'Estável para home office, reuniões e TV em 4K',
      'Upload de 150 Mega para videochamadas e envio de arquivos',
      'Roteador Wi-Fi dual band e instalação grátis',
    ],
    features: [
      {
        key: 'usage',
        label: 'Estável para home office, reuniões e TV em 4K',
        included: true,
      },
      {
        key: 'wifi',
        label: 'Upload de 150 Mega para videochamadas e envio de arquivos',
        included: true,
      },
      {
        key: 'support',
        label: 'Roteador Wi-Fi dual band e instalação grátis',
        included: true,
      },
    ],
  },
  {
    id: '600',
    ixcPlanId: 'TOAI-RES-600',
    name: 'Casa inteira conectada, jogos online e 4K simultâneo',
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
    wifiSpec: 'Roteador Wi-Fi de alta performance em comodato',
    audience: 'Mais escolhido',
    shortDescription: 'Casa inteira conectada, jogos online e 4K simultâneo.',
    ctaLabel: 'Quero o 600 Mega',
    highlights: [
      'Casa inteira conectada, jogos online e 4K simultâneo',
      'Roteador Wi-Fi de alta performance em comodato',
      'Atendimento prioritário no suporte e instalação grátis',
    ],
    features: [
      {
        key: 'usage',
        label: 'Casa inteira conectada, jogos online e 4K simultâneo',
        included: true,
        emphasized: true,
      },
      {
        key: 'wifi',
        label: 'Roteador Wi-Fi de alta performance em comodato',
        included: true,
        emphasized: true,
      },
      {
        key: 'support',
        label: 'Atendimento prioritário no suporte e instalação grátis',
        included: true,
        emphasized: true,
      },
    ],
  },
]

/* --------------------------------------------------------------------------
   CAMPANHA TOAÍ MÓVEL (Submarca oficial com chip nacional e portabilidade)
   -------------------------------------------------------------------------- */
export const MOBILE_OFFER = {
  id: 'toai-movel',
  name: 'Toaí Móvel',
  headline: 'Leve a Toaí no seu celular.',
  description:
    'Chip Toaí Móvel com cobertura nacional, portabilidade descomplicada e atendimento humano pelo mesmo WhatsApp da sua internet.',
  image: publicAsset('images/banner-movel-chip.webp'),
  imageAlt: 'Cliente sorrindo e apresentando o chip Toaí Móvel',
  heroImage: publicAsset('images/hero-movel-cafe.webp'),
  ctaLabel: 'Quero o chip Toaí Móvel',
  whatsappMessage: 'Olá! Quero conhecer os planos e pedir o chip Toaí Móvel.',
  whatsappHref: buildWhatsAppUrl('Olá! Quero conhecer os planos e pedir o chip Toaí Móvel.'),
}

/* --------------------------------------------------------------------------
   SOLUÇÕES EMPRESARIAIS (Português natural e profissional)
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
    shortDescription:
      'Internet estável para maquininha, sistema em nuvem e equipe trabalhando ao mesmo tempo.',
    highlights: [
      'Atendimento técnico prioritário',
      'Wi-Fi dimensionado para o tamanho do espaço',
      'Nota fiscal emitida no CNPJ',
    ],
    ctaLabel: 'Solicitar proposta',
  },
  {
    id: 'b2b-dedicado',
    name: 'Link dedicado',
    subject: 'link-dedicado',
    badge: null,
    tierLabel: 'IP fixo e SLA',
    speedNumber: 'Simétrica',
    speedUnit: 'mesma velocidade de download e de upload',
    priceLabel: 'Projeto sob medida',
    shortDescription:
      'Banda exclusiva da sua empresa, sem compartilhamento e com monitoramento contínuo.',
    highlights: [
      'Velocidade de upload igual à de download',
      'IP fixo para VPN, câmeras e servidores',
      'SLA em contrato para reparo prioritário',
    ],
    ctaLabel: 'Cotar link dedicado',
  },
  {
    id: 'b2b-eventos',
    name: 'Internet para eventos',
    subject: 'eventos',
    badge: null,
    tierLabel: 'Por diária ou temporada',
    speedNumber: 'Sob medida',
    speedUnit: 'para o porte do evento',
    priceLabel: 'Por diária ou período',
    shortDescription:
      'Estrutura óptica e Wi-Fi para feiras, shows, congressos e transmissões ao vivo.',
    highlights: [
      'Banda dedicada para transmissão ao vivo',
      'Rede isolada para maquininhas, Pix e bilheteria',
      'Acompanhamento técnico durante o evento',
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
    description:
      'Banda exclusiva simétrica, IP fixo e SLA em contrato para quem roda sistemas, VPN ou servidores.',
    ctaLabel: 'Cotar link dedicado',
  },
  {
    id: 'operacao-acompanhada',
    subject: 'internet-empresarial',
    icon: 'ShieldCheck',
    title: 'Fibra para CNPJ',
    description:
      'Dimensionamento técnico do Wi-Fi, nota fiscal corporativa e prioridade no suporte para lojas, escritórios e clínicas.',
    ctaLabel: 'Falar com um consultor',
  },
  {
    id: 'eventos-temporarios',
    subject: 'eventos',
    icon: 'Radio',
    title: 'Eventos e transmissões',
    description:
      'Estrutura óptica temporária para feiras, shows, credenciamento, bilheteria Pix e transmissões ao vivo.',
    ctaLabel: 'Falar sobre meu evento',
  },
]

/* --------------------------------------------------------------------------
   FROTA PRÓPRIA E ATENDIMENTO LOCAL NO ESPÍRITO SANTO
   -------------------------------------------------------------------------- */
export const SUPPORT_CENTER = {
  headline: 'Rede própria, frota na rua e atendimento daqui.',
  description:
    'Nossa central e nossa equipe técnica ficam no Espírito Santo. Do agendamento ao suporte, você fala direto com quem resolve.',
  image: publicAsset('images/banner-frota-strada.webp'),
  imageAlt: 'Veículo oficial da frota técnica Toaí Telecom em deslocamento na Grande Vitória',
  imageCaption: 'Frota identificada e equipe técnica própria atendendo na Grande Vitória.',
  bannerEmpresas: publicAsset('images/banner-empresas-studio.webp'),
  wallQuote: 'Conexão para o seu dia a dia.',
  manifesto: 'Pessoas que conectam pessoas.',
  kpis: [],
  quickActions: [
    {
      id: 'second-copy',
      icon: 'FileText',
      title: '2ª via e Pix',
      description: 'Solicite no WhatsApp e receba o boleto ou o código Pix na hora.',
      whatsappMessage: 'Olá! Gostaria de solicitar a 2ª via da minha fatura Toaí Telecom.',
      ctaLabel: 'Pedir 2ª via',
    },
    {
      id: 'resume-order',
      icon: 'Search',
      title: 'Continuar meu pedido',
      description: 'Já iniciou uma contratação? Retome com seu protocolo ou CPF.',
      action: 'resume-assistant',
      ctaLabel: 'Retomar pedido',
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
   PERGUNTAS FREQUENTES (6 perguntas reais, diretas e objetivas)
   -------------------------------------------------------------------------- */
export const FAQ_ITEMS = [
  {
    id: 'prazo-instalacao',
    question: 'Qual é o prazo para instalar a internet?',
    answer:
      'Consulte seu CEP aqui no site para confirmar a disponibilidade na sua rua. Com o cadastro aprovado, nossa equipe agenda a instalação rapidamente conforme o melhor turno para você.',
    defaultOpen: true,
  },
  {
    id: 'segunda-via',
    question: 'Como tiro a 2ª via ou o Pix da fatura?',
    answer:
      'Pelo botão Área do cliente no topo do site ou direto no WhatsApp (27) 4042-8624. Você recebe o código Pix ou o boleto atualizado na hora.',
    defaultOpen: false,
  },
  {
    id: 'wifi-incluso',
    question: 'O roteador Wi-Fi está incluso?',
    answer:
      'Sim, em todos os planos residenciais. O roteador Wi-Fi é instalado pela Toaí em regime de comodato sem custo extra de aluguel e conta com manutenção da nossa equipe.',
    defaultOpen: false,
  },
  {
    id: 'chip-celular',
    question: 'Vocês também têm chip de celular?',
    answer:
      'Sim. Com o Toaí Móvel você conta com cobertura nacional, portabilidade simples do seu número atual e atendimento humano pelo mesmo WhatsApp da sua internet.',
    defaultOpen: false,
  },
  {
    id: 'limite-consumo',
    question: 'Tem limite de consumo ou redução de velocidade?',
    answer:
      'Não. Os planos de fibra óptica da Toaí são ilimitados: você navega, trabalha e assiste em 4K o mês inteiro sem franquia de dados e sem redução de velocidade.',
    defaultOpen: false,
  },
  {
    id: 'planos-empresas-eventos',
    question: 'Vocês atendem empresas e eventos?',
    answer:
      'Sim. Atendemos empresas com fibra óptica para CNPJ, link dedicado com IP fixo e SLA em contrato, além de internet temporária dimensionada para feiras, shows e transmissões ao vivo.',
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
    'Não conseguimos concluir a análise automática do seu CPF agora. Seu pedido está salvo e nossa equipe finaliza com você pelo WhatsApp.',
  reviewOfferLabel: 'Confira os dados do seu pedido antes de confirmar.',
  gatewayRetryNote:
    'Pagamento expirado ou recusado: você pode tentar novamente neste mesmo pedido.',
  recurrencePrompt: 'Deseja ativar a cobrança automática mensal no cartão?',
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
