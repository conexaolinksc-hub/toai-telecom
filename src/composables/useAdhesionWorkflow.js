import { computed, getCurrentInstance, onBeforeUnmount, reactive, ref } from 'vue'
import {
  ADHESION_WORKFLOW_CONFIG,
  RESIDENTIAL_PLANS,
  buildWhatsAppUrl,
  formatCep,
  generateToaiProtocol,
} from '../data/siteData.js'

const ORDERS_STORAGE_KEY = 'toai_adhesion_orders_v1'
const ACTIVE_PROTOCOL_KEY = 'toai_adhesion_active_protocol_v1'

/**
 * Base local instantânea de contingência para CEPs da Grande Vitória / ES,
 * garantindo preenchimento imediato caso a API ViaCEP esteja indisponível.
 */
const LOCAL_CEP_FALLBACKS = {
  '29162450': {
    cep: '29162-450',
    street: 'Rua Pau Brasil',
    neighborhood: 'Parque Residencial Laranjeiras',
    city: 'Serra',
    uf: 'ES',
  },
  '29165680': {
    cep: '29165-680',
    street: 'Avenida Central',
    neighborhood: 'Parque Residencial Laranjeiras',
    city: 'Serra',
    uf: 'ES',
  },
  '29055130': {
    cep: '29055-130',
    street: 'Avenida Rio Branco',
    neighborhood: 'Santa Lúcia',
    city: 'Vitória',
    uf: 'ES',
  },
  '29101010': {
    cep: '29101-010',
    street: 'Avenida Champagnat',
    neighborhood: 'Praia da Costa',
    city: 'Vila Velha',
    uf: 'ES',
  },
  '29150010': {
    cep: '29150-010',
    street: 'Avenida Expedito Garcia',
    neighborhood: 'Campo Grande',
    city: 'Cariacica',
    uf: 'ES',
  },
  '29135000': {
    cep: '29135-000',
    street: 'Avenida Florentino Avidos',
    neighborhood: 'Centro',
    city: 'Viana',
    uf: 'ES',
  },
  '29200010': {
    cep: '29200-010',
    street: 'Avenida Joaquim da Silva Lima',
    neighborhood: 'Centro',
    city: 'Guarapari',
    uf: 'ES',
  },
}

/* --------------------------------------------------------------------------
   UTILITÁRIOS DE MÁSCARA, VALIDAÇÃO E FORMATAÇÃO
   -------------------------------------------------------------------------- */

export function onlyDigits(value = '') {
  return String(value).replace(/\D/g, '')
}

