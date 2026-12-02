<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  CreditCard,
  FileText,
  Home,
  Loader2,
  MapPin,
  MessageCircle,
  QrCode,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCheck,
  Wifi,
  X,
} from 'lucide-vue-next'

import {
  ADHESION_WORKFLOW_CONFIG,
  CHANNELS,
  RESIDENTIAL_PLANS,
  formatCep,
} from '../data/siteData.js'

import {
  formatCardExpiry,
  formatCardNumber,
  formatCpf,
  formatPhone,
  onlyDigits,
  useAdhesionWorkflow,
} from '../composables/useAdhesionWorkflow.js'

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  selectedPlanId: {
    type: String,
    default: '600',
  },
  prefilledCep: {
    type: String,
    default: '',
  },
  initialResumeMode: {
    type: Boolean,
    default: false,
  },
  plans: {
    type: Array,
    default: () => RESIDENTIAL_PLANS,
  },
  channels: {
    type: Object,
    default: () => CHANNELS,
  },
  workflowConfig: {
    type: Object,
    default: () => ADHESION_WORKFLOW_CONFIG,
  },
})

const emit = defineEmits([
  'close',
  'update:open',
  'update:selectedPlanId',
  'update:prefilledCep',
  'open-b2b',
])

const {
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
  formattedCountdown,
  paymentDeclineMessage,
  selectedPlanId: internalPlanId,
  address,
  leadContact,
  customer,
  ixcState,
  cardForm,
  fieldErrors,
  activePlan,
  advanceTargetLabel,
  amountDueToday,
  amountDueTodayFormatted,
  compactAddressSummary,
  fullAddressSummary,
  pixCopyPasteCode,
  savedOrdersList,
  availableScheduleSlots,
  initializeSession,
  resetFieldsForNewOrder,
  resumeByProtocol,
  stopPaymentCountdown,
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
} = useAdhesionWorkflow({
  initialPlanId: props.selectedPlanId,
  getPlans: () => props.plans,
  getConfig: () => props.workflowConfig,
  onPlanChange: (id) => emit('update:selectedPlanId', id),
  onCepChange: (cep) => emit('update:prefilledCep', cep),
})

/* --------------------------------------------------------------------------
   REFS DE INTERFACE, FOCO, COPIAR E AGENDAMENTO OPCIONAL
   -------------------------------------------------------------------------- */
const cepInputRef = ref(null)
const numberInputRef = ref(null)
const complementInputRef = ref(null)
const resumeInputRef = ref(null)
const bodyScrollRef = ref(null)

const mobileSummaryExpanded = ref(false)
const copiedProtocol = ref(false)
const copiedPix = ref(false)

const selectedSlotDate = ref('')
const selectedSlotPeriod = ref('Manhã (08h às 12h)')
const showSchedulePicker = ref(false)

const stepsList = computed(
  () => props.workflowConfig?.steps || ADHESION_WORKFLOW_CONFIG.steps
)

const currentStepMeta = computed(
  () => stepsList.value.find((s) => s.number === currentStep.value) || stepsList.value[0]
)

const progressPercentage = computed(() => {
  const step = Math.min(5, Math.max(1, Number(currentStep.value) || 1))
  return `${step * 20}%`
})

/* Grade determinística 11x11 para renderização vetorial limpa do QR Code Pix */
const pixQrMatrix = computed(() => {
  const seedStr = protocol.value || 'TOAI-2026-849201'
  let hash = 2166136261
  for (let i = 0; i < seedStr.length; i += 1) {
    hash ^= seedStr.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  const size = 13
  const cells = []
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const inTopLeft = r < 4 && c < 4
      const inTopRight = r < 4 && c >= size - 4
      const inBottomLeft = r >= size - 4 && c < 4
      let filled = false

      if (inTopLeft || inTopRight || inBottomLeft) {
        const lr = r >= size - 4 ? r - (size - 4) : r
        const lc = c >= size - 4 ? c - (size - 4) : c
        filled =
          lr === 0 ||
          lr === 3 ||
          lc === 0 ||
          lc === 3 ||
          (lr >= 1 && lr <= 2 && lc >= 1 && lc <= 2)
      } else {
        const bit = ((hash >>> ((r * size + c) % 24)) ^ (r * 7 + c * 13)) & 1
        filled = Boolean(bit)
      }
      if (filled) {
        cells.push({ key: `${r}-${c}`, x: c * 8 + 8, y: r * 8 + 8 })
      }
    }
  }
  return cells
})

/* --------------------------------------------------------------------------
   SINCRONIZAÇÃO DE PROPS, SCROLL DO BODY E ATALHOS DE TECLADO
   -------------------------------------------------------------------------- */
function handleGlobalKeydown(event) {
  if (event.key === 'Escape' && props.open) {
    closeModal()
  }
}

watch(
  () => props.initialResumeMode,
  (isResume) => {
    if (isResume && props.open) {
      resumePanelOpen.value = true
      nextTick(() => resumeInputRef.value?.focus())
    }
  }
)

watch(
  () => props.selectedPlanId,
  (newId) => {
    if (newId && String(newId) !== String(internalPlanId.value) && currentStep.value < 5) {
      selectPlan(newId)
    }
  }
)

watch(
  () => props.prefilledCep,
  async (newCep) => {
    const formatted = formatCep(newCep || '')
    if (props.open && formatted && formatted !== address.cep && currentStep.value === 1) {
      const result = await lookupCep(formatted)
      if (result.found) {
        await nextTick()
        numberInputRef.value?.focus()
      }
    }
  }
)

watch(
  () => props.open,
  async (isOpen) => {
    if (typeof document !== 'undefined') {
      document.body.style.overflow = isOpen ? 'hidden' : ''
    }
    if (isOpen) {
      if (typeof window !== 'undefined') {
        window.addEventListener('keydown', handleGlobalKeydown)
      }
      mobileSummaryExpanded.value = false
      const focusPlan = await initializeSession({
        planId: props.selectedPlanId,
        cep: props.prefilledCep,
        resumeMode: props.initialResumeMode,
      })

      await nextTick()
      if (props.initialResumeMode) {
        resumeInputRef.value?.focus()
      } else if (currentStep.value === 1 && addressSubstate.value === 'form') {
        if (focusPlan.shouldFocusNumber) {
          numberInputRef.value?.focus()
        } else if (focusPlan.shouldFocusCep) {
          cepInputRef.value?.focus()
        }
      }
    } else {
      if (typeof window !== 'undefined') {
        window.removeEventListener('keydown', handleGlobalKeydown)
      }
      stopPaymentCountdown()
    }
  },
  { immediate: true }
)

watch(
  [
    currentStep,
    addressSubstate,
    paymentSubstate,
    resumePanelOpen,
    () => ixcState.scheduleConfirmed,
  ],
  async () => {
    await nextTick()
    if (bodyScrollRef.value) {
      bodyScrollRef.value.scrollTop = 0
    }
  }
)

onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleGlobalKeydown)
  }
  stopPaymentCountdown()
})

/* --------------------------------------------------------------------------
   HANDLERS DE UI E FORMULÁRIOS
   -------------------------------------------------------------------------- */
function closeModal() {
  stopPaymentCountdown()
  emit('update:open', false)
  emit('close')
}

function openBusinessConsultant() {
  stopPaymentCountdown()
  emit('open-b2b', { subject: 'internet-empresarial' })
}

async function copyTextToClipboard(text, targetFlag) {
  if (!text) return
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
    } else {
      const helper = document.createElement('textarea')
      helper.value = text
      helper.setAttribute('readonly', '')
      helper.style.position = 'absolute'
      helper.style.left = '-9999px'
      document.body.appendChild(helper)
      helper.select()
      document.execCommand('copy')
      document.body.removeChild(helper)
    }
    if (targetFlag === 'pix') {
      copiedPix.value = true
      setTimeout(() => {
        copiedPix.value = false
      }, 2400)
    } else {
      copiedProtocol.value = true
      setTimeout(() => {
        copiedProtocol.value = false
      }, 2400)
    }
  } catch {
    // Fallback silencioso
  }
}

async function handleCepInput(event) {
  const formatted = formatCep(event.target.value)
  address.cep = formatted
  emit('update:prefilledCep', formatted)

  if (onlyDigits(formatted).length === 8) {
    const result = await lookupCep(formatted)
    if (result.found) {
      await nextTick()
      if (!address.isWithoutNumber) {
        numberInputRef.value?.focus()
      }
    }
  }
}

function handleToggleWithoutNumber(event) {
  address.isWithoutNumber = event.target.checked
  if (address.isWithoutNumber) {
    address.number = 'S/N'
    fieldErrors.number = ''
  } else if (address.number === 'S/N') {
    address.number = ''
    nextTick(() => numberInputRef.value?.focus())
  }
}

async function handleAdjustComplement() {
  returnToAddressForm('complement')
  await nextTick()
  complementInputRef.value?.focus()
}

function toggleResumeMode() {
  resumePanelOpen.value = !resumePanelOpen.value
  resumeError.value = ''
  mobileSummaryExpanded.value = false
  if (resumePanelOpen.value) {
    nextTick(() => resumeInputRef.value?.focus())
  }
}

function handleSelectSavedProtocol(protoCode) {
  resumeProtocolInput.value = protoCode
  resumeByProtocol(protoCode)
}

function handleOpenSchedulePicker() {
  if (!selectedSlotDate.value && availableScheduleSlots.value.length) {
    selectedSlotDate.value = availableScheduleSlots.value[0].display
  }
  showSchedulePicker.value = true
}

async function handleConfirmOptionalSchedule() {
  const dateChoice =
    selectedSlotDate.value || availableScheduleSlots.value[0]?.display || ''
  if (confirmInstallationSchedule(dateChoice, selectedSlotPeriod.value)) {
    showSchedulePicker.value = false
    await nextTick()
    if (bodyScrollRef.value) {
      bodyScrollRef.value.scrollTop = 0
    }
  }
}

function handleStartFreshOrder() {
  resetFieldsForNewOrder('', props.selectedPlanId)
  showSchedulePicker.value = false
  nextTick(() => cepInputRef.value?.focus())
}

