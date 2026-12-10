<script setup>
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  RotateCcw,
  X,
} from 'lucide-vue-next'
import { BUSINESS_SOLUTIONS, CHANNELS, buildWhatsAppUrl, publicAsset } from '../data/siteData.js'

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  initialSubject: {
    type: String,
    default: 'projeto-corporativo',
  },
  solutions: {
    type: Array,
    default: () => BUSINESS_SOLUTIONS,
  },
  channels: {
    type: Object,
    default: () => CHANNELS,
  },
})

const emit = defineEmits(['close', 'update:open'])

const DEMAND_OPTIONS = [
  {
    id: 'link-dedicado',
    label: 'Link dedicado',
    shortHint: 'Banda exclusiva, IP fixo e SLA.',
    placeholderNeed: 'Ex.: Link dedicado 200 Mbps com IP fixo...',
  },
  {
    id: 'fibra-empresarial',
    label: 'Fibra para empresa',
    shortHint: 'Planos CNPJ com atendimento técnico prioritário.',
    placeholderNeed: 'Ex.: Loja com 3 caixas e Wi-Fi para clientes...',
  },
  {
    id: 'hotelaria',
    label: 'Hotelaria',
    shortHint: 'Cobertura de alta performance nos quartos e áreas comuns.',
    placeholderNeed: 'Ex.: Hotel ou pousada com 40 quartos, recepção e área comum...',
  },
  {
    id: 'evento',
    label: 'Evento',
    shortHint: 'Internet temporária para feira, show ou transmissão.',
    placeholderNeed: 'Ex.: Evento de 3 dias em Serra, ES, com transmissão e Pix...',
  },
]

function mapSubjectToDemand(subject = '') {
  const clean = String(subject).toLowerCase().trim()
  if (clean.includes('dedicado')) return 'link-dedicado'
  if (clean.includes('hotel') || clean.includes('pousada')) return 'hotelaria'
  if (clean.includes('evento')) return 'evento'
  return 'fibra-empresarial'
}

function generateCorporateProtocol() {
  const year = new Date().getFullYear()
  const code = Math.floor(100000 + Math.random() * 900000)
  return `TOAI-CORP-${year}-${code}`
}