export function formatCpf(value = '') {
  const digits = onlyDigits(value).slice(0, 11)
  if (digits.length <= 3) return digits
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`
  if (digits.length <= 9) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`
  }
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`
}

/**
 * Validação matemática oficial dos dígitos verificadores do CPF (Módulo 11).
 * Rejeita sequências repetidas (ex.: 111.111.111-11) e dígitos inválidos.
 */
export function isValidCpf(value = '') {
  const digits = onlyDigits(value)
  if (digits.length !== 11) return false
  if (/^(\d)\1{10}$/.test(digits)) return false

  let sum1 = 0
  for (let i = 0; i < 9; i += 1) {
    sum1 += Number(digits[i]) * (10 - i)
  }
  let check1 = (sum1 * 10) % 11
  if (check1 === 10) check1 = 0
  if (check1 !== Number(digits[9])) return false

  let sum2 = 0
  for (let i = 0; i < 10; i += 1) {
    sum2 += Number(digits[i]) * (11 - i)
  }
  let check2 = (sum2 * 10) % 11
  if (check2 === 10) check2 = 0
  return check2 === Number(digits[10])
}

export function formatPhone(value = '') {
  const digits = onlyDigits(value).slice(0, 11)
  if (!digits.length) return ''
  if (digits.length <= 2) return `(${digits}`
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

export function isValidPhone(value = '') {
  const digits = onlyDigits(value)
  if (digits.length < 10 || digits.length > 11) return false
  const ddd = Number(digits.slice(0, 2))
  return ddd >= 11 && ddd <= 99
}

export function isValidFullName(value = '') {
  const parts = String(value).trim().split(/\s+/).filter(Boolean)
  return parts.length >= 2 && String(value).trim().length >= 5
}

export function isValidEmail(value = '') {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value).trim())
}

export function formatCardNumber(value = '') {
  const digits = onlyDigits(value).slice(0, 16)
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim()
}

export function formatCardExpiry(value = '') {
  const digits = onlyDigits(value).slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

export function formatBrl(amount = 0) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number(amount) || 0)
}

function generateOperationalId(prefix, protocol = '') {
  const suffix = onlyDigits(protocol).slice(-6) || String(Math.floor(100000 + Math.random() * 900000))
  return `${prefix}-${suffix}`
}

/**
 * Gera os próximos 3 dias úteis reais para agendamento opcional de instalação.
 */
export function buildAvailableScheduleSlots() {
  const weekdays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
  const slots = []
  const cursor = new Date()
  cursor.setDate(cursor.getDate() + 1)

  while (slots.length < 3) {
    if (cursor.getDay() !== 0) {
      const dd = String(cursor.getDate()).padStart(2, '0')
      const mm = String(cursor.getMonth() + 1).padStart(2, '0')
      const dayLabel = weekdays[cursor.getDay()]
      slots.push({
        id: `${cursor.getFullYear()}-${mm}-${dd}`,
        dateLabel: `${dd}/${mm}`,
        weekdayLabel: dayLabel,
        display: `${dd}/${mm} (${dayLabel})`,
      })
    }
    cursor.setDate(cursor.getDate() + 1)
  }
  return slots
}

function readStoredOrders() {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function writeStoredOrders(ordersMap) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(ordersMap))
  } catch {
    // Continua em memória caso o navegador restrinja armazenamento privado
  }
}

function readActiveProtocolKey() {
  if (typeof window === 'undefined') return ''
  try {
    return window.localStorage.getItem(ACTIVE_PROTOCOL_KEY) || ''
  } catch {
    return ''
  }
}

function writeActiveProtocolKey(protocol) {
  if (typeof window === 'undefined') return
  try {
    if (protocol) {
      window.localStorage.setItem(ACTIVE_PROTOCOL_KEY, protocol)
    } else {
      window.localStorage.removeItem(ACTIVE_PROTOCOL_KEY)
    }
  } catch {
    // Silencioso em modo restrito
  }
}

/* --------------------------------------------------------------------------
   COMPOSABLE PRINCIPAL DO WORKFLOW DE ADESÃO TOAÍ TELECOM (5 ETAPAS + IXC)
   -------------------------------------------------------------------------- */

export function useAdhesionWorkflow(options = {}) {
  const getPlans = () => options.getPlans?.() || RESIDENTIAL_PLANS
  const getConfig = () => options.getConfig?.() || ADHESION_WORKFLOW_CONFIG
  const onPlanChange = (planId) => options.onPlanChange?.(planId)
  const onCepChange = (cep) => options.onCepChange?.(cep)

  const currentStep = ref(1)
  const highestConfirmedStep = ref(1)
  const resumePanelOpen = ref(false)
  const resumeProtocolInput = ref('')
  const resumeError = ref('')
  const resumeSuccessMessage = ref('')

  // Sub-estados do Passo 1 (form | inconclusive | tech-validation-sent | second-install | no-coverage | neutral-sent)
  const addressSubstate = ref('form')
  const cepLookupLoading = ref(false)
  const cepLookupHint = ref('')
  const stepProcessing = ref(false)
  const stepProcessingLabel = ref('')

  // Sub-estados do Passo 3 (form | credit-pending)
  const customerSubstate = ref('form')

  // Sub-estados do Passo 4 (review | checkout | timeout)
  const paymentSubstate = ref('review')
  const showContractTerms = ref(false)
  const paymentSecondsRemaining = ref(300)
  const paymentDeclineMessage = ref('')
  let countdownIntervalId = null

  const protocol = ref('')

  const address = reactive({
    cep: '',
    street: '',
    number: '',
    complement: '',
    neighborhood: '',
    city: '',
    uf: 'ES',
    hasExistingInstallationFlag: false,
    isWithoutNumber: false,
  })

  const leadContact = reactive({
    name: '',
    phone: '',
  })

  const selectedPlanId = ref(options.initialPlanId || '600')

  const customer = reactive({
    fullName: '',
    cpf: '',
    phone: '',
    email: '',
  })

  const ixcState = reactive({
    viabilityResult: 'pending', // pending | viable | inconclusive | no_coverage
    neutralNetworkStatus: 'none', // none | under_analysis | viable | unviable
    secondInstallationAttempt: false,
    secondInstallationAuthorized: false,
    ixcPlanId: 'TOAI-RES-600',
    leadId: '',
    customerId: '',
    negotiationId: '',
    proposalId: '',
    proposalVersion: 0,
    proposalValidUntil: '',
    creditBureau: getConfig()?.creditBureau || 'TEIAH',
    creditStatus: 'clear', // clear | advance_required | inconclusive
    advanceMode: 'post_install', // post_install | advance_online
    advanceTargetItem: '1ª mensalidade',
    offerAccepted: false,
    offerAcceptedAt: '',
    offerVersion: 'v1.0',
    paymentMethod: 'pix', // pix | credit | debit
    paymentStatus: 'not_required', // not_required | pending | declined | reconciled | timeout_monitoring
    reconciledOnce: false,
    reconciledTransactionId: '',
    reconciledAt: '',
    commercialNotifiedTimeout: false,
    contractId: '',
    contractStatus: 'none', // none | confirmed | pending_reprocess
    advanceLinkedToInvoice: false,
    firstInvoiceRemainingBalance: 0,
    recurrenceChoice: 'auto', // auto | manual
    recurrenceStatus: 'pending', // pending | authorized | fallback_confirmed
    fallbackBillingMethod: 'Pix ou Boleto mensal',
    serviceOrderId: '',
    serviceOrderStatus: 'none', // none | opened
    scheduleConfirmed: false,
    scheduledDate: '',
    scheduledPeriod: '',
  })

  const cardForm = reactive({
    number: '',
    holder: '',
    expiry: '',
    cvv: '',
  })

  const fieldErrors = reactive({
    cep: '',
    street: '',
    number: '',
    city: '',
    leadName: '',
    leadPhone: '',
    fullName: '',
    cpf: '',
    phone: '',
    email: '',
    offerAccepted: '',
    cardNumber: '',
    cardHolder: '',
    cardExpiry: '',
    cardCvv: '',
  })

  const auditLog = ref([])
  const savedOrdersVersion = ref(0)

  /* ------------------------------------------------------------------------
     COMPUTEDS DERIVADOS
     ------------------------------------------------------------------------ */

  const activePlan = computed(() => {
    const plans = getPlans()
    return plans.find((p) => String(p.id) === String(selectedPlanId.value)) || plans[2] || plans[0]
  })

  const advanceTargetLabel = computed(
    () => getConfig()?.advancePaymentTargetItem || '1ª mensalidade'
  )

  const creditBureauName = computed(
    () => getConfig()?.creditBureau || 'TEIAH'
  )

  const amountDueToday = computed(() => {
    if (ixcState.creditStatus === 'advance_required' || ixcState.advanceMode === 'advance_online') {
      return Number(activePlan.value?.monthlyPrice || 0)
    }
    return 0
  })

  const amountDueTodayFormatted = computed(() => formatBrl(amountDueToday.value))

  const compactAddressSummary = computed(() => {
    if (!address.street) {
      return address.cep ? `CEP ${address.cep}` : 'Informe seu CEP'
    }
    const num = address.isWithoutNumber ? 'S/N' : address.number || ''
    const base = num ? `${address.street}, ${num}` : address.street
    return address.complement ? `${base} · ${address.complement}` : base
  })

  const fullAddressSummary = computed(() => {
    if (!address.street) return ''
    const parts = [compactAddressSummary.value]
    if (address.neighborhood) parts.push(address.neighborhood)
    if (address.city) {
      parts.push(address.uf ? `${address.city}/${address.uf}` : address.city)
    }
    if (address.cep) parts.push(`CEP ${address.cep}`)
    return parts.join(', ')
  })

  const formattedCountdown = computed(() => {
    const total = Math.max(0, Number(paymentSecondsRemaining.value) || 0)
    const mins = String(Math.floor(total / 60)).padStart(2, '0')
    const secs = String(total % 60).padStart(2, '0')
    return `${mins}:${secs}`
  })

  const pixCopyPasteCode = computed(() => {
    const cleanProto = (protocol.value || 'TOAI2026').replace(/[^A-Z0-9]/gi, '')
    const cents = Math.round(amountDueToday.value * 100)
    return `00020126580014BR.GOV.BCB.PIX0126financeiro@toaitelecom.com5204000053039865406${(
      cents / 100
    ).toFixed(2)}5802BR5912TOAI TELECOM6005SERRA62240520${cleanProto.slice(0, 20)}6304A1B2`
  })

  const savedOrdersList = computed(() => {
    // Reage a gravações locais
    void savedOrdersVersion.value
    const map = readStoredOrders()
    return Object.values(map)
      .filter((item) => item && item.protocol)
      .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))
      .slice(0, 6)
  })

  const availableScheduleSlots = computed(() => buildAvailableScheduleSlots())

  /* ------------------------------------------------------------------------
     PERSISTÊNCIA DE PROTOCOLO ÚNICO E RETOMADA DE PEDIDO
     ------------------------------------------------------------------------ */

  function clearErrors() {
    Object.keys(fieldErrors).forEach((key) => {
      fieldErrors[key] = ''
    })
    paymentDeclineMessage.value = ''
  }

  function recordAudit(code, description) {
    auditLog.value.push({
      code,
      description,
      at: new Date().toISOString(),
    })
  }

  function ensureProtocol() {
    if (!protocol.value) {
      protocol.value = generateToaiProtocol()
      recordAudit('PROTO_INIT', `Protocolo único ${protocol.value} iniciado.`)
      persistCurrentOrder()
    }
    return protocol.value
  }

  function serializeOrderSnapshot() {
    return {
      protocol: protocol.value,
      updatedAt: new Date().toISOString(),
      currentStep: currentStep.value,
      highestConfirmedStep: highestConfirmedStep.value,
      addressSubstate: addressSubstate.value,
      customerSubstate: customerSubstate.value,
      paymentSubstate:
        paymentSubstate.value === 'checkout' ? 'review' : paymentSubstate.value,
      selectedPlanId: selectedPlanId.value,
      planLabel: activePlan.value
        ? `${activePlan.value.speedNumber} ${activePlan.value.speedUnit} · ${activePlan.value.priceFormatted}`
        : '',
      address: { ...address },
      leadContact: { ...leadContact },
      customer: { ...customer },
      ixcState: { ...ixcState },
      auditLog: auditLog.value.slice(-30),
    }
  }

  function persistCurrentOrder() {
    if (!protocol.value) return
    const orders = readStoredOrders()
    orders[protocol.value] = serializeOrderSnapshot()
    writeStoredOrders(orders)
    writeActiveProtocolKey(protocol.value)
    savedOrdersVersion.value += 1
  }

  function hydrateFromSnapshot(snapshot) {
    if (!snapshot || !snapshot.protocol) return false
    stopPaymentCountdown()
    clearErrors()

    protocol.value = snapshot.protocol
    currentStep.value = Number(snapshot.currentStep) || 1
    highestConfirmedStep.value = Number(snapshot.highestConfirmedStep) || currentStep.value
    addressSubstate.value = snapshot.addressSubstate || 'form'
    customerSubstate.value = snapshot.customerSubstate || 'form'
    paymentSubstate.value = snapshot.paymentSubstate || 'review'

    if (snapshot.selectedPlanId) {
      selectedPlanId.value = String(snapshot.selectedPlanId)
      onPlanChange(selectedPlanId.value)
    }

    Object.assign(address, {
      cep: '',
      street: '',
      number: '',
      complement: '',
      neighborhood: '',
      city: '',
      uf: 'ES',
      hasExistingInstallationFlag: false,
      isWithoutNumber: false,
      ...(snapshot.address || {}),
    })

    if (address.cep) {
      onCepChange(address.cep)
    }

    Object.assign(leadContact, {
      name: '',
      phone: '',
      ...(snapshot.leadContact || {}),
    })

    Object.assign(customer, {
      fullName: '',
      cpf: '',
      phone: '',
      email: '',
      ...(snapshot.customer || {}),
    })

    Object.assign(ixcState, {
      viabilityResult: 'pending',
      neutralNetworkStatus: 'none',
      secondInstallationAttempt: false,
      secondInstallationAuthorized: false,
      ixcPlanId: activePlan.value?.ixcPlanId || 'TOAI-RES-600',
      leadId: '',
      customerId: '',
      negotiationId: '',
      proposalId: '',
      proposalVersion: 0,
      proposalValidUntil: '',
      creditBureau: creditBureauName.value,
      creditStatus: 'clear',
      advanceMode: 'post_install',
      advanceTargetItem: advanceTargetLabel.value,
      offerAccepted: false,
      offerAcceptedAt: '',
      offerVersion: 'v1.0',
      paymentMethod: 'pix',
      paymentStatus: 'not_required',
      reconciledOnce: false,
      reconciledTransactionId: '',
      reconciledAt: '',
      commercialNotifiedTimeout: false,
      contractId: '',
      contractStatus: 'none',
      advanceLinkedToInvoice: false,
      firstInvoiceRemainingBalance: 0,
      recurrenceChoice: 'auto',
      recurrenceStatus: 'pending',
      fallbackBillingMethod: 'Pix ou Boleto mensal',
      serviceOrderId: '',
      serviceOrderStatus: 'none',
      scheduleConfirmed: false,
      scheduledDate: '',
      scheduledPeriod: '',
      ...(snapshot.ixcState || {}),
    })

    auditLog.value = Array.isArray(snapshot.auditLog) ? [...snapshot.auditLog] : []
    recordAudit('PROTO_RESUME', `Pedido retomado na etapa ${currentStep.value} de 5.`)
    writeActiveProtocolKey(protocol.value)
    persistCurrentOrder()
    return true
  }

  function resumeByProtocol(rawProtocol = '') {
    resumeError.value = ''
    resumeSuccessMessage.value = ''
    const normalized = String(rawProtocol || resumeProtocolInput.value)
      .trim()
      .toUpperCase()

    if (!normalized) {
      resumeError.value = 'Digite o código do seu protocolo (ex.: TOAI-2026-123456).'
      return false
    }

    const orders = readStoredOrders()
    const match =
      orders[normalized] ||
      Object.values(orders).find(
        (entry) => String(entry?.protocol || '').toUpperCase() === normalized
      )

    if (!match) {
      resumeError.value =
        'Não localizamos este protocolo neste dispositivo. Confira o código ou continue pelo WhatsApp.'
      return false
    }

    hydrateFromSnapshot(match)
    resumePanelOpen.value = false
    resumeProtocolInput.value = ''
    resumeSuccessMessage.value = `Protocolo ${match.protocol} restaurado.`
    return true
  }

  function resetFieldsForNewOrder(preserveCep = '', preservePlanId = '') {
    stopPaymentCountdown()
    clearErrors()
    resumeError.value = ''
    resumeSuccessMessage.value = ''
    resumePanelOpen.value = false
    currentStep.value = 1
    highestConfirmedStep.value = 1
    addressSubstate.value = 'form'
    customerSubstate.value = 'form'
    paymentSubstate.value = 'review'
    showContractTerms.value = false
    cepLookupHint.value = ''

    if (preservePlanId) {
      selectedPlanId.value = String(preservePlanId)
    }

    Object.assign(address, {
      cep: preserveCep ? formatCep(preserveCep) : '',
      street: '',
      number: '',
      complement: '',
      neighborhood: '',
      city: '',
      uf: 'ES',
      hasExistingInstallationFlag: false,
      isWithoutNumber: false,
    })

    Object.assign(leadContact, { name: '', phone: '' })
    Object.assign(customer, { fullName: '', cpf: '', phone: '', email: '' })
    Object.assign(cardForm, { number: '', holder: '', expiry: '', cvv: '' })

    Object.assign(ixcState, {
      viabilityResult: 'pending',
      neutralNetworkStatus: 'none',
      secondInstallationAttempt: false,
      secondInstallationAuthorized: false,
      ixcPlanId: activePlan.value?.ixcPlanId || 'TOAI-RES-600',
      leadId: '',
      customerId: '',
      negotiationId: '',
      proposalId: '',
      proposalVersion: 0,
      proposalValidUntil: '',
      creditBureau: creditBureauName.value,
      creditStatus: 'clear',
      advanceMode: 'post_install',
      advanceTargetItem: advanceTargetLabel.value,
      offerAccepted: false,
      offerAcceptedAt: '',
      offerVersion: 'v1.0',
      paymentMethod: 'pix',
      paymentStatus: 'not_required',
      reconciledOnce: false,
      reconciledTransactionId: '',
      reconciledAt: '',
      commercialNotifiedTimeout: false,
      contractId: '',
      contractStatus: 'none',
      advanceLinkedToInvoice: false,
      firstInvoiceRemainingBalance: 0,
      recurrenceChoice: 'auto',
      recurrenceStatus: 'pending',
      fallbackBillingMethod: 'Pix ou Boleto mensal',
      serviceOrderId: '',
      serviceOrderStatus: 'none',
      scheduleConfirmed: false,
      scheduledDate: '',
      scheduledPeriod: '',
    })

    auditLog.value = []
    protocol.value = generateToaiProtocol()
    recordAudit('PROTO_INIT', `Protocolo único ${protocol.value} iniciado.`)
    persistCurrentOrder()
  }

  /**
   * Sincroniza a abertura do modal com plano escolhido, CEP vindo da Hero ou modo Retomada.
   */
  async function initializeSession({ planId, cep, resumeMode } = {}) {
    clearErrors()
    resumeError.value = ''
    resumeSuccessMessage.value = ''

    if (planId) {
      selectedPlanId.value = String(planId)
      ixcState.ixcPlanId = activePlan.value?.ixcPlanId || 'TOAI-RES-600'
    }

    const incomingCep = cep ? formatCep(cep) : ''
    const storedOrders = readStoredOrders()
    const lastProtocol = readActiveProtocolKey()
    const existingActive = lastProtocol ? storedOrders[lastProtocol] : null

    if (resumeMode) {
      if (existingActive && !protocol.value) {
        hydrateFromSnapshot(existingActive)
      } else {
        ensureProtocol()
      }
      resumePanelOpen.value = true
      return { shouldFocusCep: false, shouldFocusNumber: false }
    }

    resumePanelOpen.value = false

    // Se já havia um pedido em andamento não finalizado e não veio outro CEP novo, mantém continuidade
    if (!protocol.value && existingActive && existingActive.currentStep < 5) {
      if (!incomingCep || incomingCep === existingActive.address?.cep) {
        hydrateFromSnapshot(existingActive)
        if (planId) {
          selectPlan(planId)
        }
        return {
          shouldFocusCep: !address.cep,
          shouldFocusNumber: Boolean(address.street && !address.number),
        }
      }
    }

    // Se o pedido anterior já estava concluído (Passo 5) e o usuário abriu nova contratação
    if (currentStep.value === 5 || !protocol.value) {
      resetFieldsForNewOrder(incomingCep, planId || selectedPlanId.value)
    } else if (planId) {
      selectPlan(planId)
    }

    if (incomingCep && incomingCep !== address.cep) {
      address.cep = incomingCep
      address.street = ''
      address.neighborhood = ''
      address.city = ''
      address.number = ''
      address.complement = ''
      address.isWithoutNumber = false
      address.hasExistingInstallationFlag = false
      addressSubstate.value = 'form'
      currentStep.value = 1
    }

    if (onlyDigits(address.cep).length === 8 && !address.street) {
      const result = await lookupCep(address.cep)
      return {
        shouldFocusCep: !result.found,
        shouldFocusNumber: Boolean(result.found && !address.number),
      }
    }

    persistCurrentOrder()
    return {
      shouldFocusCep: !address.street,
      shouldFocusNumber: Boolean(address.street && !address.number),
    }
  }

  /* ------------------------------------------------------------------------
     PASSO 1: ENDEREÇO, VIACEP, VIABILIDADE ERP, 2ª INSTALAÇÃO E REDE NEUTRA
     ------------------------------------------------------------------------ */

  async function lookupCep(rawCep) {
    const formatted = formatCep(rawCep)
    address.cep = formatted
    fieldErrors.cep = ''
    cepLookupHint.value = ''
    ensureProtocol()
    onCepChange(formatted)

    const digits = onlyDigits(formatted)
    if (digits.length < 8) {
      persistCurrentOrder()
      return { found: false }
    }

    // CEP 00000-000 aciona fluxo de disponibilidade especial / Rede Neutra
    if (digits === '00000000') {
      ixcState.viabilityResult = 'no_coverage'
      addressSubstate.value = 'no-coverage'
      recordAudit('ERP_NO_COVERAGE', 'CEP 00000-000 encaminhado para consulta de Rede Neutra.')
      persistCurrentOrder()
      return { found: false, noCoverage: true }
    }

    const configFallbacks = getConfig()?.defaultDemoLookupCeps || {}
    const localMatch = LOCAL_CEP_FALLBACKS[digits] || configFallbacks[digits] || null

    cepLookupLoading.value = true
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 2800)
      const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`, {
        signal: controller.signal,
      })
      clearTimeout(timeoutId)

      if (response.ok) {
        const data = await response.json()
        if (data && !data.erro) {
          address.street = data.logradouro || localMatch?.street || address.street
          address.neighborhood = data.bairro || localMatch?.neighborhood || address.neighborhood
          address.city = data.localidade || localMatch?.city || address.city
          address.uf = data.uf || localMatch?.uf || 'ES'
          fieldErrors.street = ''
          fieldErrors.city = ''
          cepLookupHint.value = address.city
            ? `${address.neighborhood ? `${address.neighborhood} · ` : ''}${address.city}/${address.uf}`
            : ''
          persistCurrentOrder()
          return { found: true }
        }

        // ViaCEP sinalizou CEP inexistente
        if (!localMatch) {
          cepLookupHint.value =
            'CEP não localizado na base postal. Preencha a rua manualmente ou solicite análise especial.'
          persistCurrentOrder()
          return { found: false, notFoundPostal: true }
        }
      }
    } catch {
      // Contingência offline silenciosa
    } finally {
      cepLookupLoading.value = false
    }

    if (localMatch) {
      address.street = localMatch.street
      address.neighborhood = localMatch.neighborhood
      address.city = localMatch.city
      address.uf = localMatch.uf || 'ES'
      fieldErrors.street = ''
      fieldErrors.city = ''
      cepLookupHint.value = `${localMatch.neighborhood} · ${localMatch.city}/${localMatch.uf}`
      persistCurrentOrder()
      return { found: true, fromFallback: true }
    }

    cepLookupHint.value = 'Informe rua, bairro e cidade para confirmar cobertura.'
    persistCurrentOrder()
    return { found: false }
  }

  function openSpecialAvailabilityFlow() {
    clearErrors()
    ensureProtocol()
    ixcState.viabilityResult = 'no_coverage'
    addressSubstate.value = 'no-coverage'
    if (customer.fullName && !leadContact.name) leadContact.name = customer.fullName
    if (customer.phone && !leadContact.phone) leadContact.phone = customer.phone
    recordAudit(
      'ERP_SPECIAL_QUERY',
      'Solicitação de consulta de disponibilidade especial / Rede Neutra iniciada.'
    )
    persistCurrentOrder()
  }

  function returnToAddressForm(focusTarget = 'address') {
    clearErrors()
    addressSubstate.value = 'form'
    if (focusTarget === 'complement') {
      address.hasExistingInstallationFlag = false
    }
    recordAudit('ADDR_REVIEW', 'Revisão de endereço pelo titular no mesmo protocolo.')
    persistCurrentOrder()
  }

  function confirmAddressStep() {
    clearErrors()
    ensureProtocol()

    const cepDigits = onlyDigits(address.cep)
    if (cepDigits.length !== 8) {
      fieldErrors.cep = 'Digite um CEP válido com 8 números.'
    }
    if (cepDigits === '00000000') {
      openSpecialAvailabilityFlow()
      return { status: 'no-coverage' }
    }
    if (!String(address.street).trim() || String(address.street).trim().length < 3) {
      fieldErrors.street = 'Informe o nome da rua ou avenida.'
    }
    if (!String(address.city).trim()) {
      fieldErrors.city = 'Informe a cidade.'
    }

    const rawNumber = String(address.number).trim()
    const normalizedNum = rawNumber.toUpperCase()
    const isSn =
      address.isWithoutNumber ||
      normalizedNum === 'S/N' ||
      normalizedNum === 'SN' ||
      normalizedNum === '0' ||
      normalizedNum === 'SEM NUMERO' ||
      normalizedNum === 'SEM NÚMERO'

    if (!isSn && !rawNumber) {
      fieldErrors.number = 'Informe o número ou marque "Sem número (S/N)".'
    }

    if (fieldErrors.cep || fieldErrors.street || fieldErrors.city || fieldErrors.number) {
      return { status: 'validation-error' }
    }

    if (isSn) {
      address.number = 'S/N'
      ixcState.viabilityResult = 'inconclusive'
      addressSubstate.value = 'inconclusive'
      recordAudit(
        'ERP_VIAB_INCONCLUSIVE',
        'Viabilidade inconclusiva (endereço S/N). Oferecida revisão ou validação técnica.'
      )
      persistCurrentOrder()
      return { status: 'inconclusive' }
    }

    // Viabilidade técnica confirmada -> verifica instalação existente no endereço
    ixcState.viabilityResult = 'viable'
    recordAudit('ERP_VIAB_OK', `Cobertura confirmada para ${compactAddressSummary.value}.`)

    if (address.hasExistingInstallationFlag && !ixcState.secondInstallationAuthorized) {
      ixcState.secondInstallationAttempt = true
      addressSubstate.value = 'second-install'
      if (customer.fullName && !leadContact.name) leadContact.name = customer.fullName
      if (customer.phone && !leadContact.phone) leadContact.phone = customer.phone
      recordAudit(
        'ERP_EXISTING_INSTALL',
        'Tentativa de 2ª instalação registrada no protocolo. Aguardando revisão ou confirmação de contato.'
      )
      persistCurrentOrder()
      return { status: 'second-install' }
    }

    addressSubstate.value = 'form'
    currentStep.value = 2
    highestConfirmedStep.value = Math.max(highestConfirmedStep.value, 2)
    persistCurrentOrder()
    return { status: 'viable' }
  }

  function submitTechnicalValidationRequest() {
    clearErrors()
    if (!isValidFullName(leadContact.name)) {
      fieldErrors.leadName = 'Informe seu nome e sobrenome.'
    }
    if (!isValidPhone(leadContact.phone)) {
      fieldErrors.leadPhone = 'Informe um WhatsApp válido com DDD.'
    }
    if (fieldErrors.leadName || fieldErrors.leadPhone) return false

    customer.fullName = customer.fullName || leadContact.name.trim()
    customer.phone = customer.phone || formatPhone(leadContact.phone)
    ixcState.leadId = ixcState.leadId || generateOperationalId('IXC-LEAD', protocol.value)
    addressSubstate.value = 'tech-validation-sent'
    recordAudit(
      'ERP_TECH_VALIDATION',
      `Validação técnica de endereço solicitada (Lead ${ixcState.leadId}).`
    )
    persistCurrentOrder()
    return true
  }

  function submitNeutralNetworkLead() {
    clearErrors()
    ensureProtocol()
    if (!isValidFullName(leadContact.name)) {
      fieldErrors.leadName = 'Informe seu nome e sobrenome.'
    }
    if (!isValidPhone(leadContact.phone)) {
      fieldErrors.leadPhone = 'Informe um WhatsApp válido com DDD.'
    }
    if (fieldErrors.leadName || fieldErrors.leadPhone) return false

    customer.fullName = customer.fullName || leadContact.name.trim()
    customer.phone = customer.phone || formatPhone(leadContact.phone)
    ixcState.leadId = ixcState.leadId || generateOperationalId('IXC-LEAD', protocol.value)
    ixcState.neutralNetworkStatus = 'under_analysis'
    addressSubstate.value = 'neutral-sent'
    recordAudit(
      'IXC_LEAD_NEUTRAL',
      `Lead ${ixcState.leadId} criado/vinculado ao protocolo ${protocol.value} e encaminhado ao comercial para análise de Rede Neutra.`
    )
    persistCurrentOrder()
    return true
  }

  function authorizeSecondInstallationAndProceed() {
    clearErrors()
    if (!isValidFullName(leadContact.name)) {
      fieldErrors.leadName = 'Informe seu nome e sobrenome.'
    }
    if (!isValidPhone(leadContact.phone)) {
      fieldErrors.leadPhone = 'Informe um WhatsApp válido com DDD.'
    }
    if (fieldErrors.leadName || fieldErrors.leadPhone) return false

    customer.fullName = customer.fullName || leadContact.name.trim()
    customer.phone = customer.phone || formatPhone(leadContact.phone)
    ixcState.leadId = ixcState.leadId || generateOperationalId('IXC-LEAD', protocol.value)
    ixcState.secondInstallationAuthorized = true
    addressSubstate.value = 'form'
    recordAudit(
      'ERP_2ND_INSTALL_AUTH',
      `Contato registrado (${ixcState.leadId}) para 2º ponto no endereço. Seguindo para escolha de plano e titular.`
    )
    currentStep.value = 2
    highestConfirmedStep.value = Math.max(highestConfirmedStep.value, 2)
    persistCurrentOrder()
    return true
  }

  /* ------------------------------------------------------------------------
     PASSO 2: PLANOS E RESOLUÇÃO DO ID DO PLANO DE VENDA NO IXC
     ------------------------------------------------------------------------ */

  function selectPlan(planId) {
    if (!planId) return
    selectedPlanId.value = String(planId)
    const plan = activePlan.value
    ixcState.ixcPlanId = plan?.ixcPlanId || `TOAI-RES-${planId}`
    // Se alterar oferta antes do aceite final, revalida aceite formal
    if (currentStep.value < 5) {
      ixcState.offerAccepted = false
    }
    onPlanChange(selectedPlanId.value)
    persistCurrentOrder()
  }

  function confirmPlanStep() {
    ensureProtocol()
    ixcState.ixcPlanId = activePlan.value?.ixcPlanId || `TOAI-RES-${selectedPlanId.value}`
    const resolveLabel =
      getConfig()?.resolveIxcPlanLabel ||
      'Escolher oferta e resolver o ID do plano de venda no IXC'
    recordAudit(
      'IXC_PLAN_RESOLVE',
      `${resolveLabel}: ${activePlan.value?.name} (ID IXC: ${ixcState.ixcPlanId}).`
    )
    currentStep.value = 3
    highestConfirmedStep.value = Math.max(highestConfirmedStep.value, 3)
    persistCurrentOrder()
  }

  /* ------------------------------------------------------------------------
     PASSO 3: DADOS DO TITULAR, PROPOSTA VERSIONADA IXC E CONSULTA TEIAH
     ------------------------------------------------------------------------ */

  async function confirmCustomerStep() {
    clearErrors()
    ensureProtocol()

    if (!isValidFullName(customer.fullName)) {
      fieldErrors.fullName = 'Digite o nome completo do titular (nome e sobrenome).'
    }
    if (!isValidCpf(customer.cpf)) {
      fieldErrors.cpf = 'Confira os números do CPF informado.'
    }
    if (!isValidPhone(customer.phone)) {
      fieldErrors.phone = 'Digite um celular com DDD válido.'
    }
    if (!isValidEmail(customer.email)) {
      fieldErrors.email = 'Digite um e-mail válido (ex.: nome@dominio.com).'
    }

    if (fieldErrors.fullName || fieldErrors.cpf || fieldErrors.phone || fieldErrors.email) {
      return { status: 'validation-error' }
    }

    stepProcessing.value = true
    stepProcessingLabel.value = 'Validando cadastro e gerando proposta...'

    await new Promise((resolve) => setTimeout(resolve, 480))

    // Join paralelo: Vínculo CPF IXC + Negociação + Proposta Versionada
    ixcState.customerId = ixcState.customerId || generateOperationalId('IXC-CLI', protocol.value)
    ixcState.negotiationId =
      ixcState.negotiationId || generateOperationalId('IXC-NEG', protocol.value)
    ixcState.proposalId = ixcState.proposalId || generateOperationalId('IXC-PROP', protocol.value)
    ixcState.proposalVersion = Number(ixcState.proposalVersion || 0) + 1
    ixcState.offerVersion = `v${ixcState.proposalVersion}.0`

    const validDate = new Date()
    validDate.setDate(validDate.getDate() + 7)
    ixcState.proposalValidUntil = validDate.toISOString()

    recordAudit(
      'IXC_PROPOSAL_SAVED',
      `Cliente ${ixcState.customerId} vinculado; proposta ${ixcState.proposalId} (${ixcState.offerVersion}) salva no protocolo.`
    )

    // Consulta de crédito na TEIAH transparente e respeitosa
    ixcState.creditBureau = creditBureauName.value
    const creditLabel =
      getConfig()?.creditCheckLabel || `Consultar crédito na ${creditBureauName.value}`
    recordAudit('TEIAH_CHECK', `${creditLabel} processada para proposta ${ixcState.proposalId}.`)

    stepProcessing.value = false
    stepProcessingLabel.value = ''

    if (ixcState.creditStatus === 'inconclusive') {
      recordAudit(
        'TEIAH_INCONCLUSIVE',
        getConfig()?.inconclusiveCreditNote ||
          'Consulta inconclusiva: aguardar nova consulta ou revisão comercial.'
      )
      customerSubstate.value = 'credit-pending'
      persistCurrentOrder()
      return { status: 'credit-inconclusive' }
    }

    if (ixcState.creditStatus === 'advance_required') {
      ixcState.advanceMode = 'advance_online'
    }

    customerSubstate.value = 'form'
    paymentSubstate.value = 'review'
    currentStep.value = 4
    highestConfirmedStep.value = Math.max(highestConfirmedStep.value, 4)
    persistCurrentOrder()
    return { status: 'ready-for-payment' }
  }

  /* ------------------------------------------------------------------------
     PASSO 4: ANTECIPAÇÃO, ACEITE AUDITÁVEL, GATEWAY 05:00 E RECORRÊNCIA
     ------------------------------------------------------------------------ */

  function setAdvanceMode(mode) {
    if (ixcState.creditStatus === 'advance_required' && mode !== 'advance_online') {
      return
    }
    ixcState.advanceMode = mode === 'advance_online' ? 'advance_online' : 'post_install'
    ixcState.advanceTargetItem = advanceTargetLabel.value
    recordAudit(
      'POLICY_ADVANCE',
      ixcState.advanceMode === 'advance_online'
        ? `Titular optou por antecipar ${ixcState.advanceTargetItem} (${amountDueTodayFormatted.value}).`
        : 'Contratação registrada sem antecipação (R$ 0,00 hoje).'
    )
    persistCurrentOrder()
  }

  function setRecurrenceChoice(choice) {
    ixcState.recurrenceChoice = choice === 'manual' ? 'manual' : 'auto'
    persistCurrentOrder()
  }

  function stopPaymentCountdown() {
    if (countdownIntervalId) {
      clearInterval(countdownIntervalId)
      countdownIntervalId = null
    }
  }

  function startPaymentCountdown() {
    stopPaymentCountdown()
    const configuredSeconds = Number(getConfig()?.paymentTimeoutSeconds) || 300
    paymentSecondsRemaining.value = configuredSeconds

    countdownIntervalId = setInterval(() => {
      if (paymentSecondsRemaining.value <= 1) {
        paymentSecondsRemaining.value = 0
        stopPaymentCountdown()
        handlePaymentTimeout()
      } else {
        paymentSecondsRemaining.value -= 1
      }
    }, 1000)
  }

  function handlePaymentTimeout() {
    if (ixcState.reconciledOnce) return
    ixcState.paymentStatus = 'timeout_monitoring'
    ixcState.commercialNotifiedTimeout = true
    paymentSubstate.value = 'timeout'
    recordAudit(
      'GW_TIMEOUT_5MIN',
      getConfig()?.gatewayRetryNote ||
        'Expirado/recusado: registrar e oferecer nova tentativa. Pendente: continuar a consulta.'
    )
    persistCurrentOrder()
  }

  function restartPaymentWindow(preferredMethod) {
    paymentDeclineMessage.value = ''
    if (preferredMethod) {
      ixcState.paymentMethod = preferredMethod
    }
    ixcState.paymentStatus = 'pending'
    paymentSubstate.value = 'checkout'
    recordAudit(
      'GW_NEW_ATTEMPT',
      `Nova tentativa de pagamento aberta no mesmo pedido (${ixcState.paymentMethod.toUpperCase()}).`
    )
    startPaymentCountdown()
    persistCurrentOrder()
  }

  function returnToOfferReview() {
    stopPaymentCountdown()
    paymentDeclineMessage.value = ''
    paymentSubstate.value = 'review'
    persistCurrentOrder()
  }

  /**
   * Confirma o aceite formal da oferta e decide entre abrir o checkout (Valor hoje > 0)
   * ou gerar contrato + OS imediatamente (Valor hoje = R$ 0,00).
   */
  async function confirmOfferAndProceed() {
    clearErrors()
    ensureProtocol()

    if (!ixcState.offerAccepted) {
      fieldErrors.offerAccepted = 'Confirme o aceite do resumo da oferta para concluir sua assinatura.'
      return { status: 'validation-error' }
    }

    ixcState.offerAcceptedAt = new Date().toISOString()
    ixcState.advanceTargetItem = advanceTargetLabel.value

    recordAudit(
      'OFFER_ACCEPTED',
      `Aceite registrado na oferta ${ixcState.offerVersion} em ${ixcState.offerAcceptedAt} (Protocolo ${protocol.value}).`
    )

    if (amountDueToday.value > 0 && !ixcState.reconciledOnce) {
      ixcState.paymentStatus = 'pending'
      paymentSubstate.value = 'checkout'
      startPaymentCountdown()
      persistCurrentOrder()
      return { status: 'checkout-opened' }
    }

    return finalizeContractAndServiceOrder()
  }

  function selectPaymentMethod(method) {
    if (!['pix', 'credit', 'debit'].includes(method)) return
    ixcState.paymentMethod = method
    paymentDeclineMessage.value = ''
    clearErrors()
    persistCurrentOrder()
  }

  /**
   * Processa pagamento (Pix, Crédito ou Débito) com conciliação única idempotente.
   */
  async function submitOnlinePayment() {
    clearErrors()
    paymentDeclineMessage.value = ''

    // Garantia crítica contra dupla cobrança caso já conciliado
    if (ixcState.reconciledOnce) {
      return finalizeContractAndServiceOrder()
    }

    if (ixcState.paymentMethod === 'credit' || ixcState.paymentMethod === 'debit') {
      const cardDigits = onlyDigits(cardForm.number)
      if (cardDigits.length < 13) {
        fieldErrors.cardNumber = 'Digite os números do cartão.'
      }
      if (!isValidFullName(cardForm.holder)) {
        fieldErrors.cardHolder = 'Digite o nome como está impresso no cartão.'
      }
      const expDigits = onlyDigits(cardForm.expiry)
      const expMonth = Number(expDigits.slice(0, 2))
      if (expDigits.length !== 4 || expMonth < 1 || expMonth > 12) {
        fieldErrors.cardExpiry = 'Validade MM/AA inválida.'
      }
      if (onlyDigits(cardForm.cvv).length < 3) {
        fieldErrors.cardCvv = 'CVV de 3 ou 4 dígitos.'
      }

      if (
        fieldErrors.cardNumber ||
        fieldErrors.cardHolder ||
        fieldErrors.cardExpiry ||
        fieldErrors.cardCvv
      ) {
        return { status: 'validation-error' }
      }

      stepProcessing.value = true
      stepProcessingLabel.value = 'Processando transação com a operadora...'
      await new Promise((resolve) => setTimeout(resolve, 520))
      stepProcessing.value = false
      stepProcessingLabel.value = ''

      // Cartões terminados em 0000 permitem validar o fluxo de recusa sem perder o pedido
      if (cardDigits.endsWith('0000')) {
        ixcState.paymentStatus = 'declined'
        paymentDeclineMessage.value =
          'Pagamento recusado ou expirado: tente outro cartão ou mude para Pix imediato neste mesmo protocolo.'
        recordAudit(
          'GW_DECLINED',
          getConfig()?.gatewayRetryNote ||
            'Expirado/recusado: registrar e oferecer nova tentativa. Pendente: continuar a consulta.'
        )
        persistCurrentOrder()
        return { status: 'declined' }
      }
    } else {
      stepProcessing.value = true
      stepProcessingLabel.value = 'Confirmando conciliação do Pix...'
      await new Promise((resolve) => setTimeout(resolve, 460))
      stepProcessing.value = false
      stepProcessingLabel.value = ''
    }

    // Conciliação única idempotente (inclusive se o retorno ocorrer após 5 minutos)
    stopPaymentCountdown()
    ixcState.reconciledOnce = true
    ixcState.paymentStatus = 'reconciled'
    ixcState.reconciledTransactionId = generateOperationalId('TXN', protocol.value)
    ixcState.reconciledAt = new Date().toISOString()

    recordAudit(
      'GW_RECONCILED_ONCE',
      `Pagamento conciliado uma única vez (${ixcState.reconciledTransactionId} via ${ixcState.paymentMethod.toUpperCase()}).`
    )

    return finalizeContractAndServiceOrder()
  }

  /**
   * Gera/localiza contrato IXC, vincula saldo de antecipação, resolve recorrência (com fallback
   * imediato que jamais bloqueia a instalação) e abre a Ordem de Serviço (OS).
   */
  async function finalizeContractAndServiceOrder() {
    stepProcessing.value = true
    stepProcessingLabel.value = 'Gerando contrato e abrindo Ordem de Serviço...'
    await new Promise((resolve) => setTimeout(resolve, 420))

    // 1. Contrato IXC (idempotente)
    ixcState.contractId = ixcState.contractId || generateOperationalId('IXC-CTR', protocol.value)
    ixcState.contractStatus = 'confirmed'

    // 2. Vínculo financeiro da antecipação à competência e cálculo de saldo
    if (ixcState.reconciledOnce && amountDueToday.value > 0) {
      ixcState.advanceLinkedToInvoice = true
      ixcState.firstInvoiceRemainingBalance = 0
      recordAudit(
        'IXC_INVOICE_LINKED',
        `Antecipação vinculada a "${ixcState.advanceTargetItem}". Saldo restante da competência: R$ 0,00.`
      )
    } else {
      ixcState.advanceLinkedToInvoice = false
      ixcState.firstInvoiceRemainingBalance = Number(activePlan.value?.monthlyPrice || 0)
    }

    // 3. Cobrança automática (Recorrência) com fallback que jamais bloqueia a abertura da OS
    if (ixcState.recurrenceChoice === 'auto') {
      const hasValidCard =
        (ixcState.paymentMethod === 'credit' || ixcState.paymentMethod === 'debit') &&
        onlyDigits(cardForm.number).length >= 13 &&
        !onlyDigits(cardForm.number).endsWith('9999')

      if (hasValidCard || ixcState.paymentMethod === 'pix' || amountDueToday.value === 0) {
        ixcState.recurrenceStatus = 'authorized'
        recordAudit(
          'RECURRENCE_AUTHORIZED',
          'Autorização de cobrança automática cadastrada para as próximas faturas.'
        )
      } else {
        ixcState.recurrenceStatus = 'fallback_confirmed'
        ixcState.fallbackBillingMethod = 'Pix ou Boleto mensal'
        recordAudit(
          'RECURRENCE_FALLBACK',
          'Autorização automática indisponível: confirmado Pix ou Boleto mensal sem bloquear a OS.'
        )
      }
    } else {
      ixcState.recurrenceStatus = 'fallback_confirmed'
      ixcState.fallbackBillingMethod = 'Pix ou Boleto mensal'
      recordAudit(
        'RECURRENCE_MANUAL',
        'Meio alternativo confirmado para próximas faturas: Pix ou Boleto mensal.'
      )
    }

    // 4. Ordem de Serviço (OS) encaminhada à operação
    ixcState.serviceOrderId =
      ixcState.serviceOrderId || generateOperationalId('OS-2026', protocol.value)
    ixcState.serviceOrderStatus = 'opened'
    recordAudit(
      'IXC_OS_OPENED',
      `Ordem de Serviço ${ixcState.serviceOrderId} aberta e encaminhada à equipe técnica.`
    )

    stepProcessing.value = false
    stepProcessingLabel.value = ''

    paymentSubstate.value = 'review'
    currentStep.value = 5
    highestConfirmedStep.value = 5
    persistCurrentOrder()
    return { status: 'completed' }
  }

  /* ------------------------------------------------------------------------
     PASSO 5: AGENDAMENTO OPCIONAL ESTRITO E WHATSAPP CONTEXTUAL
     ------------------------------------------------------------------------ */

  function confirmInstallationSchedule(dateDisplay, periodLabel) {
    if (!dateDisplay || !periodLabel) return false
    ixcState.scheduleConfirmed = true
    ixcState.scheduledDate = dateDisplay
    ixcState.scheduledPeriod = periodLabel
    recordAudit(
      'OS_SCHEDULE_CONFIRMED',
      `Agendamento confirmado pelo titular: ${dateDisplay} · ${periodLabel}.`
    )
    persistCurrentOrder()
    return true
  }

  function clearInstallationSchedule() {
    ixcState.scheduleConfirmed = false
    ixcState.scheduledDate = ''
    ixcState.scheduledPeriod = ''
    persistCurrentOrder()
  }

  function goToStep(stepNumber) {
    const target = Number(stepNumber)
    if (target < 1 || target > 5) return
    if (currentStep.value === 5) return
    if (target <= highestConfirmedStep.value) {
      stopPaymentCountdown()
      clearErrors()
      if (target === 1) addressSubstate.value = 'form'
      if (target === 4) paymentSubstate.value = 'review'
      currentStep.value = target
      persistCurrentOrder()
    }
  }

  function goBack() {
    clearErrors()
    if (resumePanelOpen.value) {
      resumePanelOpen.value = false
      return
    }
    if (currentStep.value === 1 && addressSubstate.value !== 'form') {
      addressSubstate.value = 'form'
      persistCurrentOrder()
      return
    }
    if (currentStep.value === 3 && customerSubstate.value !== 'form') {
      customerSubstate.value = 'form'
      persistCurrentOrder()
      return
    }
    if (currentStep.value === 4 && paymentSubstate.value !== 'review') {
      returnToOfferReview()
      return
    }
    if (currentStep.value > 1 && currentStep.value < 5) {
      currentStep.value -= 1
      persistCurrentOrder()
    }
  }

  function buildProtocolWhatsAppHref(context = 'final') {
    const proto = protocol.value || 'TOAI'
    const planText = activePlan.value
      ? `Toaí ${activePlan.value.speedNumber} ${activePlan.value.speedUnit} (${activePlan.value.priceFormatted}/mês)`
      : 'Toaí Telecom'
    const addrText = fullAddressSummary.value || compactAddressSummary.value

    if (context === 'neutral') {
      return buildWhatsAppUrl(
        `Olá! Solicitei análise de disponibilidade especial no site da Toaí Telecom. Protocolo: ${proto} | Endereço: ${addrText} | Plano de interesse: ${planText}.`
      )
    }

    if (context === 'tech-validation') {
      return buildWhatsAppUrl(
        `Olá! Solicitei validação técnica de endereço no site da Toaí Telecom. Protocolo: ${proto} | Endereço: ${addrText}.`
      )
    }

    if (context === 'timeout') {
      return buildWhatsAppUrl(
        `Olá! Iniciei minha assinatura no site da Toaí Telecom e aguardo compensação do pagamento. Protocolo: ${proto} | Plano: ${planText}.`
      )
    }

    const scheduleSegment = ixcState.scheduleConfirmed
      ? ` | Agendamento confirmado: ${ixcState.scheduledDate} (${ixcState.scheduledPeriod})`
      : ' | Aguardo confirmação de data e período de instalação'

    return buildWhatsAppUrl(
      `Olá! Concluí minha solicitação de assinatura Toaí Telecom. Protocolo: ${proto} | OS: ${ixcState.serviceOrderId} | Plano: ${planText} | Endereço: ${addrText}${scheduleSegment}.`
    )
  }

  if (getCurrentInstance()) {
    onBeforeUnmount(() => {
      stopPaymentCountdown()
    })
  }

  return {
    // Estado reativo principal
    currentStep,
    highestConfirmedStep,
    protocol,
    resumePanelOpen,
    resumeProtocolInput,
    resumeError,
    resumeSuccessMessage,
    addressSubstate,
    customerSubstate,
    paymentSubstate,
    showContractTerms,
    cepLookupLoading,
    cepLookupHint,
    stepProcessing,
    stepProcessingLabel,
    paymentSecondsRemaining,
    formattedCountdown,
    paymentDeclineMessage,
    selectedPlanId,
    address,
    leadContact,
    customer,
    ixcState,
    cardForm,
    fieldErrors,
    auditLog,

    // Computeds
    activePlan,
    advanceTargetLabel,
    creditBureauName,
    amountDueToday,
    amountDueTodayFormatted,
    compactAddressSummary,
    fullAddressSummary,
    pixCopyPasteCode,
    savedOrdersList,
    availableScheduleSlots,

    // Ações de ciclo de vida e retomada
    ensureProtocol,
    initializeSession,
    resetFieldsForNewOrder,
    resumeByProtocol,
    persistCurrentOrder,
    stopPaymentCountdown,

    // Ações por etapa
    lookupCep,
    openSpecialAvailabilityFlow,
    returnToAddressForm,
    confirmAddressStep,
    submitTechnicalValidationRequest,
    submitNeutralNetworkLead,
    authorizeSecondInstallationAndProceed,
    selectPlan,
    confirmPlanStep,
    confirmCustomerStep,
    setAdvanceMode,
    setRecurrenceChoice,
    selectPaymentMethod,
    confirmOfferAndProceed,
    submitOnlinePayment,
    restartPaymentWindow,
    returnToOfferReview,
    confirmInstallationSchedule,
    clearInstallationSchedule,
    goToStep,
    goBack,
    buildProtocolWhatsAppHref,
  }
}