function stepSavedLabel(stepNum) {
  const found = stepsList.value.find((s) => s.number === Number(stepNum))
  return found ? `Passo ${found.number}: ${found.label}` : 'Em andamento'
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="props.open"
      class="assistant-backdrop"
      @click.self="closeModal"
    >
      <div
        class="assistant-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="assistant-dialog-title"
      >
        <!-- ================================================================
             SIDEBAR DESKTOP (>= 860px) — FIEL À MOLDURA APROVADA PELA GESTÃO
             ================================================================ -->
        <aside class="assistant-sidebar" aria-label="Etapas e resumo do pedido">
          <div class="assistant-sidebar__brand">
            <div class="assistant-sidebar__lockup">
              <img
                src="/brand/symbol-smile-white.svg"
                alt=""
                class="assistant-sidebar__symbol"
                width="30"
                height="34"
                aria-hidden="true"
              />
              <img
                src="/brand/logo-wordmark-white.svg"
                alt="Toaí Telecom"
                class="assistant-sidebar__wordmark"
                width="88"
                height="34"
              />
            </div>
            <span class="assistant-sidebar__tag">ASSINATURA ASSISTIDA</span>
          </div>

          <ol class="assistant-stepper">
            <li
              v-for="step in stepsList"
              :key="step.key"
              class="assistant-stepper__item"
              :class="{
                'is-active': step.number === currentStep && !resumePanelOpen,
                'is-done': step.number < currentStep,
                'is-clickable':
                  step.number <= highestConfirmedStep &&
                  currentStep < 5 &&
                  step.number !== currentStep,
              }"
            >
              <button
                type="button"
                class="assistant-stepper__btn"
                :disabled="step.number > highestConfirmedStep || currentStep === 5"
                :aria-current="step.number === currentStep ? 'step' : undefined"
                @click="
                  resumePanelOpen = false;
                  goToStep(step.number)
                "
              >
                <span class="assistant-stepper__circle">
                  <Check
                    v-if="step.number < currentStep"
                    :size="14"
                    :stroke-width="2.5"
                    aria-hidden="true"
                  />
                  <template v-else>{{ step.number }}</template>
                </span>
                <span class="assistant-stepper__label">{{ step.label }}</span>
              </button>
            </li>
          </ol>

          <div class="assistant-summary">
            <span class="assistant-summary__heading">SEU RESUMO</span>

            <div class="assistant-summary__row">
              <Home :size="16" :stroke-width="1.9" class="assistant-summary__icon" aria-hidden="true" />
              <div class="assistant-summary__meta">
                <span class="assistant-summary__caption">Instalação</span>
                <strong class="assistant-summary__value">{{ compactAddressSummary }}</strong>
              </div>
            </div>

            <div class="assistant-summary__row">
              <Wifi :size="16" :stroke-width="1.9" class="assistant-summary__icon" aria-hidden="true" />
              <div class="assistant-summary__meta">
                <span class="assistant-summary__caption">Plano escolhido</span>
                <strong class="assistant-summary__value">
                  {{ activePlan?.speedNumber }} {{ activePlan?.speedUnit }} · {{ activePlan?.priceFormatted }}
                </strong>
              </div>
            </div>

            <div v-if="protocol" class="assistant-protocol-pill">
              <div class="assistant-protocol-pill__info">
                <span class="assistant-protocol-pill__label">Protocolo único</span>
                <strong class="assistant-protocol-pill__code">{{ protocol }}</strong>
              </div>
              <button
                type="button"
                class="assistant-protocol-pill__copy"
                :aria-label="`Copiar protocolo ${protocol}`"
                @click="copyTextToClipboard(protocol, 'protocol')"
              >
                <Check v-if="copiedProtocol" :size="14" :stroke-width="2.3" aria-hidden="true" />
                <Copy v-else :size="14" :stroke-width="2" aria-hidden="true" />
                <span>{{ copiedProtocol ? 'Copiado' : 'Copiar' }}</span>
              </button>
            </div>

            <div class="assistant-security-seal">
              <ShieldCheck :size="15" :stroke-width="2" aria-hidden="true" />
              <span>Conexão criptografada · Proteção LGPD</span>
            </div>
          </div>

          <img
            src="/brand/smile-arc.svg"
            alt=""
            class="assistant-sidebar__arc"
            width="160"
            height="58"
            aria-hidden="true"
          />
        </aside>

        <!-- ================================================================
             BARRA SUPERIOR COMPACTA MOBILE (< 860px) COM PÍLULA EXPANSÍVEL
             ================================================================ -->
        <header class="assistant-mobile-bar">
          <div class="assistant-mobile-bar__top">
            <div class="assistant-mobile-bar__step">
              <span class="assistant-mobile-bar__kicker">
                {{ resumePanelOpen ? 'Retomada' : `Passo ${currentStep} de 5` }}
              </span>
              <strong class="assistant-mobile-bar__title">
                {{ resumePanelOpen ? 'Protocolo TOAI' : currentStepMeta.label }}
              </strong>
            </div>

            <div class="assistant-mobile-bar__actions">
              <button
                type="button"
                class="assistant-mobile-pill"
                :aria-expanded="mobileSummaryExpanded"
                @click="mobileSummaryExpanded = !mobileSummaryExpanded"
              >
                <span>{{ activePlan?.speedNumber }} {{ activePlan?.speedUnit }} · {{ activePlan?.priceFormatted }}</span>
                <ChevronUp v-if="mobileSummaryExpanded" :size="15" :stroke-width="2.2" aria-hidden="true" />
                <ChevronDown v-else :size="15" :stroke-width="2.2" aria-hidden="true" />
              </button>

              <button
                type="button"
                class="assistant-mobile-close"
                aria-label="Fechar assistente"
                @click="closeModal"
              >
                <X :size="20" :stroke-width="2.2" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div class="assistant-progress assistant-progress--mobile" aria-hidden="true">
            <div class="assistant-progress__fill" :style="{ width: progressPercentage }"></div>
          </div>

          <div v-if="mobileSummaryExpanded" class="assistant-mobile-drawer">
            <div class="assistant-mobile-drawer__grid">
              <div>
                <span class="assistant-mobile-drawer__label">Endereço</span>
                <strong>{{ compactAddressSummary }}</strong>
              </div>
              <div>
                <span class="assistant-mobile-drawer__label">Plano selecionado</span>
                <strong>{{ activePlan?.name }} ({{ activePlan?.priceFormatted }}/mês)</strong>
              </div>
            </div>

            <div v-if="protocol" class="assistant-mobile-drawer__proto">
              <div>
                <span class="assistant-mobile-drawer__label">Protocolo TOAI</span>
                <strong>{{ protocol }}</strong>
              </div>
              <button
                type="button"
                class="assistant-protocol-pill__copy"
                @click="copyTextToClipboard(protocol, 'protocol')"
              >
                <Check v-if="copiedProtocol" :size="14" :stroke-width="2.3" aria-hidden="true" />
                <Copy v-else :size="14" :stroke-width="2" aria-hidden="true" />
                <span>{{ copiedProtocol ? 'Copiado' : 'Copiar' }}</span>
              </button>
            </div>

            <div class="assistant-mobile-drawer__footer">
              <button
                type="button"
                class="assistant-mobile-drawer__resume"
                @click="toggleResumeMode"
              >
                <Search :size="14" :stroke-width="2" aria-hidden="true" />
                <span>{{ resumePanelOpen ? 'Voltar ao pedido atual' : 'Já tem protocolo? Retomar pedido' }}</span>
              </button>
            </div>
          </div>
        </header>

        <!-- ================================================================
             PAINEL PRINCIPAL DIREITO (#FFFFFF)
             ================================================================ -->
        <div class="assistant-main">
          <!-- Header Desktop -->
          <header class="assistant-header">
            <div class="assistant-header__bar">
              <div class="assistant-header__meta">
                <span class="assistant-header__step">
                  {{ resumePanelOpen ? 'Atendimento contínuo' : `Passo ${currentStep} de 5` }}
                </span>
                <strong class="assistant-header__name">
                  {{ resumePanelOpen ? 'Retomar pedido' : currentStepMeta.label }}
                </strong>
              </div>

              <div class="assistant-header__right">
                <button
                  v-if="currentStep < 5 || resumePanelOpen"
                  type="button"
                  class="assistant-resume-trigger"
                  @click="toggleResumeMode"
                >
                  <Search :size="14" :stroke-width="2" aria-hidden="true" />
                  <span>
                    {{ resumePanelOpen ? 'Voltar ao preenchimento' : 'Já tem protocolo? Retomar pedido' }}
                  </span>
                </button>

                <button
                  type="button"
                  class="assistant-close-btn"
                  aria-label="Fechar janela de assinatura"
                  @click="closeModal"
                >
                  <X :size="20" :stroke-width="2" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div class="assistant-progress" aria-hidden="true">
              <div class="assistant-progress__fill" :style="{ width: progressPercentage }"></div>
            </div>
          </header>

          <!-- Corpo Rolável -->
          <div ref="bodyScrollRef" class="assistant-body">
            <div
              v-if="resumeSuccessMessage && !resumePanelOpen"
              class="status-banner status-banner--success assistant-banner-compact"
              role="status"
            >
              <CheckCircle2 :size="18" :stroke-width="2" aria-hidden="true" />
              <span>{{ resumeSuccessMessage }}</span>
            </div>

            <!-- ============================================================
                 MODO RETOMADA DE PEDIDO POR PROTOCOLO (LOCALSTORAGE)
                 ============================================================ -->
            <section v-if="resumePanelOpen" class="step-section">
              <div class="step-intro">
                <div class="icon-box">
                  <Search :size="22" :stroke-width="1.9" aria-hidden="true" />
                </div>
                <span class="eyebrow">CONTINUIDADE GARANTIDA</span>
                <h2 id="assistant-dialog-title" class="step-title heading-editorial">
                  Retome seu pedido pelo <strong>Protocolo TOAI</strong>
                </h2>
                <p class="step-subtitle">
                  Informe o código gerado anteriormente para voltar direto à etapa salva.
                </p>
              </div>

              <form class="form-stack" @submit.prevent="resumeByProtocol()">
                <div class="field-group">
                  <label for="resume-protocol-input" class="field-label">Protocolo TOAI</label>
                  <input
                    id="resume-protocol-input"
                    ref="resumeInputRef"
                    v-model="resumeProtocolInput"
                    type="text"
                    class="field-input"
                    :class="{ 'field-input--error': resumeError }"
                    placeholder="Ex.: TOAI-2026-123456"
                    autocomplete="off"
                  />
                  <span v-if="resumeError" class="field-error">{{ resumeError }}</span>
                </div>

                <div v-if="savedOrdersList.length" class="saved-protocols">
                  <span class="saved-protocols__title">Pedidos salvos neste dispositivo:</span>
                  <div class="saved-protocols__list">
                    <button
                      v-for="item in savedOrdersList"
                      :key="item.protocol"
                      type="button"
                      class="saved-protocol-card"
                      @click="handleSelectSavedProtocol(item.protocol)"
                    >
                      <div class="saved-protocol-card__main">
                        <strong>{{ item.protocol }}</strong>
                        <span>{{ item.address?.street ? `${item.address.street}${item.address.number ? `, ${item.address.number}` : ''}` : 'Consulta iniciada' }}</span>
                      </div>
                      <div class="saved-protocol-card__meta">
                        <span class="badge badge--brand">{{ stepSavedLabel(item.currentStep) }}</span>
                      </div>
                    </button>
                  </div>
                </div>
              </form>
            </section>

            <!-- ============================================================
                 PASSO 1 DE 5 — ENDEREÇO (VIABILIDADE ERP, 2ª INSTALAÇÃO & REDE NEUTRA)
                 ============================================================ -->
            <section v-else-if="currentStep === 1" class="step-section">
              <!-- 1A. Formulário Principal de Endereço -->
              <template v-if="addressSubstate === 'form'">
                <div class="step-intro">
                  <div class="step-intro__top-row">
                    <div class="icon-box">
                      <MapPin :size="22" :stroke-width="1.9" aria-hidden="true" />
                    </div>
                    <button
                      type="button"
                      class="mobile-inline-resume"
                      @click="toggleResumeMode"
                    >
                      Já tem protocolo? Retomar
                    </button>
                  </div>
                  <span class="eyebrow">VAMOS COMEÇAR POR AÍ</span>
                  <h2 id="assistant-dialog-title" class="step-title heading-editorial">
                    Onde vamos instalar <strong>sua internet?</strong>
                  </h2>
                  <p class="step-subtitle">
                    Digite o CEP para confirmar a cobertura fibra óptica na sua rua.
                  </p>
                </div>

                <form class="form-stack" @submit.prevent="confirmAddressStep">
                  <div class="form-row form-row--cep">
                    <div class="field-group">
                      <label for="wiz-cep" class="field-label">CEP</label>
                      <div class="input-with-spinner">
                        <input
                          id="wiz-cep"
                          ref="cepInputRef"
                          :value="address.cep"
                          type="text"
                          inputmode="numeric"
                          autocomplete="postal-code"
                          maxlength="9"
                          placeholder="00000-000"
                          class="field-input"
                          :class="{ 'field-input--error': fieldErrors.cep }"
                          @input="handleCepInput"
                        />
                        <Loader2
                          v-if="cepLookupLoading"
                          :size="18"
                          class="spin-icon"
                          aria-hidden="true"
                        />
                      </div>
                      <span v-if="fieldErrors.cep" class="field-error">{{ fieldErrors.cep }}</span>
                      <span v-else-if="cepLookupHint" class="field-hint">{{ cepLookupHint }}</span>
                    </div>

                    <div class="field-group">
                      <label for="wiz-street" class="field-label">Endereço</label>
                      <input
                        id="wiz-street"
                        v-model="address.street"
                        type="text"
                        autocomplete="street-address"
                        placeholder="Rua ou avenida"
                        class="field-input"
                        :class="{ 'field-input--error': fieldErrors.street }"
                        @input="fieldErrors.street = ''"
                      />
                      <span v-if="fieldErrors.street" class="field-error">{{ fieldErrors.street }}</span>
                    </div>
                  </div>

                  <div class="form-row form-row--num">
                    <div class="field-group">
                      <label for="wiz-number" class="field-label">Número</label>
                      <input
                        id="wiz-number"
                        ref="numberInputRef"
                        v-model="address.number"
                        type="text"
                        inputmode="text"
                        placeholder="Ex.: 100"
                        :disabled="address.isWithoutNumber"
                        class="field-input"
                        :class="{ 'field-input--error': fieldErrors.number }"
                        @input="fieldErrors.number = ''"
                      />
                      <span v-if="fieldErrors.number" class="field-error">{{ fieldErrors.number }}</span>
                    </div>

                    <div class="field-group">
                      <label for="wiz-complement" class="field-label">Complemento (opcional)</label>
                      <input
                        id="wiz-complement"
                        ref="complementInputRef"
                        v-model="address.complement"
                        type="text"
                        placeholder="Apartamento, bloco, casa 2..."
                        class="field-input"
                      />
                    </div>
                  </div>

                  <div class="form-row form-row--locality">
                    <div class="field-group">
                      <label for="wiz-neighborhood" class="field-label">Bairro</label>
                      <input
                        id="wiz-neighborhood"
                        v-model="address.neighborhood"
                        type="text"
                        placeholder="Bairro"
                        class="field-input"
                      />
                    </div>

                    <div class="field-group">
                      <label for="wiz-city" class="field-label">Cidade</label>
                      <input
                        id="wiz-city"
                        v-model="address.city"
                        type="text"
                        placeholder="Cidade"
                        class="field-input"
                        :class="{ 'field-input--error': fieldErrors.city }"
                        @input="fieldErrors.city = ''"
                      />
                      <span v-if="fieldErrors.city" class="field-error">{{ fieldErrors.city }}</span>
                    </div>

                    <div class="field-group">
                      <label for="wiz-uf" class="field-label">UF</label>
                      <input
                        id="wiz-uf"
                        v-model="address.uf"
                        type="text"
                        maxlength="2"
                        placeholder="ES"
                        class="field-input field-input--uf"
                      />
                    </div>
                  </div>

                  <div class="address-options">
                    <label class="check-row">
                      <input
                        type="checkbox"
                        :checked="address.isWithoutNumber"
                        @change="handleToggleWithoutNumber"
                      />
                      <span>Endereço sem número predial (lote / S/N)</span>
                    </label>

                    <label class="check-row">
                      <input
                        v-model="address.hasExistingInstallationFlag"
                        type="checkbox"
                      />
                      <span>Já existe internet Toaí neste endereço (solicitar 2º ponto)</span>
                    </label>
                  </div>

                  <div class="inline-links-row">
                    <button
                      type="button"
                      class="text-link"
                      @click="openSpecialAvailabilityFlow"
                    >
                      Não encontrei meu CEP / Consultar disponibilidade especial
                    </button>
                  </div>
                </form>
              </template>

              <!-- 1B. Viabilidade Inconclusiva (Ex.: Endereço S/N) -->
              <template v-else-if="addressSubstate === 'inconclusive'">
                <div class="step-intro">
                  <div class="icon-box icon-box--warning">
                    <AlertCircle :size="22" :stroke-width="1.9" aria-hidden="true" />
                  </div>
                  <span class="eyebrow">VALIDAÇÃO DE LOCALIZAÇÃO</span>
                  <h2 id="assistant-dialog-title" class="step-title heading-editorial">
                    Precisamos conferir o <strong>ponto na rua</strong>
                  </h2>
                  <p class="step-subtitle">
                    Endereços sem número exato passam por confirmação rápida da nossa equipe técnica no mesmo protocolo.
                  </p>
                </div>

                <div class="summary-box">
                  <span class="summary-box__label">Endereço informado ({{ protocol }})</span>
                  <strong class="summary-box__value">{{ fullAddressSummary }}</strong>
                </div>

                <form class="form-stack" @submit.prevent="submitTechnicalValidationRequest">
                  <div class="form-row form-row--two">
                    <div class="field-group">
                      <label for="inc-name" class="field-label">Seu nome completo</label>
                      <input
                        id="inc-name"
                        v-model="leadContact.name"
                        type="text"
                        autocomplete="name"
                        placeholder="Nome e sobrenome"
                        class="field-input"
                        :class="{ 'field-input--error': fieldErrors.leadName }"
                        @input="fieldErrors.leadName = ''"
                      />
                      <span v-if="fieldErrors.leadName" class="field-error">{{ fieldErrors.leadName }}</span>
                    </div>

                    <div class="field-group">
                      <label for="inc-phone" class="field-label">Celular com WhatsApp</label>
                      <input
                        id="inc-phone"
                        :value="leadContact.phone"
                        type="tel"
                        inputmode="tel"
                        autocomplete="tel"
                        maxlength="15"
                        placeholder="(27) 99999-9999"
                        class="field-input"
                        :class="{ 'field-input--error': fieldErrors.leadPhone }"
                        @input="
                          leadContact.phone = formatPhone($event.target.value);
                          fieldErrors.leadPhone = ''
                        "
                      />
                      <span v-if="fieldErrors.leadPhone" class="field-error">{{ fieldErrors.leadPhone }}</span>
                    </div>
                  </div>
                </form>
              </template>

              <!-- 1C. Confirmação de Validação Técnica Solicitada -->
              <template v-else-if="addressSubstate === 'tech-validation-sent'">
                <div class="step-intro">
                  <div class="icon-box icon-box--success">
                    <CheckCircle2 :size="22" :stroke-width="2" aria-hidden="true" />
                  </div>
                  <span class="eyebrow">ANÁLISE TÉCNICA EM ANDAMENTO</span>
                  <h2 id="assistant-dialog-title" class="step-title heading-editorial">
                    Validação técnica <strong>registrada com sucesso</strong>
                  </h2>
                  <p class="step-subtitle">
                    Nossa equipe conferirá a caixa óptica mais próxima e avisará você no WhatsApp.
                  </p>
                </div>

                <div class="protocol-highlight-card">
                  <div>
                    <span class="protocol-highlight-card__label">Protocolo do atendimento</span>
                    <strong class="protocol-highlight-card__code">{{ protocol }}</strong>
                  </div>
                  <button
                    type="button"
                    class="btn btn--outline btn--sm"
                    @click="copyTextToClipboard(protocol, 'protocol')"
                  >
                    <Copy :size="15" :stroke-width="2" aria-hidden="true" />
                    <span>{{ copiedProtocol ? 'Copiado!' : 'Copiar protocolo' }}</span>
                  </button>
                </div>
              </template>

              <!-- 1D. Instalação Já Existente no Endereço (2º Ponto) -->
              <template v-else-if="addressSubstate === 'second-install'">
                <div class="step-intro">
                  <div class="icon-box">
                    <Home :size="22" :stroke-width="1.9" aria-hidden="true" />
                  </div>
                  <span class="eyebrow">CONEXÃO ATIVA NO LOCAL</span>
                  <h2 id="assistant-dialog-title" class="step-title heading-editorial">
                    Já existe conexão <strong>neste endereço</strong>
                  </h2>
                  <p class="step-subtitle">
                    Se for outro apartamento ou casa no terreno, revise o complemento. Para solicitar um 2º ponto, confirme seu contato abaixo.
                  </p>
                </div>

                <div class="summary-box">
                  <span class="summary-box__label">Local verificado</span>
                  <strong class="summary-box__value">{{ fullAddressSummary }}</strong>
                </div>

                <form class="form-stack" @submit.prevent="authorizeSecondInstallationAndProceed">
                  <div class="form-row form-row--two">
                    <div class="field-group">
                      <label for="sec-name" class="field-label">Nome para contato</label>
                      <input
                        id="sec-name"
                        v-model="leadContact.name"
                        type="text"
                        autocomplete="name"
                        placeholder="Nome e sobrenome"
                        class="field-input"
                        :class="{ 'field-input--error': fieldErrors.leadName }"
                        @input="fieldErrors.leadName = ''"
                      />
                      <span v-if="fieldErrors.leadName" class="field-error">{{ fieldErrors.leadName }}</span>
                    </div>

                    <div class="field-group">
                      <label for="sec-phone" class="field-label">Celular com WhatsApp</label>
                      <input
                        id="sec-phone"
                        :value="leadContact.phone"
                        type="tel"
                        inputmode="tel"
                        autocomplete="tel"
                        maxlength="15"
                        placeholder="(27) 99999-9999"
                        class="field-input"
                        :class="{ 'field-input--error': fieldErrors.leadPhone }"
                        @input="
                          leadContact.phone = formatPhone($event.target.value);
                          fieldErrors.leadPhone = ''
                        "
                      />
                      <span v-if="fieldErrors.leadPhone" class="field-error">{{ fieldErrors.leadPhone }}</span>
                    </div>
                  </div>
                </form>
              </template>

              <!-- 1E. Sem Cobertura Direta / Consulta de Rede Neutra -->
              <template v-else-if="addressSubstate === 'no-coverage'">
                <div class="step-intro">
                  <span class="badge badge--brand">EXPANSÃO E REDE PARCEIRA</span>
                  <h2 id="assistant-dialog-title" class="step-title heading-editorial">
                    Vamos consultar <strong>disponibilidade na rua</strong>
                  </h2>
                  <p class="step-subtitle">
                    Deixe seu nome e WhatsApp. Consultamos a viabilidade via rede neutra vinculada ao seu protocolo.
                  </p>
                </div>

                <form class="form-stack" @submit.prevent="submitNeutralNetworkLead">
                  <div class="form-row form-row--two">
                    <div class="field-group">
                      <label for="rn-name" class="field-label">Seu nome completo</label>
                      <input
                        id="rn-name"
                        v-model="leadContact.name"
                        type="text"
                        autocomplete="name"
                        placeholder="Ex.: Carlos Eduardo Silva"
                        class="field-input"
                        :class="{ 'field-input--error': fieldErrors.leadName }"
                        @input="fieldErrors.leadName = ''"
                      />
                      <span v-if="fieldErrors.leadName" class="field-error">{{ fieldErrors.leadName }}</span>
                    </div>

                    <div class="field-group">
                      <label for="rn-phone" class="field-label">Celular com WhatsApp</label>
                      <input
                        id="rn-phone"
                        :value="leadContact.phone"
                        type="tel"
                        inputmode="tel"
                        autocomplete="tel"
                        maxlength="15"
                        placeholder="(27) 99999-9999"
                        class="field-input"
                        :class="{ 'field-input--error': fieldErrors.leadPhone }"
                        @input="
                          leadContact.phone = formatPhone($event.target.value);
                          fieldErrors.leadPhone = ''
                        "
                      />
                      <span v-if="fieldErrors.leadPhone" class="field-error">{{ fieldErrors.leadPhone }}</span>
                    </div>
                  </div>

                  <div class="field-group">
                    <label for="rn-street" class="field-label">Rua / referência e bairro (opcional)</label>
                    <input
                      id="rn-street"
                      v-model="address.street"
                      type="text"
                      placeholder="Ex.: Rua das Palmeiras, 45 — Serra/ES"
                      class="field-input"
                    />
                  </div>
                </form>
              </template>

              <!-- 1F. Endereço Encaminhado para Análise Comercial de Rede Neutra -->
              <template v-else-if="addressSubstate === 'neutral-sent'">
                <div class="step-intro">
                  <div class="icon-box icon-box--success">
                    <CheckCircle2 :size="22" :stroke-width="2" aria-hidden="true" />
                  </div>
                  <span class="eyebrow">ENDEREÇO EM ANÁLISE</span>
                  <h2 id="assistant-dialog-title" class="step-title heading-editorial">
                    Seu endereço está em <strong>análise comercial</strong>
                  </h2>
                  <p class="step-subtitle">
                    Nossa equipe comercial avalia a disponibilidade via rede parceira e retornará no seu WhatsApp.
                  </p>
                </div>

                <div class="protocol-highlight-card">
                  <div>
                    <span class="protocol-highlight-card__label">Protocolo único vinculado</span>
                    <strong class="protocol-highlight-card__code">{{ protocol }}</strong>
                    <span class="protocol-highlight-card__sub">
                      Atendimento #{{ ixcState.leadId }} · {{ leadContact.phone }}
                    </span>
                  </div>
                  <button
                    type="button"
                    class="btn btn--outline btn--sm"
                    @click="copyTextToClipboard(protocol, 'protocol')"
                  >
                    <Copy :size="15" :stroke-width="2" aria-hidden="true" />
                    <span>{{ copiedProtocol ? 'Copiado!' : 'Copiar' }}</span>
                  </button>
                </div>
              </template>
            </section>

            <!-- ============================================================
                 PASSO 2 DE 5 — PLANOS (MAPEAMENTO DE OFERTA IXC EM 1 CLIQUE)
                 ============================================================ -->
            <section v-else-if="currentStep === 2" class="step-section">
              <div class="step-intro">
                <div class="coverage-confirmed-bar">
                  <span class="badge badge--success">
                    <CheckCircle2 :size="14" :stroke-width="2.2" aria-hidden="true" />
                    Cobertura confirmada
                  </span>
                  <span class="coverage-confirmed-bar__addr">
                    {{ compactAddressSummary }}
                  </span>
                  <button
                    type="button"
                    class="text-link text-link--xs"
                    @click="goToStep(1)"
                  >
                    Alterar
                  </button>
                </div>

                <h2 id="assistant-dialog-title" class="step-title heading-editorial">
                  Qual velocidade <strong>combina com você?</strong>
                </h2>
                <p class="step-subtitle">
                  Todos os planos incluem roteador Wi-Fi em comodato e instalação grátis.
                </p>
              </div>

              <div class="plan-picker" role="radiogroup" aria-label="Planos residenciais disponíveis">
                <button
                  v-for="plan in props.plans"
                  :key="plan.id"
                  type="button"
                  role="radio"
                  :aria-checked="String(plan.id) === String(activePlan?.id)"
                  class="plan-option"
                  :class="{ 'is-selected': String(plan.id) === String(activePlan?.id) }"
                  @click="selectPlan(plan.id)"
                >
                  <div class="plan-option__left">
                    <div class="plan-option__badges">
                      <span
                        v-if="String(plan.id) === String(activePlan?.id)"
                        class="badge badge--featured"
                      >
                        Escolhido por você
                      </span>
                      <span
                        v-else-if="plan.featured"
                        class="badge badge--brand"
                      >
                        {{ plan.badge || 'Mais escolhido' }}
                      </span>
                      <span class="plan-option__tier">{{ plan.tierLabel }}</span>
                    </div>

                    <div class="speed-display">
                      <span class="speed-display__number">{{ plan.speedNumber }}</span>
                      <span class="speed-display__unit">{{ plan.speedUnit }}</span>
                    </div>

                    <p class="plan-option__specs">
                      {{ plan.wifiSpec }} · {{ plan.downloadMbps }}/{{ plan.uploadMbps }} Mbps
                    </p>
                  </div>

                  <div class="plan-option__right">
                    <div class="price-lockup">
                      <span class="price-lockup__currency">{{ plan.priceCurrency }}</span>
                      <span class="price-lockup__amount">{{ plan.priceAmount }}</span>
                      <span class="price-lockup__cents">{{ plan.priceCents }}</span>
                      <span class="price-lockup__period">{{ plan.pricePeriod }}</span>
                    </div>

                    <span class="plan-option__radio" aria-hidden="true">
                      <Check
                        v-if="String(plan.id) === String(activePlan?.id)"
                        :size="14"
                        :stroke-width="2.6"
                      />
                    </span>
                  </div>
                </button>
              </div>

              <div class="b2b-callout">
                <Building2 :size="16" :stroke-width="1.9" aria-hidden="true" />
                <span>Contratando para empresa (CNPJ) ou evento?</span>
                <button type="button" class="text-link" @click="openBusinessConsultant">
                  Falar com consultor corporativo
                </button>
              </div>
            </section>

            <!-- ============================================================
                 PASSO 3 DE 5 — SEUS DADOS (TITULAR + PROPOSTA VERSIONADA IXC)
                 ============================================================ -->
            <section v-else-if="currentStep === 3" class="step-section">
              <template v-if="customerSubstate === 'form'">
                <div class="step-intro">
                  <div class="icon-box">
                    <UserCheck :size="22" :stroke-width="1.9" aria-hidden="true" />
                  </div>
                  <span class="eyebrow">DADOS DO TITULAR</span>
                  <h2 id="assistant-dialog-title" class="step-title heading-editorial">
                    Quem será o <strong>titular da assinatura?</strong>
                  </h2>
                  <p class="step-subtitle">
                    Seus dados geram a proposta vinculada ao protocolo {{ protocol }}.
                  </p>
                </div>

                <form class="form-stack" @submit.prevent="confirmCustomerStep">
                  <div class="field-group">
                    <label for="cust-name" class="field-label">Nome completo</label>
                    <input
                      id="cust-name"
                      v-model="customer.fullName"
                      type="text"
                      autocomplete="name"
                      placeholder="Ex.: Mariana Alves Costa"
                      class="field-input"
                      :class="{ 'field-input--error': fieldErrors.fullName }"
                      @input="fieldErrors.fullName = ''"
                    />
                    <span v-if="fieldErrors.fullName" class="field-error">{{ fieldErrors.fullName }}</span>
                  </div>

                  <div class="form-row form-row--two">
                    <div class="field-group">
                      <label for="cust-cpf" class="field-label">CPF</label>
                      <input
                        id="cust-cpf"
                        :value="customer.cpf"
                        type="text"
                        inputmode="numeric"
                        maxlength="14"
                        placeholder="000.000.000-00"
                        class="field-input"
                        :class="{ 'field-input--error': fieldErrors.cpf }"
                        @input="
                          customer.cpf = formatCpf($event.target.value);
                          fieldErrors.cpf = ''
                        "
                      />
                      <span v-if="fieldErrors.cpf" class="field-error">{{ fieldErrors.cpf }}</span>
                    </div>

                    <div class="field-group">
                      <label for="cust-phone" class="field-label">Celular com WhatsApp</label>
                      <input
                        id="cust-phone"
                        :value="customer.phone"
                        type="tel"
                        inputmode="tel"
                        autocomplete="tel"
                        maxlength="15"
                        placeholder="(27) 99999-9999"
                        class="field-input"
                        :class="{ 'field-input--error': fieldErrors.phone }"
                        @input="
                          customer.phone = formatPhone($event.target.value);
                          fieldErrors.phone = ''
                        "
                      />
                      <span v-if="fieldErrors.phone" class="field-error">{{ fieldErrors.phone }}</span>
                    </div>
                  </div>

                  <div class="field-group">
                    <label for="cust-email" class="field-label">E-mail para envio do contrato</label>
                    <input
                      id="cust-email"
                      v-model="customer.email"
                      type="email"
                      inputmode="email"
                      autocomplete="email"
                      placeholder="voce@exemplo.com.br"
                      class="field-input"
                      :class="{ 'field-input--error': fieldErrors.email }"
                      @input="fieldErrors.email = ''"
                    />
                    <span v-if="fieldErrors.email" class="field-error">{{ fieldErrors.email }}</span>
                  </div>

                  <div v-if="stepProcessing" class="processing-pill" role="status" aria-live="polite">
                    <Loader2 :size="18" class="spin-icon" aria-hidden="true" />
                    <span>{{ stepProcessingLabel }}</span>
                  </div>
                </form>
              </template>

              <!-- Caso de análise cadastral pendente -->
              <template v-else>
                <div class="step-intro">
                  <div class="icon-box">
                    <Clock :size="22" :stroke-width="1.9" aria-hidden="true" />
                  </div>
                  <span class="eyebrow">VALIDAÇÃO CADASTRAL</span>
                  <h2 id="assistant-dialog-title" class="step-title heading-editorial">
                    Estamos concluindo a <strong>confirmação cadastral</strong>
                  </h2>
                  <p class="step-subtitle">
                    {{ props.workflowConfig?.inconclusiveCreditNote || 'Consulta em revisão comercial.' }} Seu protocolo {{ protocol }} já está garantido.
                  </p>
                </div>
              </template>
            </section>

            <!-- ============================================================
                 PASSO 4 DE 5 — PAGAMENTO (RESUMO + ANTECIPAÇÃO + ACEITE + CHECKOUT 05:00)
                 ============================================================ -->
            <section v-else-if="currentStep === 4" class="step-section">
              <!-- 4A. Revisão da Oferta, Antecipação, Recorrência e Aceite Formal -->
              <template v-if="paymentSubstate === 'review'">
                <div class="step-intro step-intro--compact">
                  <span class="eyebrow">RESUMO E CONFIRMAÇÃO</span>
                  <h2 id="assistant-dialog-title" class="step-title heading-editorial">
                    Revise sua oferta antes de <strong>confirmar</strong>
                  </h2>
                  <p class="step-subtitle">
                    {{ props.workflowConfig?.reviewOfferLabel || 'Revisar endereço, plano, mensalidade, taxas e valor a pagar hoje' }}.
                  </p>
                </div>

                <!-- Card Limpo de Resumo da Oferta -->
                <div class="offer-review-card">
                  <div class="offer-review-card__row">
                    <div>
                      <span class="offer-review-card__label">Endereço de instalação</span>
                      <strong class="offer-review-card__val">{{ fullAddressSummary }}</strong>
                    </div>
                    <button type="button" class="text-link text-link--xs" @click="goToStep(1)">
                      Editar
                    </button>
                  </div>

                  <div class="offer-review-card__row">
                    <div>
                      <span class="offer-review-card__label">Plano escolhido</span>
                      <strong class="offer-review-card__val">
                        {{ activePlan?.name }} · {{ activePlan?.wifiSpec }}
                      </strong>
                    </div>
                    <button type="button" class="text-link text-link--xs" @click="goToStep(2)">
                      Trocar
                    </button>
                  </div>

                  <div class="offer-review-card__metrics">
                    <div>
                      <span class="offer-review-card__label">Mensalidade</span>
                      <strong>{{ activePlan?.priceFormatted }}/mês</strong>
                    </div>
                    <div>
                      <span class="offer-review-card__label">Taxas e instalação</span>
                      <span class="badge badge--success">Grátis</span>
                    </div>
                    <div>
                      <span class="offer-review-card__label">Valor a pagar hoje</span>
                      <strong class="offer-review-card__today">{{ amountDueTodayFormatted }}</strong>
                    </div>
                  </div>
                </div>

                <!-- Política Comercial de Pagamento Inicial (R$ 0 hoje vs. Antecipação Online) -->
                <div class="choice-block">
                  <span class="choice-block__title">Como prefere iniciar sua assinatura?</span>

                  <div class="choice-grid">
                    <button
                      v-if="ixcState.creditStatus !== 'advance_required'"
                      type="button"
                      class="choice-card"
                      :class="{ 'is-selected': ixcState.advanceMode === 'post_install' }"
                      @click="setAdvanceMode('post_install')"
                    >
                      <div class="choice-card__top">
                        <strong>Pagar apenas na 1ª fatura após instalação</strong>
                        <span class="badge badge--neutral">R$ 0,00 hoje</span>
                      </div>
                      <p>Você só começa a pagar depois que sua fibra estiver instalada e ativa.</p>
                    </button>

                    <button
                      type="button"
                      class="choice-card"
                      :class="{ 'is-selected': ixcState.advanceMode === 'advance_online' }"
                      @click="setAdvanceMode('advance_online')"
                    >
                      <div class="choice-card__top">
                        <strong>Antecipar pagamento online agora — Pix, Crédito ou Débito</strong>
                        <span class="badge badge--brand">{{ activePlan?.priceFormatted }} hoje</span>
                      </div>
                      <p>
                        Quita antecipadamente a {{ advanceTargetLabel }} com abatimento integral na fatura.
                      </p>
                    </button>
                  </div>
                </div>

                <!-- Oferta Enxuta de Cobrança Automática (Recorrência) com Fallback sem bloqueio -->
                <div class="choice-block">
                  <span class="choice-block__title">
                    {{ props.workflowConfig?.recurrencePrompt || 'Autoriza a recorrência?' }}
                  </span>
                  <div class="recurrence-pills">
                    <button
                      type="button"
                      class="recurrence-pill"
                      :class="{ 'is-selected': ixcState.recurrenceChoice === 'auto' }"
                      @click="setRecurrenceChoice('auto')"
                    >
                      <RefreshCw :size="15" :stroke-width="2" aria-hidden="true" />
                      <span>Sim, cobrança automática (Cartão / Pix Automático)</span>
                    </button>

                    <button
                      type="button"
                      class="recurrence-pill"
                      :class="{ 'is-selected': ixcState.recurrenceChoice === 'manual' }"
                      @click="setRecurrenceChoice('manual')"
                    >
                      <FileText :size="15" :stroke-width="2" aria-hidden="true" />
                      <span>Prefiro Pix ou Boleto mensal</span>
                    </button>
                  </div>
                </div>

                <!-- Checkbox Obrigatório de Aceite Formal Auditável -->
                <div class="acceptance-box" :class="{ 'has-error': fieldErrors.offerAccepted }">
                  <label class="check-row check-row--strong">
                    <input
                      v-model="ixcState.offerAccepted"
                      type="checkbox"
                      @change="fieldErrors.offerAccepted = ''"
                    />
                    <span>Li e aceito o resumo da oferta e os termos de contratação</span>
                  </label>

                  <div class="acceptance-box__links">
                    <button
                      type="button"
                      class="text-link text-link--xs"
                      @click="showContractTerms = !showContractTerms"
                    >
                      {{ showContractTerms ? 'Ocultar resumo contratual' : `Ver resumo contratual (${ixcState.offerVersion})` }}
                    </button>
                  </div>

                  <div v-if="showContractTerms" class="contract-terms-drawer">
                    <p>
                      <strong>Resumo auditável ({{ ixcState.offerVersion }}):</strong> Contratação do plano
                      {{ activePlan?.name }} ({{ activePlan?.downloadMbps }} Mbps download /
                      {{ activePlan?.uploadMbps }} Mbps upload) por {{ activePlan?.priceFormatted }}/mês, com
                      roteador Wi-Fi em comodato gratuito e instalação isenta. Proposta comercial
                      #{{ ixcState.proposalId || 'registrada' }} vinculada ao titular {{ customer.fullName }} e
                      ao protocolo {{ protocol }}.
                    </p>
                  </div>

                  <span v-if="fieldErrors.offerAccepted" class="field-error">
                    {{ fieldErrors.offerAccepted }}
                  </span>
                </div>

                <div v-if="stepProcessing" class="processing-pill" role="status" aria-live="polite">
                  <Loader2 :size="18" class="spin-icon" aria-hidden="true" />
                  <span>{{ stepProcessingLabel }}</span>
                </div>
              </template>

              <!-- 4B. Checkout Online Seguro (Pix | Crédito | Débito) com Cronômetro 05:00 -->
              <template v-else-if="paymentSubstate === 'checkout'">
                <div class="checkout-header">
                  <div>
                    <span class="eyebrow">PAGAMENTO ONLINE SEGURO</span>
                    <h2 id="assistant-dialog-title" class="step-title heading-editorial">
                      Conclua o pagamento de <strong>{{ amountDueTodayFormatted }}</strong>
                    </h2>
                  </div>

                  <div class="countdown-badge" role="timer" aria-live="off">
                    <Clock :size="15" :stroke-width="2.1" aria-hidden="true" />
                    <span>Expira em <strong>{{ formattedCountdown }}</strong></span>
                  </div>
                </div>

                <div
                  v-if="paymentDeclineMessage"
                  class="status-banner status-banner--error"
                  role="alert"
                >
                  <AlertCircle :size="18" :stroke-width="2" aria-hidden="true" />
                  <span>{{ paymentDeclineMessage }}</span>
                </div>

                <!-- Abas Rápidas: Pix | Cartão de Crédito | Cartão de Débito -->
                <div class="payment-tabs" role="tablist" aria-label="Meios de pagamento">
                  <button
                    type="button"
                    role="tab"
                    :aria-selected="ixcState.paymentMethod === 'pix'"
                    class="payment-tab"
                    :class="{ 'is-active': ixcState.paymentMethod === 'pix' }"
                    @click="selectPaymentMethod('pix')"
                  >
                    <QrCode :size="16" :stroke-width="2" aria-hidden="true" />
                    <span>Pix (QR Code / Copia e Cola)</span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    :aria-selected="ixcState.paymentMethod === 'credit'"
                    class="payment-tab"
                    :class="{ 'is-active': ixcState.paymentMethod === 'credit' }"
                    @click="selectPaymentMethod('credit')"
                  >
                    <CreditCard :size="16" :stroke-width="2" aria-hidden="true" />
                    <span>Cartão de Crédito</span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    :aria-selected="ixcState.paymentMethod === 'debit'"
                    class="payment-tab"
                    :class="{ 'is-active': ixcState.paymentMethod === 'debit' }"
                    @click="selectPaymentMethod('debit')"
                  >
                    <CreditCard :size="16" :stroke-width="2" aria-hidden="true" />
                    <span>Cartão de Débito</span>
                  </button>
                </div>

                <!-- Painel Pix -->
                <div v-if="ixcState.paymentMethod === 'pix'" class="pix-box">
                  <div class="pix-box__qr" aria-hidden="true">
                    <svg viewBox="0 0 120 120" width="116" height="116">
                      <rect width="120" height="120" rx="10" fill="#FFFFFF" />
                      <rect
                        v-for="cell in pixQrMatrix"
                        :key="cell.key"
                        :x="cell.x"
                        :y="cell.y"
                        width="6.5"
                        height="6.5"
                        rx="1.2"
                        fill="#020F53"
                      />
                    </svg>
                  </div>

                  <div class="pix-box__content">
                    <span class="pix-box__title">Escaneie o QR Code ou use o Pix Copia e Cola</span>
                    <p class="pix-box__hint">
                      Valor referente à {{ advanceTargetLabel }} ({{ amountDueTodayFormatted }}), abatido automaticamente no seu contrato.
                    </p>

                    <div class="pix-copy-row">
                      <input
                        type="text"
                        readonly
                        :value="pixCopyPasteCode"
                        aria-label="Código Pix Copia e Cola"
                        class="field-input pix-copy-row__input"
                      />
                      <button
                        type="button"
                        class="btn btn--navy"
                        @click="copyTextToClipboard(pixCopyPasteCode, 'pix')"
                      >
                        <Check v-if="copiedPix" :size="15" :stroke-width="2.3" aria-hidden="true" />
                        <Copy v-else :size="15" :stroke-width="2" aria-hidden="true" />
                        <span>{{ copiedPix ? 'Código copiado!' : 'Copiar Pix' }}</span>
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Painel Cartão de Crédito ou Débito -->
                <form v-else class="form-stack" @submit.prevent="submitOnlinePayment">
                  <div class="field-group">
                    <label for="card-num" class="field-label">
                      Número do cartão de {{ ixcState.paymentMethod === 'credit' ? 'crédito' : 'débito' }}
                    </label>
                    <input
                      id="card-num"
                      :value="cardForm.number"
                      type="text"
                      inputmode="numeric"
                      autocomplete="cc-number"
                      maxlength="19"
                      placeholder="0000 0000 0000 0000"
                      class="field-input"
                      :class="{ 'field-input--error': fieldErrors.cardNumber }"
                      @input="
                        cardForm.number = formatCardNumber($event.target.value);
                        fieldErrors.cardNumber = ''
                      "
                    />
                    <span v-if="fieldErrors.cardNumber" class="field-error">{{ fieldErrors.cardNumber }}</span>
                  </div>

                  <div class="field-group">
                    <label for="card-holder" class="field-label">Nome impresso no cartão</label>
                    <input
                      id="card-holder"
                      v-model="cardForm.holder"
                      type="text"
                      autocomplete="cc-name"
                      placeholder="Como está no cartão"
                      class="field-input"
                      :class="{ 'field-input--error': fieldErrors.cardHolder }"
                      @input="fieldErrors.cardHolder = ''"
                    />
                    <span v-if="fieldErrors.cardHolder" class="field-error">{{ fieldErrors.cardHolder }}</span>
                  </div>

                  <div class="form-row form-row--two">
                    <div class="field-group">
                      <label for="card-exp" class="field-label">Validade (MM/AA)</label>
                      <input
                        id="card-exp"
                        :value="cardForm.expiry"
                        type="text"
                        inputmode="numeric"
                        autocomplete="cc-exp"
                        maxlength="5"
                        placeholder="MM/AA"
                        class="field-input"
                        :class="{ 'field-input--error': fieldErrors.cardExpiry }"
                        @input="
                          cardForm.expiry = formatCardExpiry($event.target.value);
                          fieldErrors.cardExpiry = ''
                        "
                      />
                      <span v-if="fieldErrors.cardExpiry" class="field-error">{{ fieldErrors.cardExpiry }}</span>
                    </div>

                    <div class="field-group">
                      <label for="card-cvv" class="field-label">Código de segurança (CVV)</label>
                      <input
                        id="card-cvv"
                        :value="cardForm.cvv"
                        type="text"
                        inputmode="numeric"
                        autocomplete="cc-csc"
                        maxlength="4"
                        placeholder="123"
                        class="field-input"
                        :class="{ 'field-input--error': fieldErrors.cardCvv }"
                        @input="
                          cardForm.cvv = onlyDigits($event.target.value).slice(0, 4);
                          fieldErrors.cardCvv = ''
                        "
                      />
                      <span v-if="fieldErrors.cardCvv" class="field-error">{{ fieldErrors.cardCvv }}</span>
                    </div>
                  </div>
                </form>

                <div v-if="stepProcessing" class="processing-pill" role="status" aria-live="polite">
                  <Loader2 :size="18" class="spin-icon" aria-hidden="true" />
                  <span>{{ stepProcessingLabel }}</span>
                </div>
              </template>

              <!-- 4C. Tela Acolhedora de Expiração de 5 Minutos (Monitoramento Assíncrono Mantido) -->
              <template v-else-if="paymentSubstate === 'timeout'">
                <div class="step-intro">
                  <span class="badge badge--brand">PEDIDO PRESERVADO</span>
                  <h2 id="assistant-dialog-title" class="step-title heading-editorial">
                    Protocolo garantido! Avisaremos <strong>no WhatsApp.</strong>
                  </h2>
                  <p class="step-subtitle">
                    Assim que o pagamento compensar, avisaremos no seu WhatsApp sem cobrar duas vezes — ou tente novamente neste mesmo protocolo.
                  </p>
                </div>

                <div class="protocol-highlight-card">
                  <div>
                    <span class="protocol-highlight-card__label">Protocolo do seu pedido</span>
                    <strong class="protocol-highlight-card__code">{{ protocol }}</strong>
                  </div>
                  <button
                    type="button"
                    class="btn btn--outline btn--sm"
                    @click="copyTextToClipboard(protocol, 'protocol')"
                  >
                    <Copy :size="15" :stroke-width="2" aria-hidden="true" />
                    <span>{{ copiedProtocol ? 'Copiado!' : 'Copiar protocolo' }}</span>
                  </button>
                </div>

                <div class="inline-links-row">
                  <button
                    type="button"
                    class="text-link"
                    @click="restartPaymentWindow('pix')"
                  >
                    Gerar novo código Pix ou trocar meio de pagamento
                  </button>
                </div>
              </template>
            </section>

            <!-- ============================================================
                 PASSO 5 DE 5 — TUDO PRONTO (PROTOCOLO + CONTRATO + OS + REGRA DE AGENDAMENTO)
                 ============================================================ -->
            <section v-else-if="currentStep === 5" class="step-section">
              <div class="step-intro step-intro--compact">
                <div class="icon-box icon-box--success">
                  <CheckCircle2 :size="24" :stroke-width="2" aria-hidden="true" />
                </div>
                <span class="eyebrow">INSTALAÇÃO SOLICITADA</span>
                <h2 id="assistant-dialog-title" class="step-title heading-editorial">
                  Tudo pronto! Fibra Toaí <strong>a caminho.</strong>
                </h2>
                <p class="step-subtitle">
                  Contrato gerado e Ordem de Serviço encaminhada para nossa equipe técnica local.
                </p>
              </div>

              <div class="protocol-highlight-card protocol-highlight-card--featured">
                <div>
                  <span class="protocol-highlight-card__label">Protocolo oficial do pedido</span>
                  <strong class="protocol-highlight-card__code">{{ protocol }}</strong>
                </div>
                <button
                  type="button"
                  class="btn btn--navy btn--sm"
                  @click="copyTextToClipboard(protocol, 'protocol')"
                >
                  <Check v-if="copiedProtocol" :size="15" :stroke-width="2.3" aria-hidden="true" />
                  <Copy v-else :size="15" :stroke-width="2" aria-hidden="true" />
                  <span>{{ copiedProtocol ? 'Protocolo copiado!' : 'Copiar protocolo' }}</span>
                </button>
              </div>

              <div class="done-details-grid">
                <div class="done-detail-item">
                  <span class="done-detail-item__label">Ordem de Serviço (OS)</span>
                  <strong>#{{ ixcState.serviceOrderId }} · Encaminhada à operação</strong>
                </div>
                <div class="done-detail-item">
                  <span class="done-detail-item__label">Contrato vinculado</span>
                  <strong>#{{ ixcState.contractId }} ({{ activePlan?.name }})</strong>
                </div>
                <div class="done-detail-item">
                  <span class="done-detail-item__label">Endereço confirmado</span>
                  <strong>{{ fullAddressSummary }}</strong>
                </div>
                <div class="done-detail-item">
                  <span class="done-detail-item__label">Condição financeira</span>
                  <strong>
                    <template v-if="ixcState.advanceLinkedToInvoice">
                      {{ advanceTargetLabel }} quitada ·
                    </template>
                    <template v-else>
                      1ª fatura após instalação ·
                    </template>
                    {{
                      ixcState.recurrenceStatus === 'authorized'
                        ? 'Cobrança automática ativa'
                        : ixcState.fallbackBillingMethod
                    }}
                  </strong>
                </div>
              </div>

              <!-- REGRA ESTRITA DO FLUXOGRAMA: Exibir data e período APENAS se agendados -->
              <div class="schedule-box">
                <template v-if="ixcState.scheduleConfirmed">
                  <div class="schedule-box__confirmed">
                    <div class="schedule-box__confirmed-info">
                      <Calendar :size="18" :stroke-width="2" aria-hidden="true" />
                      <div>
                        <span class="schedule-box__kicker">AGENDAMENTO CONFIRMADO</span>
                        <strong>{{ ixcState.scheduledDate }} · {{ ixcState.scheduledPeriod }}</strong>
                      </div>
                    </div>
                    <button
                      type="button"
                      class="text-link text-link--xs"
                      @click="
                        clearInstallationSchedule();
                        handleOpenSchedulePicker()
                      "
                    >
                      Alterar turno
                    </button>
                  </div>
                </template>

                <template v-else>
                  <div class="schedule-box__unscheduled">
                    <p>
                      Nossa equipe confirmará a data e o período de instalação diretamente com você pelo WhatsApp informado ({{ customer.phone }}).
                    </p>
                    <button
                      v-if="!showSchedulePicker"
                      type="button"
                      class="text-link"
                      @click="handleOpenSchedulePicker"
                    >
                      Deseja escolher data e turno agora? Selecionar horário
                    </button>
                  </div>

                  <div v-if="showSchedulePicker" class="schedule-picker">
                    <span class="schedule-picker__label">Escolha a data e o período disponível:</span>
                    <div class="schedule-picker__chips">
                      <button
                        v-for="slot in availableScheduleSlots"
                        :key="slot.id"
                        type="button"
                        class="slot-chip"
                        :class="{ 'is-selected': selectedSlotDate === slot.display }"
                        @click="selectedSlotDate = slot.display"
                      >
                        {{ slot.display }}
                      </button>
                    </div>

                    <div class="schedule-picker__chips">
                      <button
                        type="button"
                        class="slot-chip"
                        :class="{ 'is-selected': selectedSlotPeriod === 'Manhã (08h às 12h)' }"
                        @click="selectedSlotPeriod = 'Manhã (08h às 12h)'"
                      >
                        Manhã (08h às 12h)
                      </button>
                      <button
                        type="button"
                        class="slot-chip"
                        :class="{ 'is-selected': selectedSlotPeriod === 'Tarde (13h às 18h)' }"
                        @click="selectedSlotPeriod = 'Tarde (13h às 18h)'"
                      >
                        Tarde (13h às 18h)
                      </button>
                    </div>

                    <div class="schedule-picker__actions">
                      <button
                        type="button"
                        class="btn btn--ghost btn--sm"
                        @click="showSchedulePicker = false"
                      >
                        Confirmar depois no WhatsApp
                      </button>
                      <button
                        type="button"
                        class="btn btn--navy btn--sm"
                        @click="handleConfirmOptionalSchedule"
                      >
                        Confirmar agendamento
                      </button>
                    </div>
                  </div>
                </template>
              </div>

              <div class="inline-links-row">
                <button type="button" class="text-link text-link--xs" @click="handleStartFreshOrder">
                  Iniciar consulta para outro endereço
                </button>
              </div>
            </section>
          </div>

          <!-- ================================================================
               RODAPÉ DE AÇÃO FIXO (STICKY MOBILE / FIXO DESKTOP)
               ================================================================ -->
          <footer class="assistant-footer">
            <!-- Rodapé Modo Retomada -->
            <template v-if="resumePanelOpen">
              <button type="button" class="btn btn--ghost" @click="resumePanelOpen = false">
                <ArrowLeft :size="17" :stroke-width="2" aria-hidden="true" />
                <span>Voltar</span>
              </button>
              <button type="button" class="btn btn--cta" @click="resumeByProtocol()">
                <span>Restaurar pedido</span>
                <ArrowRight class="btn__arrow" :size="17" :stroke-width="2" aria-hidden="true" />
              </button>
            </template>

            <!-- Rodapé Passo 1 -->
            <template v-else-if="currentStep === 1">
              <template v-if="addressSubstate === 'form'">
                <button type="button" class="btn btn--ghost" @click="closeModal">
                  Cancelar
                </button>
                <button type="button" class="btn btn--cta" @click="confirmAddressStep">
                  <span>Confirmar endereço</span>
                  <ArrowRight class="btn__arrow" :size="17" :stroke-width="2" aria-hidden="true" />
                </button>
              </template>

              <template v-else-if="addressSubstate === 'inconclusive'">
                <button type="button" class="btn btn--outline" @click="returnToAddressForm('address')">
                  Revisar endereço
                </button>
                <button type="button" class="btn btn--cta" @click="submitTechnicalValidationRequest">
                  <span>Solicitar validação técnica</span>
                  <ArrowRight class="btn__arrow" :size="17" :stroke-width="2" aria-hidden="true" />
                </button>
              </template>

              <template v-else-if="addressSubstate === 'second-install'">
                <button type="button" class="btn btn--outline" @click="handleAdjustComplement">
                  Revisar complemento
                </button>
                <button type="button" class="btn btn--cta" @click="authorizeSecondInstallationAndProceed">
                  <span>Seguir com 2º ponto</span>
                  <ArrowRight class="btn__arrow" :size="17" :stroke-width="2" aria-hidden="true" />
                </button>
              </template>

              <template v-else-if="addressSubstate === 'no-coverage'">
                <button type="button" class="btn btn--ghost" @click="returnToAddressForm('address')">
                  <ArrowLeft :size="17" :stroke-width="2" aria-hidden="true" />
                  <span>Voltar ao CEP</span>
                </button>
                <button type="button" class="btn btn--cta" @click="submitNeutralNetworkLead">
                  <span>Receber retorno com protocolo</span>
                  <ArrowRight class="btn__arrow" :size="17" :stroke-width="2" aria-hidden="true" />
                </button>
              </template>

              <template v-else-if="addressSubstate === 'tech-validation-sent' || addressSubstate === 'neutral-sent'">
                <button type="button" class="btn btn--outline" @click="closeModal">
                  Voltar ao site
                </button>
                <a
                  class="btn btn--cta"
                  :href="
                    buildProtocolWhatsAppHref(
                      addressSubstate === 'neutral-sent' ? 'neutral' : 'tech-validation'
                    )
                  "
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle :size="18" :stroke-width="2" aria-hidden="true" />
                  <span>Acompanhar pelo WhatsApp</span>
                </a>
              </template>
            </template>

            <!-- Rodapé Passo 2 -->
            <template v-else-if="currentStep === 2">
              <button type="button" class="btn btn--ghost" @click="goBack">
                <ArrowLeft :size="17" :stroke-width="2" aria-hidden="true" />
                <span>Voltar</span>
              </button>
              <button type="button" class="btn btn--cta" @click="confirmPlanStep">
                <span>Continuar com {{ activePlan?.speedNumber }} {{ activePlan?.speedUnit }}</span>
                <ArrowRight class="btn__arrow" :size="17" :stroke-width="2" aria-hidden="true" />
              </button>
            </template>

            <!-- Rodapé Passo 3 -->
            <template v-else-if="currentStep === 3">
              <button type="button" class="btn btn--ghost" :disabled="stepProcessing" @click="goBack">
                <ArrowLeft :size="17" :stroke-width="2" aria-hidden="true" />
                <span>Voltar</span>
              </button>
              <a
                v-if="customerSubstate === 'credit-pending'"
                class="btn btn--cta"
                :href="buildProtocolWhatsAppHref('timeout')"
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle :size="18" :stroke-width="2" aria-hidden="true" />
                <span>Concluir pelo WhatsApp</span>
              </a>
              <button
                v-else
                type="button"
                class="btn btn--cta"
                :disabled="stepProcessing"
                @click="confirmCustomerStep"
              >
                <span>{{ stepProcessing ? 'Validando...' : 'Continuar para pagamento' }}</span>
                <ArrowRight v-if="!stepProcessing" class="btn__arrow" :size="17" :stroke-width="2" aria-hidden="true" />
              </button>
            </template>

            <!-- Rodapé Passo 4 -->
            <template v-else-if="currentStep === 4">
              <template v-if="paymentSubstate === 'review'">
                <button type="button" class="btn btn--ghost" :disabled="stepProcessing" @click="goBack">
                  <ArrowLeft :size="17" :stroke-width="2" aria-hidden="true" />
                  <span>Voltar</span>
                </button>
                <button
                  type="button"
                  class="btn btn--cta"
                  :disabled="stepProcessing"
                  @click="confirmOfferAndProceed"
                >
                  <span>
                    {{
                      amountDueToday > 0
                        ? `Ir para pagamento (${amountDueTodayFormatted})`
                        : 'Confirmar assinatura'
                    }}
                  </span>
                  <ArrowRight class="btn__arrow" :size="17" :stroke-width="2" aria-hidden="true" />
                </button>
              </template>

              <template v-else-if="paymentSubstate === 'checkout'">
                <button
                  type="button"
                  class="btn btn--ghost"
                  :disabled="stepProcessing"
                  @click="returnToOfferReview"
                >
                  <ArrowLeft :size="17" :stroke-width="2" aria-hidden="true" />
                  <span>Revisar oferta</span>
                </button>
                <button
                  type="button"
                  class="btn btn--cta"
                  :disabled="stepProcessing"
                  @click="submitOnlinePayment"
                >
                  <span>
                    {{
                      stepProcessing
                        ? 'Processando...'
                        : ixcState.paymentMethod === 'pix'
                          ? 'Já paguei · Confirmar Pix'
                          : `Pagar ${amountDueTodayFormatted}`
                    }}
                  </span>
                  <ArrowRight v-if="!stepProcessing" class="btn__arrow" :size="17" :stroke-width="2" aria-hidden="true" />
                </button>
              </template>

              <template v-else-if="paymentSubstate === 'timeout'">
                <button type="button" class="btn btn--outline" @click="restartPaymentWindow()">
                  Tentar novamente
                </button>
                <a
                  class="btn btn--cta"
                  :href="buildProtocolWhatsAppHref('timeout')"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle :size="18" :stroke-width="2" aria-hidden="true" />
                  <span>Acompanhar pelo WhatsApp</span>
                </a>
              </template>
            </template>

            <!-- Rodapé Passo 5 -->
            <template v-else-if="currentStep === 5">
              <button type="button" class="btn btn--outline" @click="closeModal">
                Voltar ao site
              </button>
              <a
                class="btn btn--cta"
                :href="buildProtocolWhatsAppHref('final')"
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle :size="18" :stroke-width="2" aria-hidden="true" />
                <span>Acompanhar pelo WhatsApp</span>
              </a>
            </template>
          </footer>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
/* ==========================================================================
   MODAL CONTAINER & BACKDROP (DESKTOP SPLIT >= 860px | MOBILE SHEET < 860px)
   ========================================================================== */
.assistant-backdrop {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal-backdrop);
  background-color: var(--surface-overlay);
  backdrop-filter: blur(4px);
  display: grid;
  place-items: center;
  padding: clamp(12px, 2.5vh, 28px);
}