function formatPhoneBr(value = '') {
  const digits = String(value).replace(/\D/g, '').slice(0, 11)
  if (!digits) return ''
  if (digits.length <= 2) return `(${digits}`
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

function formatCnpjOrName(value = '') {
  const raw = String(value)
  if (/[a-zA-ZÀ-ÿ]/.test(raw)) {
    return raw.slice(0, 80)
  }
  const digits = raw.replace(/\D/g, '').slice(0, 14)
  if (digits.length <= 2) return digits
  if (digits.length <= 5) return `${digits.slice(0, 2)}.${digits.slice(2)}`
  if (digits.length <= 8) return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5)}`
  if (digits.length <= 12) {
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8)}`
  }
  return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`
}

const selectedDemandId = ref(mapSubjectToDemand(props.initialSubject))
const protocolCode = ref(generateCorporateProtocol())
const copiedProtocol = ref(false)
const isSubmitted = ref(false)
const firstInputRef = ref(null)

const form = reactive({
  companyOrEvent: '',
  cnpjOrResponsible: '',
  cityOrLocation: '',
  whatsapp: '',
  summary: '',
})

const errors = reactive({
  companyOrEvent: '',
  cnpjOrResponsible: '',
  cityOrLocation: '',
  whatsapp: '',
})

const activeDemand = computed(
  () => DEMAND_OPTIONS.find((item) => item.id === selectedDemandId.value) || DEMAND_OPTIONS[1]
)

const whatsappBriefingMessage = computed(() => {
  const lines = [
    'Olá! Gostaria de atendimento corporativo Toaí Telecom.',
    `Protocolo B2B: ${protocolCode.value}`,
    `Demanda: ${activeDemand.value.label}`,
  ]

  if (form.companyOrEvent.trim()) {
    lines.push(`Empresa ou evento: ${form.companyOrEvent.trim()}`)
  }
  if (form.cnpjOrResponsible.trim()) {
    lines.push(`CNPJ ou responsável: ${form.cnpjOrResponsible.trim()}`)
  }
  if (form.cityOrLocation.trim()) {
    lines.push(`Cidade ou local: ${form.cityOrLocation.trim()}`)
  }
  if (form.whatsapp.trim()) {
    lines.push(`WhatsApp: ${form.whatsapp.trim()}`)
  }
  if (form.summary.trim()) {
    lines.push(`Necessidade: ${form.summary.trim()}`)
  }

  return lines.join('\n')
})

const whatsappBriefingHref = computed(() => buildWhatsAppUrl(whatsappBriefingMessage.value))

function clearErrors() {
  errors.companyOrEvent = ''
  errors.cnpjOrResponsible = ''
  errors.cityOrLocation = ''
  errors.whatsapp = ''
}

function validateForm() {
  clearErrors()
  let valid = true

  if (form.companyOrEvent.trim().length < 2) {
    errors.companyOrEvent = 'Informe o nome da empresa ou do evento.'
    valid = false
  }
  if (form.cnpjOrResponsible.trim().length < 3) {
    errors.cnpjOrResponsible = 'Informe o CNPJ ou o nome do responsável.'
    valid = false
  }
  if (form.cityOrLocation.trim().length < 2) {
    errors.cityOrLocation = 'Informe a cidade ou local de atendimento.'
    valid = false
  }
  if (form.whatsapp.replace(/\D/g, '').length < 10) {
    errors.whatsapp = 'Informe um WhatsApp válido com DDD.'
    valid = false
  }

  return valid
}

function saveLeadLocally() {
  try {
    const raw = localStorage.getItem('toai_b2b_leads')
    const list = raw ? JSON.parse(raw) : []
    const payload = {
      protocol: protocolCode.value,
      demand: activeDemand.value.label,
      demandId: activeDemand.value.id,
      companyOrEvent: form.companyOrEvent.trim(),
      cnpjOrResponsible: form.cnpjOrResponsible.trim(),
      cityOrLocation: form.cityOrLocation.trim(),
      whatsapp: form.whatsapp.trim(),
      summary: form.summary.trim(),
      createdAt: new Date().toISOString(),
    }
    const updated = [payload, ...list.filter((i) => i.protocol !== protocolCode.value)].slice(0, 15)
    localStorage.setItem('toai_b2b_leads', JSON.stringify(updated))
  } catch {
    // Continua normalmente caso storage esteja restrito
  }
}

function handleSubmit() {
  if (!validateForm()) return
  saveLeadLocally()
  isSubmitted.value = true
}

function handleResetNewBriefing() {
  protocolCode.value = generateCorporateProtocol()
  isSubmitted.value = false
  copiedProtocol.value = false
  form.companyOrEvent = ''
  form.cnpjOrResponsible = ''
  form.cityOrLocation = ''
  form.whatsapp = ''
  form.summary = ''
  clearErrors()
}

async function copyProtocol() {
  try {
    await navigator.clipboard.writeText(protocolCode.value)
    copiedProtocol.value = true
    setTimeout(() => {
      copiedProtocol.value = false
    }, 2200)
  } catch {
    copiedProtocol.value = false
  }
}

function handlePhoneInput(event) {
  form.whatsapp = formatPhoneBr(event.target.value)
  if (errors.whatsapp) errors.whatsapp = ''
}

function handleCnpjOrResponsibleInput(event) {
  form.cnpjOrResponsible = formatCnpjOrName(event.target.value)
  if (errors.cnpjOrResponsible) errors.cnpjOrResponsible = ''
}

function closeModal() {
  emit('update:open', false)
  emit('close')
}

function onWindowKeydown(event) {
  if (event.key === 'Escape' && props.open) {
    event.preventDefault()
    closeModal()
  }
}

watch(
  () => props.initialSubject,
  (newSubject) => {
    selectedDemandId.value = mapSubjectToDemand(newSubject)
  }
)

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      selectedDemandId.value = mapSubjectToDemand(props.initialSubject)
      if (!protocolCode.value) {
        protocolCode.value = generateCorporateProtocol()
      }
      clearErrors()
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', onWindowKeydown)
      await nextTick()
      if (!isSubmitted.value && firstInputRef.value) {
        firstInputRef.value.focus()
      }
    } else {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onWindowKeydown)
    }
  }
)

onBeforeUnmount(() => {
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onWindowKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="b2b-fade">
      <div
        v-if="props.open"
        class="b2b-backdrop"
        @click.self="closeModal"
      >
        <div
          class="b2b-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="b2b-modal-title"
        >
          <!-- Cabeçalho institucional direto em sentence case -->
          <header class="b2b-header">
            <div class="b2b-header__titles">
              <div class="b2b-header__top-row">
                <div class="b2b-header__lockup">
                  <img
                    :src="publicAsset('brand/symbol-smile-white.svg')"
                    alt=""
                    aria-hidden="true"
                    width="24"
                    height="27"
                    class="b2b-header__symbol"
                  />
                  <img
                    :src="publicAsset('brand/logo-wordmark-white.svg')"
                    alt="Toaí"
                    width="78"
                    height="30"
                    class="b2b-header__wordmark"
                  />
                </div>

                <button
                  v-if="isSubmitted"
                  type="button"
                  class="b2b-protocol-btn"
                  :title="`Copiar protocolo ${protocolCode}`"
                  @click="copyProtocol"
                >
                  <span>Pedido nº {{ protocolCode }}</span>
                  <Check v-if="copiedProtocol" :size="14" :stroke-width="2.2" aria-hidden="true" />
                  <Copy v-else :size="14" :stroke-width="2" aria-hidden="true" />
                </button>
              </div>

              <h2 id="b2b-modal-title" class="b2b-header__heading">
                {{ isSubmitted ? 'Resumo pronto. Agora é só enviar.' : 'Conte o que sua empresa precisa' }}
              </h2>
            </div>

            <button
              type="button"
              class="b2b-close-btn"
              aria-label="Fechar atendimento corporativo"
              @click="closeModal"
            >
              <X :size="20" :stroke-width="2" aria-hidden="true" />
            </button>
          </header>

          <!-- Corpo Rolável (Estritamente 3 tamanhos tipográficos) -->
          <div class="b2b-body">
            <form
              v-if="!isSubmitted"
              id="b2b-briefing-form"
              class="b2b-form"
              novalidate
              @submit.prevent="handleSubmit"
            >
              <div class="b2b-demand-group">
                <span id="b2b-demand-label" class="field-label">Modalidade de atendimento</span>
                <div
                  class="segmented-control b2b-segmented"
                  role="radiogroup"
                  aria-labelledby="b2b-demand-label"
                >
                  <button
                    v-for="option in DEMAND_OPTIONS"
                    :key="option.id"
                    type="button"
                    role="radio"
                    :aria-checked="selectedDemandId === option.id"
                    class="segmented-control__option b2b-segmented__option"
                    :class="{ 'is-active': selectedDemandId === option.id }"
                    @click="selectedDemandId = option.id"
                  >
                    {{ option.label }}
                  </button>
                </div>
                <span class="field-hint">{{ activeDemand.shortHint }}</span>
              </div>

              <div class="b2b-fields-grid">
                <div class="field-group">
                  <label class="field-label" for="b2b-company">Empresa ou evento *</label>
                  <input
                    id="b2b-company"
                    ref="firstInputRef"
                    v-model="form.companyOrEvent"
                    type="text"
                    class="field-input"
                    :class="{ 'field-input--error': errors.companyOrEvent }"
                    placeholder="Nome da empresa ou do evento"
                    autocomplete="organization"
                    @input="errors.companyOrEvent = ''"
                  />
                  <span v-if="errors.companyOrEvent" class="field-error">{{ errors.companyOrEvent }}</span>
                </div>

                <div class="field-group">
                  <label class="field-label" for="b2b-cnpj">CNPJ ou nome do responsável *</label>
                  <input
                    id="b2b-cnpj"
                    :value="form.cnpjOrResponsible"
                    type="text"
                    class="field-input"
                    :class="{ 'field-input--error': errors.cnpjOrResponsible }"
                    placeholder="00.000.000/0001-00 ou nome"
                    @input="handleCnpjOrResponsibleInput"
                  />
                  <span v-if="errors.cnpjOrResponsible" class="field-error">{{ errors.cnpjOrResponsible }}</span>
                </div>

                <div class="field-group">
                  <label class="field-label" for="b2b-city">Cidade ou local *</label>
                  <input
                    id="b2b-city"
                    v-model="form.cityOrLocation"
                    type="text"
                    class="field-input"
                    :class="{ 'field-input--error': errors.cityOrLocation }"
                    placeholder="Ex.: Serra, ES"
                    autocomplete="address-level2"
                    @input="errors.cityOrLocation = ''"
                  />
                  <span v-if="errors.cityOrLocation" class="field-error">{{ errors.cityOrLocation }}</span>
                </div>

                <div class="field-group">
                  <label class="field-label" for="b2b-whatsapp">WhatsApp *</label>
                  <input
                    id="b2b-whatsapp"
                    :value="form.whatsapp"
                    type="tel"
                    inputmode="tel"
                    class="field-input"
                    :class="{ 'field-input--error': errors.whatsapp }"
                    placeholder="(27) 99999-0000"
                    autocomplete="tel"
                    @input="handlePhoneInput"
                  />
                  <span v-if="errors.whatsapp" class="field-error">{{ errors.whatsapp }}</span>
                </div>
              </div>

              <div class="field-group">
                <label class="field-label" for="b2b-summary">O que você precisa? (opcional)</label>
                <textarea
                  id="b2b-summary"
                  v-model="form.summary"
                  rows="2"
                  class="field-input b2b-textarea"
                  :placeholder="activeDemand.placeholderNeed"
                ></textarea>
              </div>
            </form>

            <!-- Resumo Confirmado (Sem caixas aninhadas, separado por hairlines) -->
            <div v-else class="b2b-confirmation">
              <div class="status-banner status-banner--success b2b-protocol-banner">
                <CheckCircle2 :size="20" :stroke-width="2" aria-hidden="true" />
                <div class="b2b-protocol-banner__copy">
                  <h3 class="b2b-protocol-banner__title">Pedido nº {{ protocolCode }}</h3>
                  <p class="b2b-protocol-banner__sub">
                    Envie o resumo abaixo diretamente para nosso time técnico.
                  </p>
                </div>
                <button type="button" class="btn btn--outline btn--sm" @click="copyProtocol">
                  {{ copiedProtocol ? 'Copiado' : 'Copiar' }}
                </button>
              </div>

              <dl class="hairline-list b2b-summary-list">
                <div class="hairline-row b2b-summary-row">
                  <dt>Modalidade</dt>
                  <dd>{{ activeDemand.label }}</dd>
                </div>
                <div class="hairline-row b2b-summary-row">
                  <dt>Empresa ou evento</dt>
                  <dd>{{ form.companyOrEvent }}</dd>
                </div>
                <div class="hairline-row b2b-summary-row">
                  <dt>CNPJ ou responsável</dt>
                  <dd>{{ form.cnpjOrResponsible }}</dd>
                </div>
                <div class="hairline-row b2b-summary-row">
                  <dt>Cidade ou local</dt>
                  <dd>{{ form.cityOrLocation }}</dd>
                </div>
                <div class="hairline-row b2b-summary-row">
                  <dt>WhatsApp</dt>
                  <dd>{{ form.whatsapp }}</dd>
                </div>
                <div v-if="form.summary.trim()" class="hairline-row b2b-summary-row b2b-summary-row--stack">
                  <dt>Necessidade</dt>
                  <dd>{{ form.summary }}</dd>
                </div>
              </dl>

              <a
                class="btn btn--cta btn--block"
                :href="whatsappBriefingHref"
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle :size="18" :stroke-width="2" aria-hidden="true" />
                Enviar pelo WhatsApp
                <ArrowRight :size="17" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
              </a>

              <div class="b2b-confirmation__links">
                <button type="button" class="btn btn--ghost btn--sm" @click="isSubmitted = false">
                  Editar
                </button>
                <button type="button" class="btn btn--ghost btn--sm" @click="handleResetNewBriefing">
                  <RotateCcw :size="15" :stroke-width="2" aria-hidden="true" />
                  Fazer outro pedido
                </button>
              </div>
            </div>
          </div>

          <!-- Rodapé com 1 único CTA primário -->
          <footer v-if="!isSubmitted" class="b2b-footer">
            <button type="submit" form="b2b-briefing-form" class="btn btn--cta">
              Revisar pedido
              <ArrowRight :size="17" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
            </button>
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.b2b-backdrop {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal-backdrop);
  background-color: var(--surface-overlay);
  backdrop-filter: blur(5px);
  display: grid;
  place-items: center;
  padding: var(--space-4);
  overflow-y: auto;
}

.b2b-dialog {
  position: relative;
  z-index: var(--z-modal);
  width: min(100%, 660px);
  max-height: min(92dvh, 780px);
  background-color: var(--surface-primary);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-modal);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.b2b-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-6) var(--space-8);
  background: linear-gradient(135deg, var(--brand-navy-deep) 0%, var(--brand-navy) 100%);
  color: var(--text-inverse);
}

.b2b-header__titles {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.b2b-header__top-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
}

.b2b-header__lockup {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.b2b-header__symbol {
  height: 26px;
  width: auto;
}

.b2b-header__wordmark {
  height: 24px;
  width: auto;
}

.b2b-protocol-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.35rem 0.85rem;
  border-radius: var(--radius-pill);
  background-color: rgba(255, 255, 255, 0.14);
  color: var(--text-inverse);
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  transition: background-color var(--duration-fast) var(--ease-studio);
}

.b2b-protocol-btn:hover {
  background-color: rgba(255, 255, 255, 0.24);
}

.b2b-header__heading {
  font-size: var(--text-heading);
  line-height: var(--leading-heading);
  letter-spacing: var(--tracking-heading);
  color: var(--text-inverse);
}

.b2b-close-btn {
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: var(--radius-pill);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.12);
  color: var(--text-inverse);
  transition: background-color var(--duration-fast) var(--ease-studio);
}

.b2b-close-btn:hover {
  background-color: rgba(255, 255, 255, 0.24);
}

.b2b-body {
  padding: var(--space-6) var(--space-8);
  overflow-y: auto;
  flex: 1;
}

.b2b-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.b2b-demand-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.b2b-segmented {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  width: 100%;
  border-radius: 25px 25px 25px 0;
  background-color: #F1F5F9;
}

.b2b-segmented__option {
  width: 100%;
  padding-inline: 0.75rem;
}

.b2b-form .field-input {
  border-radius: 12px 12px 12px 0;
  border: 1px solid #CBD5E1;
}

.b2b-form .field-input:focus {
  border-color: var(--border-focus);
}

.b2b-form .field-input--error {
  border-color: var(--status-error);
}

.b2b-fields-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
}

.b2b-textarea {
  min-height: 76px;
  resize: vertical;
}

/* Confirmação */
.b2b-confirmation {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.b2b-protocol-banner {
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
}

.b2b-protocol-banner__copy {
  flex: 1;
  min-width: 200px;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.b2b-protocol-banner__title {
  font-family: var(--font-display);
  font-size: var(--text-body);
  font-weight: 700;
  color: var(--brand-navy);
  font-variant-numeric: tabular-nums;
}

.b2b-protocol-banner__sub {
  font-size: var(--text-sm);
  line-height: var(--leading-sm);
  color: var(--text-secondary);
}

.b2b-summary-list {
  margin: 0;
}

.b2b-summary-row {
  display: flex;
  justify-content: space-between;
  gap: var(--space-4);
  padding-block: 0.65rem;
  font-size: var(--text-body);
}

.b2b-summary-row--stack {
  flex-direction: column;
  gap: 0.25rem;
}

.b2b-summary-row dt {
  color: var(--text-muted);
  font-size: var(--text-sm);
  font-weight: 500;
}

.b2b-summary-row dd {
  margin: 0;
  color: var(--text-primary);
  font-size: var(--text-body);
  font-weight: 600;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.b2b-summary-row--stack dd {
  text-align: left;
  font-weight: 400;
  color: var(--text-secondary);
}

.b2b-confirmation__links {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.b2b-footer {
  padding: var(--space-4) var(--space-8);
  background-color: var(--surface-subtle);
  border-top: 1px solid var(--border-line);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-3);
}

.b2b-fade-enter-active,
.b2b-fade-leave-active {
  transition: opacity var(--duration-normal) var(--ease-modal);
}

.b2b-fade-enter-active .b2b-dialog,
.b2b-fade-leave-active .b2b-dialog {
  transition: transform var(--duration-normal) var(--ease-modal);
}

.b2b-fade-enter-from,
.b2b-fade-leave-to {
  opacity: 0;
}

.b2b-fade-enter-from .b2b-dialog,
.b2b-fade-leave-to .b2b-dialog {
  transform: translateY(14px) scale(0.985);
}

@media (max-width: 640px) {
  .b2b-backdrop {
    padding: 0;
    align-items: flex-end;
  }

  .b2b-dialog {
    width: 100%;
    max-height: 95dvh;
    border-radius: 28px 28px 0 0;
  }

  .b2b-header,
  .b2b-body,
  .b2b-footer {
    padding-inline: var(--space-5);
  }

  .b2b-segmented {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    border-radius: var(--radius-md);
  }

  .b2b-fields-grid {
    grid-template-columns: 1fr;
  }

  .b2b-footer .btn {
    width: 100%;
  }
}
</style>
