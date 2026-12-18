<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  MapPin,
  MessageCircle,
} from 'lucide-vue-next'

import WizardRoadHeader from './WizardRoadHeader.vue'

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

/* Refs de foco, transição horizontal sincronizada e estados progressivos */
const cepInputRef = ref(null)
const streetInputRef = ref(null)
const numberInputRef = ref(null)
const complementInputRef = ref(null)
const resumeInputRef = ref(null)
const bodyScrollRef = ref(null)

const manualAddressEdit = ref(false)
const cepStepConfirmed = ref(false)
const cepAdvanceLoading = ref(false)
const pendingFocusTarget = ref('')
let activeCepLookupPromise = null
const stepTransitionName = ref('step-slide-forward')

const copiedProtocol = ref(false)
const copiedPix = ref(false)

const selectedSlotDate = ref('')
const selectedSlotPeriod = ref('Manhã (08h às 12h)')
const showSchedulePicker = ref(false)

const stepsList = computed(
  () => props.workflowConfig?.steps || ADHESION_WORKFLOW_CONFIG.steps
)

const hasResolvedAddress = computed(() =>
  Boolean(String(address.street || '').trim())
)

const isCepEntryStage = computed(
  () =>
    currentStep.value === 1 &&
    addressSubstate.value === 'form' &&
    !cepStepConfirmed.value &&
    !manualAddressEdit.value
)

const step1SectionKey = computed(() => {
  if (addressSubstate.value !== 'form') {
    return `step-1-${addressSubstate.value}`
  }
  return isCepEntryStage.value ? 'step-1-cep' : 'step-1-details'
})

const wizardStageProgress = computed(() => {
  const step = Number(currentStep.value) || 1
  if (step === 1) {
    if (addressSubstate.value === 'tech-validation-sent' || addressSubstate.value === 'neutral-sent') {
      return 0.21
    }
    if (addressSubstate.value === 'inconclusive' || addressSubstate.value === 'second-install') {
      return 0.18
    }
    if (addressSubstate.value === 'no-coverage') {
      return cepStepConfirmed.value ? 0.18 : 0.125
    }
    if (cepStepConfirmed.value || manualAddressEdit.value) {
      return 0.125
    }
    return 0
  }
  if (step === 2) return 0.25
  if (step === 3) {
    return customerSubstate.value === 'credit-pending' ? 0.6 : 0.5
  }
  if (step === 4) {
    if (paymentSubstate.value === 'checkout' || paymentSubstate.value === 'timeout') {
      return 0.875
    }
    return 0.75
  }
  return 1
})

const resolvedLocalityLine = computed(() => {
  const parts = []
  if (address.neighborhood) parts.push(address.neighborhood)
  if (address.city) {
    parts.push(address.uf ? `${address.city}/${address.uf}` : address.city)
  }
  if (address.cep) parts.push(`CEP ${address.cep}`)
  return parts.join(' · ')
})

/* Grade determinística 13x13 para renderização vetorial limpa do QR Code Pix */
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

/* Direção horizontal sincronizada com o avanço ou retorno do carro */
watch(
  wizardStageProgress,
  (next, prev) => {
    if (typeof prev === 'number' && Math.abs(next - prev) > 0.001) {
      stepTransitionName.value =
        next > prev ? 'step-slide-forward' : 'step-slide-backward'
    }
  },
  { flush: 'sync' }
)

watch(
  resumePanelOpen,
  (isOpen, wasOpen) => {
    if (isOpen !== wasOpen) {
      stepTransitionName.value = isOpen
        ? 'step-slide-forward'
        : 'step-slide-backward'
    }
  },
  { flush: 'sync' }
)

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
    if (
      newId &&
      String(newId) !== String(internalPlanId.value) &&
      currentStep.value < 5
    ) {
      selectPlan(newId)
    }
  }
)