.assistant-dialog {
  width: min(100%, 1080px);
  height: min(92dvh, 740px);
  min-height: 560px;
  background-color: var(--surface-primary);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-modal);
  display: grid;
  grid-template-columns: 292px minmax(0, 1fr);
  overflow: hidden;
  animation: modalEnter var(--duration-normal) var(--ease-modal);
}

@keyframes modalEnter {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.99);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* ==========================================================================
   SIDEBAR ESQUERDA (--brand-navy-deep: #020F53)
   ========================================================================== */
.assistant-sidebar {
  position: relative;
  background-color: var(--brand-navy-deep);
  color: var(--text-inverse);
  padding: 28px 24px 24px;
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  overflow-y: auto;
  overflow-x: hidden;
}

.assistant-sidebar__brand {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.625rem;
}

.assistant-sidebar__lockup {
  display: inline-flex;
  align-items: center;
  gap: 0.625rem;
}

.assistant-sidebar__symbol {
  width: 30px;
  height: auto;
  flex-shrink: 0;
}

.assistant-sidebar__wordmark {
  width: 88px;
  height: auto;
}

.assistant-sidebar__arc {
  position: absolute;
  right: -20px;
  bottom: -14px;
  width: 164px;
  height: auto;
  opacity: 0.1;
  pointer-events: none;
}

.assistant-sidebar__tag {
  font-family: var(--font-body);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--brand-blue-soft);
}

.assistant-stepper {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.assistant-stepper__btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 0.75rem;
  border-radius: var(--radius-md);
  color: var(--text-inverse-subtle);
  font-size: var(--text-sm);
  font-weight: 500;
  text-align: left;
  transition:
    background-color var(--duration-fast) ease,
    color var(--duration-fast) ease;
}

.assistant-stepper__btn:disabled {
  cursor: default;
}

.assistant-stepper__item.is-clickable .assistant-stepper__btn {
  cursor: pointer;
}

.assistant-stepper__item.is-clickable .assistant-stepper__btn:hover {
  background-color: rgba(255, 255, 255, 0.06);
  color: var(--text-inverse);
}

.assistant-stepper__circle {
  width: 28px;
  height: 28px;
  border-radius: var(--radius-pill);
  border: 1.5px solid rgba(255, 255, 255, 0.22);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-display);
  font-size: var(--text-xs);
  font-weight: 700;
  flex-shrink: 0;
  transition:
    background-color var(--duration-fast) ease,
    border-color var(--duration-fast) ease,
    color var(--duration-fast) ease;
}

.assistant-stepper__item.is-active .assistant-stepper__btn {
  background-color: rgba(21, 132, 232, 0.16);
  border: 1px solid rgba(141, 201, 255, 0.22);
  color: var(--text-inverse);
  font-weight: 700;
}