watch(
  () => props.prefilledCep,
  async (newCep) => {
    const formatted = formatCep(newCep || '')
    if (
      props.open &&
      formatted &&
      formatted !== address.cep &&
      currentStep.value === 1
    ) {
      const result = await lookupCep(formatted)
      if (result.found) {
        manualAddressEdit.value = false
        cepStepConfirmed.value = true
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
      manualAddressEdit.value = false
      const focusPlan = await initializeSession({
        planId: props.selectedPlanId,
        cep: props.prefilledCep,
        resumeMode: props.initialResumeMode,
      })

      cepStepConfirmed.value = Boolean(
        (hasResolvedAddress.value &&
          (String(address.number || '').trim() || highestConfirmedStep.value >= 2)) ||
          addressSubstate.value !== 'form'
      )

      await nextTick()
      if (props.initialResumeMode) {
        resumeInputRef.value?.focus()
      } else if (currentStep.value === 1 && addressSubstate.value === 'form') {
        if (isCepEntryStage.value) {
          cepInputRef.value?.focus()
        } else if (focusPlan.shouldFocusNumber) {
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
    cepStepConfirmed,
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

/* Handlers de interação */
function closeModal() {
  stopPaymentCountdown()
  emit('update:open', false)
  emit('close')
}

function handleSelectStep(stepNumber) {
  resumePanelOpen.value = false
  goToStep(stepNumber)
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
    // Continua silenciosamente se o navegador bloquear área de transferência
  }
}

function handleStepAfterEnter() {
  const target = pendingFocusTarget.value
  pendingFocusTarget.value = ''
  if (target === 'cep') {
    cepInputRef.value?.focus()
  } else if (target === 'number') {
    numberInputRef.value?.focus()
  } else if (target === 'street') {
    streetInputRef.value?.focus()
  } else if (target === 'complement') {
    complementInputRef.value?.focus()
  }
}

async function enableManualAddressEdit(focusTarget = 'street') {
  const wasCepStage = isCepEntryStage.value
  cepStepConfirmed.value = true
  manualAddressEdit.value = true
  if (wasCepStage) {
    pendingFocusTarget.value = focusTarget
    return
  }
  await nextTick()
  if (focusTarget === 'cep') {
    cepInputRef.value?.focus()
  } else {
    streetInputRef.value?.focus()
  }
}

async function handleCepInput(event) {
  const formatted = formatCep(event.target.value)
  address.cep = formatted
  emit('update:prefilledCep', formatted)

  const digits = onlyDigits(formatted)
  if (digits.length < 8) {
    fieldErrors.cep = ''
    cepLookupHint.value = ''
    if (isCepEntryStage.value) {
      address.street = ''
      address.neighborhood = ''
      address.city = ''
      address.uf = 'ES'
    }
    return
  }

  if (isCepEntryStage.value) {
    if (digits !== '00000000') {
      const p = lookupCep(formatted)
      activeCepLookupPromise = p
      await p
      if (activeCepLookupPromise === p) {
        activeCepLookupPromise = null
      }
    }
    return
  }

  const result = await lookupCep(formatted)
  if (result.found) {
    manualAddressEdit.value = false
    cepStepConfirmed.value = true
    await nextTick()
    if (!address.isWithoutNumber) {
      numberInputRef.value?.focus()
    }
  } else if (!result.noCoverage) {
    manualAddressEdit.value = true
    await nextTick()
    streetInputRef.value?.focus()
  }
}

async function handleAdvanceFromCep() {
  if (cepAdvanceLoading.value) return
  const cepDigits = onlyDigits(address.cep)
  if (cepDigits.length !== 8) {
    fieldErrors.cep = 'Digite um CEP válido com 8 números.'
    cepInputRef.value?.focus()
    return
  }

  fieldErrors.cep = ''
  if (cepDigits === '00000000') {
    openSpecialAvailabilityFlow()
    return
  }

  if (!hasResolvedAddress.value) {
    cepAdvanceLoading.value = true
    try {
      const pending = activeCepLookupPromise || lookupCep(address.cep)
      await pending
    } finally {
      cepAdvanceLoading.value = false
      activeCepLookupPromise = null
    }
  }

  if (addressSubstate.value !== 'form') {
    return
  }

  if (hasResolvedAddress.value) {
    manualAddressEdit.value = false
    cepStepConfirmed.value = true
    pendingFocusTarget.value = address.isWithoutNumber ? '' : 'number'
  } else {
    manualAddressEdit.value = true
    cepStepConfirmed.value = true
    pendingFocusTarget.value = 'street'
  }
}

function handleBackToCepStage() {
  returnToAddressForm('address')
  manualAddressEdit.value = false
  cepStepConfirmed.value = false
  pendingFocusTarget.value = 'cep'
}

function handleConfirmAddress() {
  const cepDigits = onlyDigits(address.cep)

  // Se o cliente ainda está na tela inicial apenas com CEP incompleto, foca o CEP
  if (!manualAddressEdit.value && !hasResolvedAddress.value && cepDigits.length < 8) {
    confirmAddressStep()
    cepInputRef.value?.focus()
    return
  }

  // Se clicou em "Não sei meu CEP" e preencheu rua e cidade manualmente sem CEP postal
  if (
    manualAddressEdit.value &&
    cepDigits.length === 0 &&
    String(address.street || '').trim().length >= 3 &&
    String(address.city || '').trim().length >= 2
  ) {
    const composedParts = [String(address.street).trim()]
    if (address.number) composedParts.push(String(address.number).trim())
    if (address.neighborhood) composedParts.push(String(address.neighborhood).trim())
    composedParts.push(
      address.uf ? `${String(address.city).trim()}/${address.uf}` : String(address.city).trim()
    )
    address.street = composedParts.join(', ')
    openSpecialAvailabilityFlow()
    return
  }

  const res = confirmAddressStep()
  if (
    res?.status === 'validation-error' &&
    (fieldErrors.street || fieldErrors.city)
  ) {
    manualAddressEdit.value = true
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

function handleSecondPointAction() {
  const hasNumber = Boolean(String(address.number || '').trim())
  if (hasResolvedAddress.value && hasNumber && !address.isWithoutNumber) {
    address.hasExistingInstallationFlag = true
    handleConfirmAddress()
    return
  }
  address.hasExistingInstallationFlag = !address.hasExistingInstallationFlag
  if (address.hasExistingInstallationFlag && !address.isWithoutNumber) {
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
  if (resumePanelOpen.value) {
    nextTick(() => resumeInputRef.value?.focus())
  }
}

function handleSelectSavedProtocol(protoCode) {
  resumeProtocolInput.value = protoCode
  if (resumeByProtocol(protoCode)) {
    manualAddressEdit.value = false
    cepStepConfirmed.value = Boolean(
      hasResolvedAddress.value || currentStep.value >= 2 || addressSubstate.value !== 'form'
    )
  }
}

function handleResumeSubmit() {
  if (resumeByProtocol()) {
    manualAddressEdit.value = false
    cepStepConfirmed.value = Boolean(
      hasResolvedAddress.value || currentStep.value >= 2 || addressSubstate.value !== 'form'
    )
  }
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
  manualAddressEdit.value = false
  cepStepConfirmed.value = false
  cepAdvanceLoading.value = false
  showSchedulePicker.value = false
  nextTick(() => cepInputRef.value?.focus())
}

function stepSavedLabel(stepNum) {
  const found = stepsList.value.find((s) => s.number === Number(stepNum))
  return found ? found.label : 'Em andamento'
}

const SHORT_PLAN_BENEFITS = {
  '100': 'Redes sociais e streaming',
  '300': 'Home office e TV 4K',
  '600': 'Várias telas, jogos e 4K',
}

function planBenefitText(plan) {
  const key = String(plan?.id || '')
  return SHORT_PLAN_BENEFITS[key] || plan?.features?.[0]?.label || 'Wi-Fi e instalação grátis'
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
        <!-- Palco Horizontal 2.5D com Veículo Toaí Telecom + Linha do Tempo -->
        <WizardRoadHeader
          :current-step="currentStep"
          :highest-confirmed-step="highestConfirmedStep"
          :resume-panel-open="resumePanelOpen"
          :stage-progress="wizardStageProgress"
          @select-step="handleSelectStep"
          @close="closeModal"
        />

        <!-- Corpo Rolável com Transição Horizontal Sincronizada -->
        <div ref="bodyScrollRef" class="assistant-body">
          <div
            v-if="resumeSuccessMessage && !resumePanelOpen"
            class="status-banner status-banner--success assistant-banner-compact"
            role="status"
          >
            <CheckCircle2 :size="18" :stroke-width="2" aria-hidden="true" />
            <span>{{ resumeSuccessMessage }}</span>
          </div>

          <Transition :name="stepTransitionName" mode="out-in" @after-enter="handleStepAfterEnter">
            <!-- Modo Retomada de Pedido por Protocolo -->
            <section v-if="resumePanelOpen" key="resume" class="step-section">
              <div class="step-intro">
                <h2 id="assistant-dialog-title" class="step-title">
                  Retomar pedido
                </h2>
              </div>

              <form class="form-stack" @submit.prevent="handleResumeSubmit">
                <div class="field-group">
                  <label for="resume-protocol-input" class="field-label">Código do pedido</label>
                  <input
                    id="resume-protocol-input"
                    ref="resumeInputRef"
                    v-model="resumeProtocolInput"
                    type="text"
                    class="field-input tabular"
                    :class="{ 'field-input--error': resumeError }"
                    placeholder="Ex.: TOAI-2026-123456"
                    autocomplete="off"
                  />
                  <span v-if="resumeError" class="field-error">{{ resumeError }}</span>
                </div>

                <div v-if="savedOrdersList.length" class="saved-protocols">
                  <span class="saved-protocols__title">Pedidos salvos neste dispositivo</span>
                  <div class="hairline-list">
                    <button
                      v-for="item in savedOrdersList"
                      :key="item.protocol"
                      type="button"
                      class="hairline-row saved-protocol-row"
                      @click="handleSelectSavedProtocol(item.protocol)"
                    >
                      <div class="saved-protocol-row__main">
                        <strong class="tabular">{{ item.protocol }}</strong>
                        <span>
                          {{
                            item.address?.street
                              ? `${item.address.street}${item.address.number ? `, ${item.address.number}` : ''}`
                              : 'Consulta iniciada'
                          }}
                        </span>
                      </div>
                      <span class="saved-protocol-row__step">{{ stepSavedLabel(item.currentStep) }}</span>
                    </button>
                  </div>
                </div>
              </form>
            </section>

            <!-- Passo 1 de 5: Endereço com Revelação Progressiva -->
            <section v-else-if="currentStep === 1" :key="step1SectionKey" class="step-section">
              <template v-if="addressSubstate === 'form'">
                <div class="step-intro">
                  <h2 id="assistant-dialog-title" class="step-title">
                    Onde vamos instalar?
                  </h2>
                  <p v-if="isCepEntryStage || manualAddressEdit" class="step-subtitle">
                    {{ isCepEntryStage ? 'Informe seu CEP.' : 'Complete o endereço de instalação.' }}
                  </p>
                </div>

                <form class="form-stack" @submit.prevent="isCepEntryStage ? handleAdvanceFromCep() : handleConfirmAddress()">
                  <!-- Estado 1A-1: Inicial enxuto (apenas CEP focado + Não sei meu CEP) -->
                  <div v-if="isCepEntryStage" class="cep-entry-stage">
                    <div class="cep-entry-row">
                      <div class="field-group cep-entry-row__field">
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
                            class="field-input tabular"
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
                      </div>

                      <button
                        type="button"
                        class="btn btn--ghost cep-entry-row__unknown"
                        @click="enableManualAddressEdit('street')"
                      >
                        Não sei meu CEP
                      </button>
                    </div>

                    <span v-if="fieldErrors.cep" class="field-error">{{ fieldErrors.cep }}</span>
                    <span v-else-if="cepLookupHint" class="field-hint">{{ cepLookupHint }}</span>
                  </div>

                  <!-- Estado 1A-2: CEP resolvido (pílula limpa + Número e Complemento lado a lado) -->
                  <template v-else-if="hasResolvedAddress && !manualAddressEdit">
                    <div class="resolved-address-pill">
                      <div class="resolved-address-pill__main">
                        <MapPin
                          :size="18"
                          :stroke-width="2"
                          class="resolved-address-pill__icon"
                          aria-hidden="true"
                        />
                        <div class="resolved-address-pill__text">
                          <strong class="resolved-address-pill__street">
                            {{ address.street }}
                          </strong>
                          <span class="resolved-address-pill__meta tabular">
                            {{ resolvedLocalityLine }}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        class="resolved-address-pill__edit"
                        @click="enableManualAddressEdit('cep')"
                      >
                        Editar
                      </button>
                    </div>

                    <div class="form-row form-row--num-compact">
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
                          class="field-input tabular"
                          :class="{ 'field-input--error': fieldErrors.number }"
                          @input="fieldErrors.number = ''"
                        />
                        <span v-if="fieldErrors.number" class="field-error">{{ fieldErrors.number }}</span>
                      </div>

                      <div class="field-group">
                        <label for="wiz-complement" class="field-label">Complemento</label>
                        <input
                          id="wiz-complement"
                          ref="complementInputRef"
                          v-model="address.complement"
                          type="text"
                          placeholder="Apto, bloco... (opcional)"
                          class="field-input"
                        />
                      </div>
                    </div>

                    <div class="address-compact-bar">
                      <label class="compact-toggle">
                        <input
                          type="checkbox"
                          :checked="address.isWithoutNumber"
                          @change="handleToggleWithoutNumber"
                        />
                        <span>Sem número</span>
                      </label>

                      <button
                        type="button"
                        class="subtle-second-link"
                        :class="{ 'is-selected': address.hasExistingInstallationFlag }"
                        @click="handleSecondPointAction"
                      >
                        <Check
                          v-if="address.hasExistingInstallationFlag"
                          :size="14"
                          :stroke-width="2.5"
                          aria-hidden="true"
                        />
                        <span>
                          {{
                            address.hasExistingInstallationFlag
                              ? '2º ponto selecionado'
                              : 'Quero um 2º ponto'
                          }}
                        </span>
                      </button>
                    </div>
                  </template>

                  <!-- Estado 1A-3: Edição Manual Completa (acionada por Editar ou Não sei meu CEP) -->
                  <template v-else>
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
                            class="field-input tabular"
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
                          ref="streetInputRef"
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

                    <div class="form-row form-row--num-compact">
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
                          class="field-input tabular"
                          :class="{ 'field-input--error': fieldErrors.number }"
                          @input="fieldErrors.number = ''"
                        />
                        <span v-if="fieldErrors.number" class="field-error">{{ fieldErrors.number }}</span>
                      </div>

                      <div class="field-group">
                        <label for="wiz-complement" class="field-label">Complemento</label>
                        <input
                          id="wiz-complement"
                          ref="complementInputRef"
                          v-model="address.complement"
                          type="text"
                          placeholder="Apto, bloco... (opcional)"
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
                          :value="address.uf"
                          type="text"
                          maxlength="2"
                          placeholder="ES"
                          class="field-input field-input--uf"
                          @input="address.uf = $event.target.value.toUpperCase()"
                        />
                      </div>
                    </div>

                    <div class="address-compact-bar">
                      <label class="compact-toggle">
                        <input
                          type="checkbox"
                          :checked="address.isWithoutNumber"
                          @change="handleToggleWithoutNumber"
                        />
                        <span>Sem número</span>
                      </label>

                      <button
                        type="button"
                        class="subtle-second-link"
                        :class="{ 'is-selected': address.hasExistingInstallationFlag }"
                        @click="handleSecondPointAction"
                      >
                        <Check
                          v-if="address.hasExistingInstallationFlag"
                          :size="14"
                          :stroke-width="2.5"
                          aria-hidden="true"
                        />
                        <span>
                          {{
                            address.hasExistingInstallationFlag
                              ? '2º ponto selecionado'
                              : 'Quero um 2º ponto'
                          }}
                        </span>
                      </button>

                      <button
                        type="button"
                        class="text-link text-link--sm"
                        @click="openSpecialAvailabilityFlow"
                      >
                        Consultar disponibilidade especial
                      </button>
                    </div>
                  </template>
                </form>
              </template>

              <!-- 1B. Viabilidade Inconclusiva (Ex.: Endereço S/N) -->
              <template v-else-if="addressSubstate === 'inconclusive'">
                <div class="step-intro">
                  <h2 id="assistant-dialog-title" class="step-title">
                    Vamos confirmar o ponto exato
                  </h2>
                  <p class="step-subtitle">
                    Sem número, nosso técnico precisa achar a caixa de fibra mais perto de você. Seu pedido nº {{ protocol }} já está guardado.
                  </p>
                </div>

                <div class="tonal-panel">
                  <span class="tonal-panel__label">Endereço informado</span>
                  <strong class="tonal-panel__value">{{ fullAddressSummary }}</strong>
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
                        class="field-input tabular"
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
                  <h2 id="assistant-dialog-title" class="step-title">
                    Anotado!
                  </h2>
                  <p class="step-subtitle">
                    Vamos conferir a rua e te avisar pelo WhatsApp.
                  </p>
                </div>

                <div class="protocol-bar">
                  <div>
                    <span class="protocol-bar__label">Nº do pedido</span>
                    <strong class="protocol-bar__code tabular">{{ protocol }}</strong>
                  </div>
                  <button
                    type="button"
                    class="btn btn--outline btn--sm"
                    @click="copyTextToClipboard(protocol, 'protocol')"
                  >
                    <Copy :size="15" :stroke-width="2" aria-hidden="true" />
                    <span>{{ copiedProtocol ? 'Copiado!' : 'Copiar número' }}</span>
                  </button>
                </div>
              </template>

              <!-- 1D. Instalação Já Existente no Endereço (2º Ponto) -->
              <template v-else-if="addressSubstate === 'second-install'">
                <div class="step-intro">
                  <h2 id="assistant-dialog-title" class="step-title">
                    Já tem Toaí neste endereço
                  </h2>
                  <p class="step-subtitle">
                    Se for outra casa ou apartamento no mesmo terreno, confira o complemento. Se quer um segundo ponto, confirme seu contato abaixo.
                  </p>
                </div>

                <div class="tonal-panel">
                  <span class="tonal-panel__label">Local verificado</span>
                  <strong class="tonal-panel__value">{{ fullAddressSummary }}</strong>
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
                        class="field-input tabular"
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

              <!-- 1E. Sem Cobertura Direta / Consulta de Rede Parceira -->
              <template v-else-if="addressSubstate === 'no-coverage'">
                <div class="step-intro">
                  <h2 id="assistant-dialog-title" class="step-title">
                    Sua rua ainda não tem rede própria da Toaí
                  </h2>
                  <p class="step-subtitle">
                    Mas pode dar certo por uma rede parceira. Deixe seu nome e WhatsApp que a gente verifica no pedido nº {{ protocol }}.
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
                        class="field-input tabular"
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
                    <label for="rn-street" class="field-label">Rua, número e bairro (opcional)</label>
                    <input
                      id="rn-street"
                      v-model="address.street"
                      type="text"
                      placeholder="Ex.: Rua das Palmeiras, 45, Serra/ES"
                      class="field-input"
                    />
                  </div>
                </form>
              </template>

              <!-- 1F. Endereço Encaminhado para Análise Comercial de Rede Parceira -->
              <template v-else-if="addressSubstate === 'neutral-sent'">
                <div class="step-intro">
                  <h2 id="assistant-dialog-title" class="step-title">
                    Estamos verificando
                  </h2>
                  <p class="step-subtitle">
                    Vamos ver se a rede parceira chega aí e te respondemos no WhatsApp.
                  </p>
                </div>

                <div class="protocol-bar">
                  <div>
                    <span class="protocol-bar__label">Nº do pedido</span>
                    <strong class="protocol-bar__code tabular">{{ protocol }}</strong>
                    <span class="protocol-bar__sub tabular">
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

            <!-- Passo 2 de 5: Planos -->
            <section v-else-if="currentStep === 2" key="step-2" class="step-section">
              <div class="step-intro">
                <h2 id="assistant-dialog-title" class="step-title">
                  Escolha seu plano
                </h2>
                <p class="step-subtitle">
                  Disponível em <strong>{{ compactAddressSummary }}</strong>
                  <button
                    type="button"
                    class="text-link text-link--inline"
                    @click="goToStep(1)"
                  >
                    Alterar
                  </button>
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
                    <div class="plan-option__headline">
                      <div class="speed-display">
                        <span class="speed-display__number">{{ plan.speedNumber }}</span>
                        <span class="speed-display__unit">{{ plan.speedUnit }}</span>
                      </div>
                      <span v-if="plan.featured" class="plan-option__featured">
                        Mais escolhido
                      </span>
                    </div>

                    <p class="plan-option__benefit">
                      {{ planBenefitText(plan) }}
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

            </section>

            <!-- Passo 3 de 5: Seus Dados (Titular + Proposta + TEIAH) -->
            <section v-else-if="currentStep === 3" :key="`step-3-${customerSubstate}`" class="step-section">
              <template v-if="customerSubstate === 'form'">
                <div class="step-intro">
                  <h2 id="assistant-dialog-title" class="step-title">
                    Seus dados
                  </h2>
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
                        class="field-input tabular"
                        :class="{ 'field-input--error': fieldErrors.cpf }"
                        @input="
                          customer.cpf = formatCpf($event.target.value);
                          fieldErrors.cpf = ''
                        "
                      />
                      <span v-if="fieldErrors.cpf" class="field-error">{{ fieldErrors.cpf }}</span>
                    </div>

                    <div class="field-group">
                      <label for="cust-phone" class="field-label">WhatsApp</label>
                      <input
                        id="cust-phone"
                        :value="customer.phone"
                        type="tel"
                        inputmode="tel"
                        autocomplete="tel"
                        maxlength="15"
                        placeholder="(27) 99999-9999"
                        class="field-input tabular"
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
                    <label for="cust-email" class="field-label">E-mail</label>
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

                  <div v-if="stepProcessing" class="processing-row" role="status" aria-live="polite">
                    <Loader2 :size="18" class="spin-icon" aria-hidden="true" />
                    <span>{{ stepProcessingLabel }}</span>
                  </div>
                </form>
              </template>

              <template v-else>
                <div class="step-intro">
                  <h2 id="assistant-dialog-title" class="step-title">
                    Falta só confirmar seu cadastro
                  </h2>
                  <p class="step-subtitle">
                    Não conseguimos concluir a análise do seu CPF agora. Seu pedido nº <span class="tabular">{{ protocol }}</span> está guardado e a gente termina com você pelo WhatsApp.
                  </p>
                </div>
              </template>
            </section>

            <!-- Passo 4 de 5: Pagamento (Resumo + Aceite + Checkout 05:00) -->
            <section v-else-if="currentStep === 4" :key="`step-4-${paymentSubstate}`" class="step-section">
              <template v-if="paymentSubstate === 'review'">
                <div class="step-intro">
                  <h2 id="assistant-dialog-title" class="step-title">
                    Confira seu pedido
                  </h2>
                </div>

                <div class="hairline-list review-list">
                  <div class="hairline-row review-list__row">
                    <div>
                      <span class="review-list__label">Endereço</span>
                      <strong class="review-list__val">{{ fullAddressSummary }}</strong>
                    </div>
                    <button type="button" class="text-link text-link--sm" @click="goToStep(1)">
                      Editar
                    </button>
                  </div>

                  <div class="hairline-row review-list__row">
                    <div>
                      <span class="review-list__label">Plano</span>
                      <strong class="review-list__val tabular">
                        Toaí {{ activePlan?.speedNumber }} {{ activePlan?.speedUnit }}
                      </strong>
                    </div>
                    <button type="button" class="text-link text-link--sm" @click="goToStep(2)">
                      Trocar
                    </button>
                  </div>

                  <div class="hairline-row review-list__metrics">
                    <div>
                      <span class="review-list__label">Mensalidade</span>
                      <strong class="tabular">{{ activePlan?.priceFormatted }}/mês</strong>
                    </div>
                    <div>
                      <span class="review-list__label">Instalação</span>
                      <strong class="review-list__free">Grátis</strong>
                    </div>
                    <div>
                      <span class="review-list__label">Hoje</span>
                      <strong class="review-list__today tabular">{{ amountDueTodayFormatted }}</strong>
                    </div>
                  </div>
                </div>

                <div class="choice-block" role="radiogroup" aria-label="Primeiro pagamento">
                  <span class="choice-block__title">Primeiro pagamento</span>

                  <div class="choice-grid">
                    <button
                      v-if="ixcState.creditStatus !== 'advance_required'"
                      type="button"
                      role="radio"
                      :aria-checked="ixcState.advanceMode === 'post_install'"
                      class="choice-option"
                      :class="{ 'is-selected': ixcState.advanceMode === 'post_install' }"
                      @click="setAdvanceMode('post_install')"
                    >
                      <div class="choice-option__top">
                        <strong>Depois da instalação</strong>
                        <span class="choice-option__price tabular">R$ 0,00 hoje</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      role="radio"
                      :aria-checked="ixcState.advanceMode === 'advance_online'"
                      class="choice-option"
                      :class="{ 'is-selected': ixcState.advanceMode === 'advance_online' }"
                      @click="setAdvanceMode('advance_online')"
                    >
                      <div class="choice-option__top">
                        <strong>Pagar agora (Pix ou cartão)</strong>
                        <span class="choice-option__price tabular">{{ activePlan?.priceFormatted }}</span>
                      </div>
                    </button>
                  </div>
                </div>

                <div class="choice-block">
                  <span class="choice-block__title">
                    Próximas mensalidades
                  </span>
                  <div
                    class="segmented-control segmented-control--wrap"
                    role="radiogroup"
                    aria-label="Forma de pagamento das próximas faturas"
                  >
                    <button
                      type="button"
                      role="radio"
                      :aria-checked="ixcState.recurrenceChoice === 'auto'"
                      class="segmented-control__option"
                      :class="{ 'is-active': ixcState.recurrenceChoice === 'auto' }"
                      @click="setRecurrenceChoice('auto')"
                    >
                      Automático no cartão
                    </button>

                    <button
                      type="button"
                      role="radio"
                      :aria-checked="ixcState.recurrenceChoice === 'manual'"
                      class="segmented-control__option"
                      :class="{ 'is-active': ixcState.recurrenceChoice === 'manual' }"
                      @click="setRecurrenceChoice('manual')"
                    >
                      Pix ou boleto
                    </button>
                  </div>
                </div>

                <div class="acceptance-panel" :class="{ 'has-error': fieldErrors.offerAccepted }">
                  <label class="check-row check-row--strong">
                    <input
                      v-model="ixcState.offerAccepted"
                      type="checkbox"
                      @change="fieldErrors.offerAccepted = ''"
                    />
                    <span>Concordo com os termos do contrato</span>
                  </label>

                  <div class="acceptance-panel__links">
                    <button
                      type="button"
                      class="text-link text-link--sm"
                      @click="showContractTerms = !showContractTerms"
                    >
                      {{ showContractTerms ? 'Ocultar resumo' : 'Ver resumo' }}
                    </button>
                  </div>

                  <p v-if="showContractTerms" class="acceptance-panel__terms">
                    Plano Toaí {{ activePlan?.speedNumber }} {{ activePlan?.speedUnit }} por {{ activePlan?.priceFormatted }}/mês,
                    com roteador Wi-Fi e instalação grátis, vinculado a {{ customer.fullName }} (pedido {{ protocol }}).
                  </p>

                  <span v-if="fieldErrors.offerAccepted" class="field-error">
                    {{ fieldErrors.offerAccepted }}
                  </span>
                </div>

                <div v-if="stepProcessing" class="processing-row" role="status" aria-live="polite">
                  <Loader2 :size="18" class="spin-icon" aria-hidden="true" />
                  <span>{{ stepProcessingLabel }}</span>
                </div>
              </template>

              <!-- 4B. Checkout Online Seguro com Cronômetro 05:00 -->
              <template v-else-if="paymentSubstate === 'checkout'">
                <div class="step-intro">
                  <h2 id="assistant-dialog-title" class="step-title tabular">
                    Pagamento · {{ amountDueTodayFormatted }}
                  </h2>
                  <p class="countdown-line tabular" role="timer" aria-live="off">
                    <Clock :size="16" :stroke-width="2" aria-hidden="true" />
                    <span>Expira em <strong>{{ formattedCountdown }}</strong></span>
                  </p>
                </div>

                <div
                  v-if="paymentDeclineMessage"
                  class="status-banner status-banner--error"
                  role="alert"
                >
                  <AlertCircle :size="18" :stroke-width="2" aria-hidden="true" />
                  <span>{{ paymentDeclineMessage }}</span>
                </div>

                <div
                  class="segmented-control segmented-control--full"
                  role="tablist"
                  aria-label="Meios de pagamento"
                >
                  <button
                    type="button"
                    role="tab"
                    :aria-selected="ixcState.paymentMethod === 'pix'"
                    class="segmented-control__option"
                    :class="{ 'is-active': ixcState.paymentMethod === 'pix' }"
                    @click="selectPaymentMethod('pix')"
                  >
                    Pix
                  </button>

                  <button
                    type="button"
                    role="tab"
                    :aria-selected="ixcState.paymentMethod === 'credit'"
                    class="segmented-control__option"
                    :class="{ 'is-active': ixcState.paymentMethod === 'credit' }"
                    @click="selectPaymentMethod('credit')"
                  >
                    Crédito
                  </button>

                  <button
                    type="button"
                    role="tab"
                    :aria-selected="ixcState.paymentMethod === 'debit'"
                    class="segmented-control__option"
                    :class="{ 'is-active': ixcState.paymentMethod === 'debit' }"
                    @click="selectPaymentMethod('debit')"
                  >
                    Débito
                  </button>
                </div>

                <div v-if="ixcState.paymentMethod === 'pix'" class="pix-panel">
                  <svg
                    class="pix-panel__qr"
                    viewBox="0 0 120 120"
                    width="120"
                    height="120"
                    aria-hidden="true"
                  >
                    <rect width="120" height="120" rx="14" fill="#FFFFFF" />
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

                  <div class="pix-panel__content">
                    <h3 class="pix-panel__title">Escaneie o QR Code ou copie o código</h3>

                    <div class="pix-copy-row">
                      <input
                        type="text"
                        readonly
                        :value="pixCopyPasteCode"
                        aria-label="Código Pix Copia e Cola"
                        class="field-input pix-copy-row__input tabular"
                      />
                      <button
                        type="button"
                        class="btn btn--navy"
                        @click="copyTextToClipboard(pixCopyPasteCode, 'pix')"
                      >
                        <Check v-if="copiedPix" :size="15" :stroke-width="2.3" aria-hidden="true" />
                        <Copy v-else :size="15" :stroke-width="2" aria-hidden="true" />
                        <span>{{ copiedPix ? 'Copiado!' : 'Copiar Pix' }}</span>
                      </button>
                    </div>
                  </div>
                </div>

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
                      class="field-input tabular"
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
                        class="field-input tabular"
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
                        class="field-input tabular"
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

                <div v-if="stepProcessing" class="processing-row" role="status" aria-live="polite">
                  <Loader2 :size="18" class="spin-icon" aria-hidden="true" />
                  <span>{{ stepProcessingLabel }}</span>
                </div>
              </template>

              <!-- 4C. Expiração de 5 Minutos -->
              <template v-else-if="paymentSubstate === 'timeout'">
                <div class="step-intro">
                  <h2 id="assistant-dialog-title" class="step-title">
                    O tempo acabou, mas seu pedido continua guardado
                  </h2>
                  <p class="step-subtitle">
                    Já pagou? Fique tranquilo: avisamos no WhatsApp assim que o Pix cair, sem cobrar duas vezes. Ainda não pagou? É só tentar de novo aqui.
                  </p>
                </div>

                <div class="protocol-bar">
                  <div>
                    <span class="protocol-bar__label">Nº do pedido</span>
                    <strong class="protocol-bar__code tabular">{{ protocol }}</strong>
                  </div>
                  <button
                    type="button"
                    class="btn btn--outline btn--sm"
                    @click="copyTextToClipboard(protocol, 'protocol')"
                  >
                    <Copy :size="15" :stroke-width="2" aria-hidden="true" />
                    <span>{{ copiedProtocol ? 'Copiado!' : 'Copiar número' }}</span>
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

            <!-- Passo 5 de 5: Instalação Confirmada -->
            <section v-else-if="currentStep === 5" key="step-5" class="step-section">
              <div class="step-intro">
                <h2 id="assistant-dialog-title" class="step-title">
                  Pedido confirmado!
                </h2>
                <p class="step-subtitle">
                  Nossa equipe já recebeu seu pedido.
                </p>
              </div>

              <div class="protocol-bar">
                <div>
                  <span class="protocol-bar__label">Nº do pedido</span>
                  <strong class="protocol-bar__code tabular">{{ protocol }}</strong>
                </div>
                <button
                  type="button"
                  class="btn btn--navy btn--sm"
                  @click="copyTextToClipboard(protocol, 'protocol')"
                >
                  <Check v-if="copiedProtocol" :size="15" :stroke-width="2.3" aria-hidden="true" />
                  <Copy v-else :size="15" :stroke-width="2" aria-hidden="true" />
                  <span>{{ copiedProtocol ? 'Copiado!' : 'Copiar' }}</span>
                </button>
              </div>

              <div class="hairline-list done-list">
                <div class="hairline-row done-list__row">
                  <span class="done-list__label">Plano</span>
                  <strong class="tabular">
                    Toaí {{ activePlan?.speedNumber }} {{ activePlan?.speedUnit }} · {{ activePlan?.priceFormatted }}/mês
                  </strong>
                </div>
                <div class="hairline-row done-list__row">
                  <span class="done-list__label">Endereço</span>
                  <strong>{{ fullAddressSummary }}</strong>
                </div>
                <div class="hairline-row done-list__row">
                  <span class="done-list__label">Status</span>
                  <strong>
                    {{
                      ixcState.advanceLinkedToInvoice
                        ? 'Pago · Em instalação'
                        : 'Aguardando instalação'
                    }}
                  </strong>
                </div>
              </div>

              <!-- Exibe data e período apenas se o agendamento tiver sido confirmado -->
              <div class="tonal-panel schedule-panel">
                <template v-if="ixcState.scheduleConfirmed">
                  <div class="schedule-panel__confirmed">
                    <div class="schedule-panel__confirmed-info">
                      <Calendar :size="18" :stroke-width="2" aria-hidden="true" />
                      <div>
                        <span class="schedule-panel__label">Agendamento confirmado</span>
                        <strong class="tabular">{{ ixcState.scheduledDate }} · {{ ixcState.scheduledPeriod }}</strong>
                      </div>
                    </div>
                    <button
                      type="button"
                      class="text-link text-link--sm"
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
                  <div class="schedule-panel__unscheduled">
                    <p>
                      Vamos combinar o dia da instalação pelo WhatsApp <span class="tabular">{{ customer.phone }}</span>.
                    </p>
                    <button
                      v-if="!showSchedulePicker"
                      type="button"
                      class="text-link"
                      @click="handleOpenSchedulePicker"
                    >
                      Quer escolher agora? Selecionar horário
                    </button>
                  </div>

                  <div v-if="showSchedulePicker" class="schedule-picker">
                    <span class="schedule-picker__label">Escolha a data preferencial</span>
                    <div class="segmented-control segmented-control--wrap" role="radiogroup" aria-label="Datas disponíveis">
                      <button
                        v-for="slot in availableScheduleSlots"
                        :key="slot.id"
                        type="button"
                        role="radio"
                        :aria-checked="selectedSlotDate === slot.display"
                        class="segmented-control__option tabular"
                        :class="{ 'is-active': selectedSlotDate === slot.display }"
                        @click="selectedSlotDate = slot.display"
                      >
                        {{ slot.display }}
                      </button>
                    </div>

                    <span class="schedule-picker__label">Escolha o período</span>
                    <div class="segmented-control segmented-control--wrap" role="radiogroup" aria-label="Períodos disponíveis">
                      <button
                        type="button"
                        role="radio"
                        :aria-checked="selectedSlotPeriod === 'Manhã (08h às 12h)'"
                        class="segmented-control__option tabular"
                        :class="{ 'is-active': selectedSlotPeriod === 'Manhã (08h às 12h)' }"
                        @click="selectedSlotPeriod = 'Manhã (08h às 12h)'"
                      >
                        Manhã (08h às 12h)
                      </button>
                      <button
                        type="button"
                        role="radio"
                        :aria-checked="selectedSlotPeriod === 'Tarde (13h às 18h)'"
                        class="segmented-control__option tabular"
                        :class="{ 'is-active': selectedSlotPeriod === 'Tarde (13h às 18h)' }"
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
                        Prefiro combinar depois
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
                <button type="button" class="text-link text-link--sm" @click="handleStartFreshOrder">
                  Iniciar consulta para outro endereço
                </button>
              </div>
            </section>
          </Transition>
        </div>

        <!-- Rodapé Compacto de Ação (Máximo 1 CTA Laranja Primário) -->
        <footer class="assistant-footer">
          <template v-if="resumePanelOpen">
            <button type="button" class="btn btn--ghost" @click="resumePanelOpen = false">
              <ArrowLeft :size="17" :stroke-width="2" aria-hidden="true" />
              <span>Voltar</span>
            </button>
            <button type="button" class="btn btn--cta" @click="handleResumeSubmit">
              <span>Restaurar pedido</span>
              <ArrowRight class="btn__arrow" :size="17" :stroke-width="2" aria-hidden="true" />
            </button>
          </template>

          <template v-else-if="currentStep === 1">
            <template v-if="addressSubstate === 'form'">
              <template v-if="isCepEntryStage">
                <button type="button" class="btn btn--ghost" @click="closeModal">
                  Cancelar
                </button>
                <button
                  type="button"
                  class="btn btn--cta"
                  :disabled="cepAdvanceLoading"
                  @click="handleAdvanceFromCep"
                >
                  <span>{{ cepAdvanceLoading ? 'Buscando CEP...' : 'Avançar' }}</span>
                  <ArrowRight v-if="!cepAdvanceLoading" class="btn__arrow" :size="17" :stroke-width="2" aria-hidden="true" />
                </button>
              </template>
              <template v-else>
                <button type="button" class="btn btn--ghost" @click="handleBackToCepStage">
                  <ArrowLeft :size="17" :stroke-width="2" aria-hidden="true" />
                  <span>Voltar</span>
                </button>
                <button type="button" class="btn btn--cta" @click="handleConfirmAddress">
                  <span>Confirmar endereço</span>
                  <ArrowRight class="btn__arrow" :size="17" :stroke-width="2" aria-hidden="true" />
                </button>
              </template>
            </template>

            <template v-else-if="addressSubstate === 'inconclusive'">
              <button type="button" class="btn btn--ghost" @click="returnToAddressForm('address')">
                Revisar endereço
              </button>
              <button type="button" class="btn btn--cta" @click="submitTechnicalValidationRequest">
                <span>Solicitar validação técnica</span>
                <ArrowRight class="btn__arrow" :size="17" :stroke-width="2" aria-hidden="true" />
              </button>
            </template>

            <template v-else-if="addressSubstate === 'second-install'">
              <button type="button" class="btn btn--ghost" @click="handleAdjustComplement">
                Revisar complemento
              </button>
              <button type="button" class="btn btn--cta" @click="authorizeSecondInstallationAndProceed">
                <span>Seguir com 2º ponto</span>
                <ArrowRight class="btn__arrow" :size="17" :stroke-width="2" aria-hidden="true" />
              </button>
            </template>

            <template v-else-if="addressSubstate === 'no-coverage'">
              <button type="button" class="btn btn--ghost" @click="handleBackToCepStage">
                <ArrowLeft :size="17" :stroke-width="2" aria-hidden="true" />
                <span>Voltar ao CEP</span>
              </button>
              <button type="button" class="btn btn--cta" @click="submitNeutralNetworkLead">
                <span>Receber retorno com protocolo</span>
                <ArrowRight class="btn__arrow" :size="17" :stroke-width="2" aria-hidden="true" />
              </button>
            </template>

            <template v-else-if="addressSubstate === 'tech-validation-sent' || addressSubstate === 'neutral-sent'">
              <button type="button" class="btn btn--ghost" @click="closeModal">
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

          <template v-else-if="currentStep === 2">
            <button type="button" class="btn btn--ghost" @click="goBack">
              <ArrowLeft :size="17" :stroke-width="2" aria-hidden="true" />
              <span>Voltar</span>
            </button>
            <button type="button" class="btn btn--cta" @click="confirmPlanStep">
              <span class="tabular">Continuar com {{ activePlan?.speedNumber }} {{ activePlan?.speedUnit }}</span>
              <ArrowRight class="btn__arrow" :size="17" :stroke-width="2" aria-hidden="true" />
            </button>
          </template>

          <template v-else-if="currentStep === 3">
            <button
              v-if="customerSubstate === 'credit-pending'"
              type="button"
              class="btn btn--ghost"
              :disabled="stepProcessing"
              @click="goBack"
            >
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
              <span>Terminar pelo WhatsApp</span>
            </a>
            <button
              v-else
              type="button"
              class="btn btn--cta"
              :disabled="stepProcessing"
              @click="confirmCustomerStep"
            >
              <span>{{ stepProcessing ? 'Validando...' : 'Ir para o pagamento' }}</span>
              <ArrowRight v-if="!stepProcessing" class="btn__arrow" :size="17" :stroke-width="2" aria-hidden="true" />
            </button>
          </template>

          <template v-else-if="currentStep === 4">
            <template v-if="paymentSubstate === 'review'">
              <button
                type="button"
                class="btn btn--cta"
                :disabled="stepProcessing"
                @click="confirmOfferAndProceed"
              >
                <span class="tabular">
                  {{
                    amountDueToday > 0
                      ? `Ir para pagamento (${amountDueTodayFormatted})`
                      : 'Confirmar pedido'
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
                <span class="tabular">
                  {{
                    stepProcessing
                      ? 'Processando...'
                      : ixcState.paymentMethod === 'pix'
                        ? 'Já paguei'
                        : `Pagar ${amountDueTodayFormatted}`
                  }}
                </span>
                <ArrowRight v-if="!stepProcessing" class="btn__arrow" :size="17" :stroke-width="2" aria-hidden="true" />
              </button>
            </template>

            <template v-else-if="paymentSubstate === 'timeout'">
              <button type="button" class="btn btn--ghost" @click="restartPaymentWindow()">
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

          <template v-else-if="currentStep === 5">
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
  </Teleport>
</template>

<style scoped>
/* Disciplina tipográfica estrita: var(--text-heading), var(--text-body), var(--text-sm) */
.tabular {
  font-variant-numeric: tabular-nums lining-nums;
}

.assistant-backdrop {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal-backdrop);
  background-color: var(--surface-overlay);
  backdrop-filter: blur(4px);
  display: grid;
  place-items: center;
  padding: clamp(12px, 2.5vh, 24px);
}

.assistant-dialog {
  width: min(100%, 780px);
  max-height: min(92dvh, 760px);
  background-color: var(--surface-primary);
  border-radius: 24px;
  box-shadow: var(--shadow-modal);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  animation: modalEnter var(--duration-normal) var(--ease-modal);
}

@keyframes modalEnter {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.99);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* Corpo Rolável e Transição Horizontal ("a tela anda junto") */
.assistant-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 24px 32px;
}

.assistant-banner-compact {
  margin-bottom: var(--space-4);
}

.step-slide-forward-enter-active,
.step-slide-forward-leave-active,
.step-slide-backward-enter-active,
.step-slide-backward-leave-active {
  transition:
    opacity 420ms cubic-bezier(0.42, 0, 0.2, 1),
    transform 420ms cubic-bezier(0.42, 0, 0.2, 1);
}

.step-slide-forward-enter-from {
  opacity: 0;
  transform: translate3d(32px, 0, 0);
}

.step-slide-forward-leave-to {
  opacity: 0;
  transform: translate3d(-32px, 0, 0);
}

.step-slide-backward-enter-from {
  opacity: 0;
  transform: translate3d(-32px, 0, 0);
}

.step-slide-backward-leave-to {
  opacity: 0;
  transform: translate3d(32px, 0, 0);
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
  gap: 0.375rem;
}

.step-title {
  font-family: var(--font-display);
  font-size: var(--text-heading);
  font-weight: 700;
  line-height: var(--leading-heading);
  letter-spacing: var(--tracking-heading);
  color: var(--brand-navy);
}

.step-subtitle {
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: var(--text-secondary);
  max-width: 58ch;
}

/* Passo 1: Revelação Progressiva do Endereço */
.cep-entry-stage {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.cep-entry-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 0.75rem;
}

.cep-entry-row__field {
  flex: 1 1 220px;
  max-width: 280px;
}

.cep-entry-row__unknown {
  height: 48px;
  white-space: nowrap;
}

.resolved-address-pill {
  padding: 0.875rem 1.125rem;
  border-radius: 18px;
  background-color: var(--surface-tint);
  border: 1px solid rgba(21, 132, 232, 0.22);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.resolved-address-pill__main {
  display: flex;
  align-items: flex-start;
  gap: 0.625rem;
  min-width: 0;
}

.resolved-address-pill__icon {
  color: var(--brand-blue);
  margin-top: 2px;
  flex-shrink: 0;
}

.resolved-address-pill__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.resolved-address-pill__street {
  font-size: var(--text-body);
  font-weight: 700;
  color: var(--brand-navy);
  line-height: 1.3;
}

.resolved-address-pill__meta {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  line-height: 1.35;
}

.resolved-address-pill__edit {
  flex-shrink: 0;
  padding: 0.35rem 0.75rem;
  border-radius: var(--radius-pill);
  background-color: var(--surface-primary);
  color: var(--brand-blue);
  font-size: var(--text-sm);
  font-weight: 600;
  transition:
    background-color var(--duration-fast) var(--ease-studio),
    color var(--duration-fast) var(--ease-studio);
}

.resolved-address-pill__edit:hover {
  background-color: var(--brand-blue);
  color: var(--text-inverse);
}

.address-compact-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1.25rem;
  padding-top: 0.125rem;
}

.compact-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--text-secondary);
  cursor: pointer;
  user-select: none;
}

.compact-toggle input[type='checkbox'] {
  width: 17px;
  height: 17px;
  accent-color: var(--brand-blue);
  cursor: pointer;
}

.subtle-second-link {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--text-secondary);
  text-decoration: underline;
  text-underline-offset: 3px;
  transition: color var(--duration-fast) var(--ease-studio);
}

.subtle-second-link:hover,
.subtle-second-link.is-selected {
  color: var(--brand-blue);
}

/* Grids de Formulário e Controles Internos */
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

.form-row--num-compact {
  grid-template-columns: 136px minmax(0, 1fr);
}

.form-row--locality {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 84px;
}

.form-row--two {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.field-input--uf {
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

.check-row {
  display: inline-flex;
  align-items: flex-start;
  gap: 0.625rem;
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: var(--text-secondary);
  cursor: pointer;
  user-select: none;
}

.check-row input[type='checkbox'] {
  width: 18px;
  height: 18px;
  margin-top: 3px;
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
  font-size: var(--text-body);
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
  text-align: left;
  transition: color var(--duration-fast) var(--ease-studio);
}

.text-link:hover {
  color: var(--brand-navy);
}

.text-link--sm {
  font-size: var(--text-sm);
}

.text-link--inline {
  margin-left: 0.35rem;
  font-size: var(--text-sm);
}

/* Superfícies tonais simples de 1 camada */
.tonal-panel {
  padding: 1rem 1.25rem;
  border-radius: var(--radius-md);
  background-color: var(--surface-secondary);
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.tonal-panel__label {
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--text-muted);
}

.tonal-panel__value {
  font-size: var(--text-body);
  color: var(--text-primary);
}

.protocol-bar {
  padding: 1.125rem 1.375rem;
  border-radius: var(--radius-lg);
  background-color: var(--surface-tint);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.protocol-bar__label {
  display: block;
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--text-secondary);
}

.protocol-bar__code {
  display: block;
  font-family: var(--font-display);
  font-size: var(--text-body);
  font-weight: 700;
  color: var(--brand-navy);
}

.protocol-bar__sub {
  display: block;
  margin-top: 2px;
  font-size: var(--text-sm);
  color: var(--text-muted);
}

/* Pedidos Salvos na Retomada */
.saved-protocols {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding-top: var(--space-2);
}

.saved-protocols__title {
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--text-muted);
}

.saved-protocol-row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding-inline: 0.5rem;
  text-align: left;
}

.saved-protocol-row:hover {
  background-color: var(--surface-secondary);
}

.saved-protocol-row__main {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.saved-protocol-row__main strong {
  font-family: var(--font-display);
  font-size: var(--text-body);
  color: var(--brand-navy);
}

.saved-protocol-row__main span {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.saved-protocol-row__step {
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--brand-blue);
  flex-shrink: 0;
}

/* Passo 2: Opções de Planos */
.plan-picker {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
}

.plan-option {
  width: 100%;
  padding: 0.85rem 1.25rem;
  border-radius: 18px;
  border: 2px solid transparent;
  background-color: var(--surface-secondary);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  text-align: left;
  transition:
    border-color var(--duration-fast) var(--ease-studio),
    background-color var(--duration-fast) var(--ease-studio),
    transform var(--duration-fast) var(--ease-studio);
}

.plan-option:hover {
  background-color: var(--surface-tint);
  transform: translateY(-1px);
}

.plan-option.is-selected {
  border-color: var(--brand-blue);
  background-color: var(--surface-tint);
}

.plan-option__left {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.plan-option__headline {
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.plan-option__featured {
  font-size: var(--text-sm);
  font-weight: 700;
  color: var(--cta-orange);
}

.plan-option__benefit {
  margin: 0;
  font-size: var(--text-sm);
  line-height: var(--leading-sm);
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
  transition:
    background-color var(--duration-fast) var(--ease-studio),
    border-color var(--duration-fast) var(--ease-studio);
}

.plan-option.is-selected .plan-option__radio {
  background-color: var(--brand-blue);
  border-color: var(--brand-blue);
}


.processing-row {
  display: inline-flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.75rem 1rem;
  border-radius: var(--radius-md);
  background-color: var(--surface-tint);
  color: var(--brand-navy);
  font-size: var(--text-body);
  font-weight: 600;
}

/* Passo 4: Revisão em Hairlines, Controles Segmentados e Pix 05:00 */
.review-list__row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
  padding-block: 0.875rem;
}

.review-list__label {
  display: block;
  font-size: var(--text-sm);
  color: var(--text-muted);
  margin-bottom: 2px;
}

.review-list__val {
  font-size: var(--text-body);
  color: var(--text-primary);
}

.review-list__metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-3);
  align-items: baseline;
  padding-block: 0.875rem;
}

.review-list__metrics strong {
  font-size: var(--text-body);
  color: var(--text-primary);
}

.review-list__free {
  color: var(--status-success);
}

.review-list__today {
  font-family: var(--font-display);
  font-weight: 700;
  color: var(--brand-navy);
}

.choice-block {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
}

.choice-block__title {
  font-size: var(--text-body);
  font-weight: 700;
  color: var(--text-primary);
}

.choice-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.choice-option {
  padding: 1rem 1.125rem;
  border-radius: 20px;
  border: 2px solid transparent;
  background-color: var(--surface-secondary);
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  text-align: left;
  transition:
    border-color var(--duration-fast) var(--ease-studio),
    background-color var(--duration-fast) var(--ease-studio);
}

.choice-option:hover {
  background-color: var(--surface-tint);
}

.choice-option.is-selected {
  border-color: var(--brand-blue);
  background-color: var(--surface-tint);
}

.choice-option__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
}

.choice-option__top strong {
  font-size: var(--text-body);
  color: var(--brand-navy);
  line-height: 1.35;
}

.choice-option__price {
  font-size: var(--text-sm);
  font-weight: 700;
  color: var(--brand-blue);
  white-space: nowrap;
}

.choice-option p {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  line-height: var(--leading-sm);
}

.segmented-control--wrap {
  flex-wrap: wrap;
  width: fit-content;
  max-width: 100%;
  border-radius: 18px;
}

.segmented-control--full {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  width: 100%;
  border-radius: 18px;
}

.acceptance-panel {
  padding: 1rem 1.125rem;
  border-radius: 20px;
  border: 1.5px solid transparent;
  background-color: var(--surface-secondary);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.acceptance-panel.has-error {
  border-color: var(--status-error);
  background-color: var(--status-error-bg);
}

.acceptance-panel__links {
  padding-left: 1.75rem;
}

.acceptance-panel__terms {
  margin-left: 1.75rem;
  padding-top: 0.625rem;
  border-top: 1px solid var(--hairline);
  font-size: var(--text-sm);
  line-height: var(--leading-sm);
  color: var(--text-secondary);
}

.countdown-line {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-size: var(--text-sm);
  color: var(--brand-navy);
}

.pix-panel {
  padding: 1.25rem;
  border-radius: 22px;
  background-color: var(--surface-secondary);
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr);
  gap: var(--space-4);
  align-items: center;
}

.pix-panel__qr {
  flex-shrink: 0;
}

.pix-panel__content {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 0;
}

.pix-panel__title {
  font-family: var(--font-display);
  font-size: var(--text-body);
  font-weight: 700;
  color: var(--brand-navy);
}

.pix-panel__hint {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.pix-copy-row {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.pix-copy-row__input {
  font-size: var(--text-body);
  color: var(--text-muted);
  background-color: var(--surface-primary);
  text-overflow: ellipsis;
}

/* Passo 5: Resumo Operacional e Agendamento Opcional */
.done-list__row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-2);
  padding-block: 0.75rem;
}

.done-list__label {
  font-size: var(--text-sm);
  color: var(--text-muted);
}

.done-list__row strong {
  font-size: var(--text-body);
  color: var(--text-primary);
}

.schedule-panel {
  gap: 0.75rem;
}

.schedule-panel__confirmed {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.schedule-panel__confirmed-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: var(--status-success);
}

.schedule-panel__label {
  display: block;
  font-size: var(--text-sm);
  font-weight: 700;
}

.schedule-panel__confirmed-info strong {
  font-size: var(--text-body);
  color: var(--text-primary);
}

.schedule-panel__unscheduled {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
}

.schedule-panel__unscheduled p {
  font-size: var(--text-body);
  color: var(--text-primary);
}

.schedule-picker {
  padding-top: 0.875rem;
  border-top: 1px solid var(--hairline);
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
}

.schedule-picker__label {
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--text-secondary);
}

.schedule-picker__actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  padding-top: 0.25rem;
}

/* Rodapé Compacto de Ação */
.assistant-footer {
  flex-shrink: 0;
  padding: 14px 32px;
  border-top: 1px solid var(--hairline);
  background-color: var(--surface-primary);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.assistant-footer > :only-child {
  margin-left: auto;
}

/* Responsividade Mobile (<= 640px, testado para 390x844) */
@media (max-width: 640px) {
  .assistant-backdrop {
    padding: 0;
    align-items: stretch;
  }

  .assistant-dialog {
    width: 100%;
    height: 100dvh;
    max-height: 100dvh;
    border-radius: 0;
  }

  .assistant-body {
    padding: 18px 16px 24px;
    -webkit-overflow-scrolling: touch;
  }

  .cep-entry-row__field {
    flex: 1 1 100%;
    max-width: none;
  }

  .cep-entry-row__unknown {
    padding-inline: 0.5rem;
    height: 40px;
  }

  /* Mantém Número e Complemento lado a lado mesmo no mobile */
  .form-row--num-compact {
    grid-template-columns: 108px minmax(0, 1fr);
    gap: 0.75rem;
  }

  .form-row--cep,
  .form-row--two,
  .choice-grid {
    grid-template-columns: 1fr;
    gap: 0.875rem;
  }

  .form-row--locality {
    grid-template-columns: minmax(0, 1fr) 78px;
    gap: 0.75rem;
  }

  .form-row--locality .field-group:first-child {
    grid-column: 1 / -1;
  }

  .plan-option {
    flex-direction: column;
    align-items: stretch;
    padding: 1rem;
    gap: 0.75rem;
  }

  .plan-option__right {
    justify-content: space-between;
    padding-top: 0.625rem;
    border-top: 1px solid var(--hairline);
  }

  .review-list__metrics {
    grid-template-columns: 1fr 1fr;
  }

  .review-list__metrics > div:last-child {
    grid-column: 1 / -1;
    padding-top: 0.5rem;
    border-top: 1px solid var(--hairline);
  }

  .segmented-control--full {
    grid-template-columns: 1fr;
  }

  .pix-panel {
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

  .done-list__row {
    flex-direction: column;
    align-items: flex-start;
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
    font-size: var(--text-body);
  }
}

@media (prefers-reduced-motion: reduce) {
  .assistant-dialog,
  .spin-icon {
    animation: none;
  }

  .step-slide-forward-enter-active,
  .step-slide-forward-leave-active,
  .step-slide-backward-enter-active,
  .step-slide-backward-leave-active,
  .resolved-address-pill__edit,
  .subtle-second-link,
  .text-link,
  .plan-option,
  .plan-option__radio,
  .choice-option {
    transition: none;
  }

  .step-slide-forward-enter-from,
  .step-slide-forward-leave-to,
  .step-slide-backward-enter-from,
  .step-slide-backward-leave-to {
    transform: none;
  }
}
</style>