.assistant-stepper__item.is-active .assistant-stepper__circle {
  background-color: var(--brand-blue);
  border-color: var(--brand-blue);
  color: var(--text-inverse);
}

.assistant-stepper__item.is-done .assistant-stepper__btn {
  color: var(--text-inverse-muted);
}

.assistant-stepper__item.is-done .assistant-stepper__circle {
  background-color: rgba(21, 132, 232, 0.22);
  border-color: var(--brand-blue-soft);
  color: var(--brand-blue-soft);
}

/* Bloco SEU RESUMO na base da Sidebar */
.assistant-summary {
  margin-top: auto;
  padding-top: var(--space-5);
  border-top: 1px solid var(--border-inverse);
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
}

.assistant-summary__heading {
  font-family: var(--font-display);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--text-inverse-subtle);
}

.assistant-summary__row {
  display: flex;
  align-items: flex-start;
  gap: 0.625rem;
}

.assistant-summary__icon {
  color: var(--brand-blue-soft);
  margin-top: 2px;
  flex-shrink: 0;
}

.assistant-summary__meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.assistant-summary__caption {
  font-size: var(--text-xs);
  color: var(--text-inverse-subtle);
}

.assistant-summary__value {
  font-size: var(--text-sm);
  font-weight: 700;
  color: var(--text-inverse);
  line-height: 1.3;
  word-break: break-word;
}

.assistant-protocol-pill {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding: 0.625rem 0.75rem;
  border-radius: var(--radius-md);
  background-color: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.14);
}

.assistant-protocol-pill__info {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.assistant-protocol-pill__label {
  font-size: var(--text-xs);
  color: var(--text-inverse-subtle);
}

.assistant-protocol-pill__code {
  font-family: var(--font-display);
  font-size: var(--text-xs);
  font-weight: 800;
  color: var(--brand-blue-soft);
  letter-spacing: 0.02em;
}

.assistant-protocol-pill__copy {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.375rem 0.625rem;
  border-radius: var(--radius-sm);
  background-color: rgba(255, 255, 255, 0.12);
  color: var(--text-inverse);
  font-size: var(--text-xs);
  font-weight: 700;
  transition: background-color var(--duration-fast) ease;
}

.assistant-protocol-pill__copy:hover {
  background-color: rgba(255, 255, 255, 0.22);
}

.assistant-security-seal {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-size: var(--text-xs);
  color: var(--text-inverse-subtle);
}

/* ==========================================================================
   BARRA MOBILE COMPACTA (OCULTA NO DESKTOP)
   ========================================================================== */
.assistant-mobile-bar {
  display: none;
}

.mobile-inline-resume {
  display: none;
}

/* ==========================================================================
   PAINEL PRINCIPAL DIREITO (#FFFFFF)
   ========================================================================== */
.assistant-main {
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: 100%;
  background-color: var(--surface-primary);
}

.assistant-header {
  flex-shrink: 0;
}

.assistant-header__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: 18px 36px 14px;
}

.assistant-header__meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.assistant-header__step {
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--text-muted);
}

.assistant-header__name {
  font-family: var(--font-display);
  font-size: var(--text-sm);
  font-weight: 800;
  color: var(--brand-navy);
}

.assistant-header__right {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.assistant-resume-trigger {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.4375rem 0.75rem;
  border-radius: var(--radius-pill);
  background-color: var(--surface-secondary);
  color: var(--brand-navy);
  font-size: var(--text-xs);
  font-weight: 700;
  transition: background-color var(--duration-fast) ease;
}

.assistant-resume-trigger:hover {
  background-color: var(--surface-tint);
  color: var(--brand-blue);
}

.assistant-close-btn {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--border-subtle);
  background-color: var(--surface-primary);
  color: var(--text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition:
    background-color var(--duration-fast) ease,
    color var(--duration-fast) ease;
}

.assistant-close-btn:hover {
  background-color: var(--surface-secondary);
  color: var(--text-primary);
}

.assistant-progress {
  width: 100%;
  height: 3px;
  background-color: var(--border-subtle);
  overflow: hidden;
}

.assistant-progress__fill {
  height: 100%;
  background: linear-gradient(90deg, var(--brand-navy) 0%, var(--brand-blue) 100%);
  transition: width var(--duration-normal) var(--ease-out);
}

/* Corpo Rolável */
.assistant-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 28px 36px;
}

.assistant-banner-compact {
  margin-bottom: var(--space-4);
  padding: 0.75rem 1rem;
}

.step-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.step-intro {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
}

.step-intro--compact {
  gap: 0.375rem;
}

.step-intro__top-row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.25rem;
}

.step-title {
  font-size: clamp(1.45rem, 2.3vw, 1.85rem);
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.02em;
  color: var(--brand-navy);
}

.step-title.heading-editorial {
  font-weight: 400;
}

.step-title.heading-editorial strong {
  font-weight: 700;
}

.step-subtitle {
  font-size: var(--text-sm);
  line-height: 1.5;
  color: var(--text-secondary);
  max-width: 54ch;
}

/* ==========================================================================
   GRIDS DE FORMULÁRIO E CONTROLES INTERNOS
   ========================================================================== */
.form-stack {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.form-row {
  display: grid;
  gap: var(--space-4);
}

.form-row--cep {
  grid-template-columns: 168px minmax(0, 1fr);
}

.form-row--num {
  grid-template-columns: 148px minmax(0, 1fr);
}

.form-row--locality {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 82px;
}

.form-row--two {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.field-input--uf {
  text-transform: uppercase;
  text-align: center;
}

.input-with-spinner {
  position: relative;
  display: flex;
  align-items: center;
}

.input-with-spinner .spin-icon {
  position: absolute;
  right: 12px;
  color: var(--brand-blue);
}

.spin-icon {
  animation: spinAnim 0.9s linear infinite;
}

@keyframes spinAnim {
  to {
    transform: rotate(360deg);
  }
}

.address-options {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding-top: 0.25rem;
}

.check-row {
  display: inline-flex;
  align-items: flex-start;
  gap: 0.625rem;
  font-size: var(--text-sm);
  color: var(--text-secondary);
  cursor: pointer;
  user-select: none;
}

.check-row input[type='checkbox'] {
  width: 18px;
  height: 18px;
  margin-top: 2px;
  accent-color: var(--brand-blue);
  flex-shrink: 0;
  cursor: pointer;
}

.check-row--strong {
  font-weight: 600;
  color: var(--text-primary);
}

.inline-links-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
}

.text-link {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  color: var(--brand-blue);
  font-size: var(--text-sm);
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 3px;
  text-align: left;
}

.text-link:hover {
  color: var(--brand-navy);
}

.text-link--xs {
  font-size: var(--text-xs);
}

/* Boxes de apoio tonais v2 (sem bordas cinzas) */
.summary-box {
  padding: 0.9375rem 1.125rem;
  border-radius: var(--radius-md);
  background-color: var(--surface-secondary);
  border: 0;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.summary-box__label {
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--text-muted);
}

.summary-box__value {
  font-size: var(--text-sm);
  color: var(--text-primary);
}

.protocol-highlight-card {
  padding: 1.125rem 1.375rem;
  border-radius: 22px;
  background-color: var(--surface-tint);
  border: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.protocol-highlight-card--featured {
  background-color: var(--surface-secondary);
}

.protocol-highlight-card__label {
  display: block;
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--text-secondary);
}

.protocol-highlight-card__code {
  display: block;
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: 800;
  color: var(--brand-navy);
  letter-spacing: -0.01em;
}

.protocol-highlight-card__sub {
  display: block;
  margin-top: 2px;
  font-size: var(--text-xs);
  color: var(--text-muted);
}

/* Pedidos Salvos na Retomada */
.saved-protocols {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  padding-top: var(--space-2);
}

.saved-protocols__title {
  font-size: var(--text-xs);
  font-weight: 700;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.saved-protocols__list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.saved-protocol-card {
  width: 100%;
  padding: 0.9375rem 1.125rem;
  border-radius: var(--radius-md);
  border: 1.5px solid transparent;
  background-color: var(--surface-secondary);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  text-align: left;
  transition:
    border-color var(--duration-fast) ease,
    background-color var(--duration-fast) ease,
    transform var(--duration-fast) ease;
}

.saved-protocol-card:hover {
  border-color: var(--brand-blue);
  background-color: var(--surface-tint);
  transform: translateY(-1px);
}

.saved-protocol-card__main {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.saved-protocol-card__main strong {
  font-family: var(--font-display);
  font-size: var(--text-sm);
  color: var(--brand-navy);
}

.saved-protocol-card__main span {
  font-size: var(--text-xs);
  color: var(--text-secondary);
}

/* ==========================================================================
   PASSO 2 — CARDS SELECIONÁVEIS DE PLANOS
   ========================================================================== */
.coverage-confirmed-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.625rem;
  margin-bottom: 0.25rem;
}

.coverage-confirmed-bar__addr {
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--text-secondary);
}

.plan-picker {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.plan-option {
  width: 100%;
  padding: 1.125rem 1.375rem;
  border-radius: 22px;
  border: 2px solid transparent;
  background-color: var(--surface-secondary);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  text-align: left;
  transition:
    border-color var(--duration-fast) ease,
    background-color var(--duration-fast) ease,
    transform var(--duration-fast) ease,
    box-shadow var(--duration-fast) ease;
}

.plan-option:hover {
  background-color: var(--surface-tint);
  transform: translateY(-1px);
}

.plan-option.is-selected {
  border: 2px solid var(--brand-blue);
  background-color: var(--surface-tint);
  box-shadow: var(--shadow-xs);
}

.plan-option__left {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.plan-option__badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.plan-option__tier {
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--text-muted);
}

.plan-option__specs {
  font-size: var(--text-xs);
  color: var(--text-secondary);
}

.plan-option__right {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-shrink: 0;
}

.plan-option__radio {
  width: 26px;
  height: 26px;
  border-radius: var(--radius-pill);
  border: 2px solid var(--border-strong);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-inverse);
}

.plan-option.is-selected .plan-option__radio {
  background-color: var(--brand-blue);
  border-color: var(--brand-blue);
}

.b2b-callout {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border-radius: var(--radius-md);
  background-color: var(--surface-secondary);
  font-size: var(--text-xs);
  color: var(--text-secondary);
}

.processing-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.75rem 1rem;
  border-radius: var(--radius-md);
  background-color: var(--surface-tint);
  color: var(--brand-navy);
  font-size: var(--text-sm);
  font-weight: 600;
}

/* ==========================================================================
   PASSO 4 — REVISÃO DA OFERTA, ANTECIPAÇÃO, ACEITE & CHECKOUT 05:00
   ========================================================================== */
.offer-review-card {
  padding: 1.125rem 1.375rem;
  border-radius: 22px;
  background-color: var(--surface-secondary);
  border: 0;
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
}

.offer-review-card__row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--hairline);
}

.offer-review-card__label {
  display: block;
  font-size: var(--text-xs);
  color: var(--text-muted);
  margin-bottom: 2px;
}

.offer-review-card__val {
  font-size: var(--text-sm);
  color: var(--text-primary);
}

.offer-review-card__metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-3);
  align-items: center;
}

.offer-review-card__today {
  font-family: var(--font-display);
  font-size: var(--text-lg);
  font-weight: 800;
  color: var(--brand-navy);
}

.choice-block {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
}

.choice-block__title {
  font-size: var(--text-sm);
  font-weight: 700;
  color: var(--text-primary);
}

.choice-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.choice-card {
  padding: 1rem 1.125rem;
  border-radius: 20px;
  border: 2px solid transparent;
  background-color: var(--surface-secondary);
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  text-align: left;
  transition:
    border-color var(--duration-fast) ease,
    background-color var(--duration-fast) ease;
}

.choice-card:hover {
  background-color: var(--surface-tint);
}

.choice-card.is-selected {
  border-color: var(--brand-blue);
  background-color: var(--surface-tint);
}

.choice-card__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
}

.choice-card__top strong {
  font-size: var(--text-sm);
  color: var(--brand-navy);
  line-height: 1.3;
}

.choice-card p {
  font-size: var(--text-xs);
  color: var(--text-secondary);
  line-height: 1.4;
}

.recurrence-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.625rem;
}

.recurrence-pill {
  flex: 1 1 220px;
  min-height: 46px;
  padding: 0.5rem 1rem;
  border-radius: var(--radius-pill);
  border: 1.5px solid transparent;
  background-color: var(--surface-secondary);
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: var(--text-xs);
  font-weight: 700;
  color: var(--text-secondary);
  text-align: left;
  transition:
    border-color var(--duration-fast) ease,
    background-color var(--duration-fast) ease,
    color var(--duration-fast) ease;
}

.recurrence-pill:hover {
  background-color: var(--surface-tint);
}

.recurrence-pill.is-selected {
  border-color: var(--brand-blue);
  background-color: var(--surface-tint);
  color: var(--brand-navy);
}

.acceptance-box {
  padding: 1rem 1.125rem;
  border-radius: 20px;
  border: 1.5px solid transparent;
  background-color: var(--surface-secondary);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.acceptance-box.has-error {
  border-color: var(--status-error);
  background-color: var(--status-error-bg);
}

.acceptance-box__links {
  padding-left: 1.75rem;
}

.contract-terms-drawer {
  margin-left: 1.75rem;
  padding: 0.75rem;
  border-radius: var(--radius-sm);
  background-color: var(--surface-primary);
  border: 1px solid var(--border-subtle);
}

.contract-terms-drawer p {
  font-size: var(--text-xs);
  line-height: 1.5;
}

/* Checkout Online */
.checkout-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
}

.countdown-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.45rem 0.85rem;
  border-radius: var(--radius-pill);
  background-color: var(--surface-tint);
  border: 1px solid var(--status-info-border);
  color: var(--brand-navy);
  font-size: var(--text-xs);
  font-variant-numeric: tabular-nums;
}

.payment-tabs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.5rem;
}

.payment-tab {
  min-height: 46px;
  padding: 0.5rem 0.875rem;
  border-radius: var(--radius-pill);
  border: 1.5px solid transparent;
  background-color: var(--surface-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  font-size: var(--text-xs);
  font-weight: 700;
  color: var(--text-secondary);
  transition:
    border-color var(--duration-fast) ease,
    background-color var(--duration-fast) ease,
    color var(--duration-fast) ease;
}

.payment-tab:hover {
  background-color: var(--surface-tint);
}

.payment-tab.is-active {
  border-color: var(--brand-blue);
  background-color: var(--surface-tint);
  color: var(--brand-navy);
}

.pix-box {
  padding: 1.125rem 1.375rem;
  border-radius: 22px;
  border: 0;
  background-color: var(--surface-secondary);
  display: grid;
  grid-template-columns: 124px minmax(0, 1fr);
  gap: var(--space-4);
  align-items: center;
}

.pix-box__qr {
  width: 124px;
  height: 124px;
  padding: 4px;
  border-radius: var(--radius-md);
  background-color: var(--surface-primary);
  border: 1px solid var(--border-subtle);
  display: grid;
  place-items: center;
}

.pix-box__content {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 0;
}

.pix-box__title {
  font-size: var(--text-sm);
  font-weight: 700;
  color: var(--brand-navy);
}

.pix-box__hint {
  font-size: var(--text-xs);
  color: var(--text-secondary);
}

.pix-copy-row {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.pix-copy-row__input {
  font-size: var(--text-base);
  color: var(--text-muted);
  background-color: var(--surface-primary);
  text-overflow: ellipsis;
}

/* ==========================================================================
   PASSO 5 — RESUMO OPERACIONAL & AGENDAMENTO OPCIONAL ESTRITO
   ========================================================================== */
.done-details-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.done-detail-item {
  padding: 0.9375rem 1.125rem;
  border-radius: 18px;
  background-color: var(--surface-secondary);
  border: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.done-detail-item__label {
  font-size: var(--text-xs);
  color: var(--text-muted);
}

.done-detail-item strong {
  font-size: var(--text-sm);
  color: var(--text-primary);
}

.schedule-box {
  padding: 1.125rem 1.25rem;
  border-radius: 22px;
  border: 0;
  background-color: var(--surface-secondary);
}

.schedule-box__confirmed {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.schedule-box__confirmed-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: var(--status-success);
}

.schedule-box__kicker {
  display: block;
  font-size: var(--text-xs);
  font-weight: 800;
  letter-spacing: 0.05em;
}

.schedule-box__confirmed-info strong {
  font-size: var(--text-sm);
  color: var(--text-primary);
}

.schedule-box__unscheduled {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
}

.schedule-box__unscheduled p {
  font-size: var(--text-sm);
  color: var(--text-primary);
}

.schedule-picker {
  margin-top: 0.875rem;
  padding-top: 0.875rem;
  border-top: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
}

.schedule-picker__label {
  font-size: var(--text-xs);
  font-weight: 700;
  color: var(--text-secondary);
}

.schedule-picker__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.slot-chip {
  min-height: 38px;
  padding: 0.375rem 0.875rem;
  border-radius: var(--radius-pill);
  border: 1.5px solid var(--border-strong);
  background-color: var(--surface-primary);
  font-size: var(--text-xs);
  font-weight: 700;
  color: var(--text-secondary);
}

.slot-chip.is-selected {
  border-color: var(--brand-blue);
  background-color: var(--brand-blue);
  color: var(--text-inverse);
}

.schedule-picker__actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  padding-top: 0.25rem;
}

/* ==========================================================================
   RODAPÉ DE AÇÃO DO MODAL
   ========================================================================== */
.assistant-footer {
  flex-shrink: 0;
  padding: 16px 36px;
  border-top: 1px solid var(--border-subtle);
  background-color: var(--surface-primary);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

/* ==========================================================================
   RESPONSIVIDADE MOBILE-FIRST (< 860px — OTIMIZADO PARA 390x844)
   ========================================================================== */
@media (max-width: 859px) {
  .assistant-backdrop {
    padding: 0;
    align-items: stretch;
  }

  .assistant-dialog {
    width: 100%;
    height: 100dvh;
    max-height: 100dvh;
    min-height: 100dvh;
    border-radius: 0;
    grid-template-columns: 1fr;
    display: flex;
    flex-direction: column;
  }

  .assistant-sidebar,
  .assistant-header {
    display: none;
  }

  .assistant-mobile-bar {
    display: block;
    flex-shrink: 0;
    background-color: var(--brand-navy-deep);
    color: var(--text-inverse);
  }

  .assistant-mobile-bar__top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 10px 14px;
  }

  .assistant-mobile-bar__step {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .assistant-mobile-bar__kicker {
    font-size: var(--text-xs);
    color: var(--brand-blue-soft);
    font-weight: 700;
  }

  .assistant-mobile-bar__title {
    font-family: var(--font-display);
    font-size: var(--text-sm);
    font-weight: 800;
    color: var(--text-inverse);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .assistant-mobile-bar__actions {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    flex-shrink: 0;
  }

  .assistant-mobile-pill {
    min-height: 36px;
    padding: 0.35rem 0.65rem;
    border-radius: var(--radius-pill);
    background-color: rgba(255, 255, 255, 0.12);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: var(--text-inverse);
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    font-size: var(--text-xs);
    font-weight: 700;
  }

  .assistant-mobile-close {
    width: 38px;
    height: 38px;
    border-radius: var(--radius-pill);
    background-color: rgba(255, 255, 255, 0.08);
    color: var(--text-inverse);
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .assistant-progress--mobile {
    background-color: rgba(255, 255, 255, 0.16);
  }

  .assistant-progress--mobile .assistant-progress__fill {
    background: var(--brand-blue);
  }

  .assistant-mobile-drawer {
    padding: 12px 14px 14px;
    border-top: 1px solid var(--border-inverse);
    background-color: rgba(2, 15, 83, 0.98);
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .assistant-mobile-drawer__grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.5rem;
    font-size: var(--text-xs);
  }

  .assistant-mobile-drawer__label {
    display: block;
    font-size: var(--text-xs);
    color: var(--text-inverse-subtle);
  }

  .assistant-mobile-drawer__proto {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.5rem 0.75rem;
    border-radius: var(--radius-md);
    background-color: rgba(255, 255, 255, 0.08);
    font-size: var(--text-xs);
  }

  .assistant-mobile-drawer__footer {
    display: flex;
    justify-content: flex-start;
  }

  .assistant-mobile-drawer__resume {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    color: var(--brand-blue-soft);
    font-size: var(--text-xs);
    font-weight: 700;
    text-decoration: underline;
  }

  .mobile-inline-resume {
    display: inline-flex;
    color: var(--brand-blue);
    font-size: var(--text-xs);
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  .assistant-main {
    flex: 1;
    min-height: 0;
  }

  .assistant-body {
    padding: 18px 16px 24px;
    -webkit-overflow-scrolling: touch;
  }

  .form-row--cep,
  .form-row--num,
  .form-row--two,
  .choice-grid,
  .done-details-grid {
    grid-template-columns: 1fr;
    gap: 0.875rem;
  }

  .form-row--locality {
    grid-template-columns: minmax(0, 1fr) 74px;
  }

  .form-row--locality .field-group:first-child {
    grid-column: 1 / -1;
  }

  .plan-option {
    flex-direction: column;
    align-items: stretch;
    padding: 0.9375rem 1rem;
    gap: 0.75rem;
  }

  .plan-option__right {
    justify-content: space-between;
    padding-top: 0.625rem;
    border-top: 1px solid rgba(15, 23, 42, 0.08);
  }

  .offer-review-card__metrics {
    grid-template-columns: 1fr 1fr;
  }

  .offer-review-card__metrics > div:last-child {
    grid-column: 1 / -1;
    padding-top: 0.5rem;
    border-top: 1px dashed var(--border-subtle);
  }

  .payment-tabs {
    grid-template-columns: 1fr;
  }

  .pix-box {
    grid-template-columns: 1fr;
    justify-items: center;
    text-align: center;
  }

  .pix-copy-row {
    flex-direction: column;
    width: 100%;
  }

  .pix-copy-row .btn {
    width: 100%;
  }

  .assistant-footer {
    position: sticky;
    bottom: 0;
    padding: 12px 16px calc(12px + env(safe-area-inset-bottom, 0px));
    box-shadow: 0 -6px 20px rgba(2, 15, 83, 0.08);
  }

  .assistant-footer .btn--cta {
    flex: 1;
    padding-inline: 1rem;
    font-size: var(--text-sm);
  }
}
</style>
