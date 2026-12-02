<script setup>
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  Radio,
  RotateCcw,
  Server,
  ShieldCheck,
  X,
} from 'lucide-vue-next'
import { BUSINESS_SOLUTIONS, CHANNELS, buildWhatsAppUrl } from '../data/siteData.js'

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
    label: 'Link Dedicado',
    shortHint: 'Banda simétrica 1:1, IP fixo e SLA em contrato',
    placeholderNeed: 'Ex.: Link dedicado 200 Mbps com bloco IP fixo...',
    icon: Server,
  },
  {
    id: 'fibra-empresarial',
    label: 'Fibra Empresarial',
    shortHint: 'Planos CNPJ para lojas, clínicas e escritórios',
    placeholderNeed: 'Ex.: Fibra 600 Mega para escritório com 18 colaboradores...',
    icon: Building2,
  },
  {
    id: 'evento',
    label: 'Cobertura para Evento',
    shortHint: 'Link temporário para feiras, shows e lives',
    placeholderNeed: 'Ex.: Evento de 3 dias em Serra/ES com transmissão e PIX...',
    icon: Radio,
  },
]

function mapSubjectToDemand(subject = '') {
  const clean = String(subject).toLowerCase().trim()
  if (clean.includes('dedicado')) return 'link-dedicado'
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
    lines.push(`Empresa / Evento: ${form.companyOrEvent.trim()}`)
  }
  if (form.cnpjOrResponsible.trim()) {
    lines.push(`CNPJ / Responsável: ${form.cnpjOrResponsible.trim()}`)
  }
  if (form.cityOrLocation.trim()) {
    lines.push(`Cidade / Local: ${form.cityOrLocation.trim()}`)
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
          <!-- Cabeçalho Institucional Navy com Marca Limpa -->
          <header class="b2b-header">
            <div class="b2b-header__titles">
              <div class="b2b-header__top-row">
                <div class="b2b-header__brand">
                  <img
                    src="/brand/symbol-smile-white.svg"
                    alt=""
                    aria-hidden="true"
                    width="22"
                    height="25"
                  />
                  <span class="eyebrow eyebrow--inverse">EMPRESAS &amp; EVENTOS</span>
                </div>

                <button
                  type="button"
                  class="b2b-protocol-chip"
                  :title="`Copiar protocolo ${protocolCode}`"
                  @click="copyProtocol"
                >
                  <span>{{ protocolCode }}</span>
                  <Check v-if="copiedProtocol" :size="14" :stroke-width="2.2" aria-hidden="true" />
                  <Copy v-else :size="14" :stroke-width="2" aria-hidden="true" />
                </button>
              </div>

              <h2 id="b2b-modal-title" class="heading-editorial b2b-header__heading">
                <template v-if="isSubmitted">
                  Briefing corporativo <strong>pronto para envio</strong>
                </template>
                <template v-else>
                  Atendimento consultivo <strong>para o seu projeto</strong>
                </template>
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

          <!-- Corpo Rolável -->
          <div class="b2b-body">
            <form
              v-if="!isSubmitted"
              id="b2b-briefing-form"
              class="b2b-form"
              novalidate
              @submit.prevent="handleSubmit"
            >
              <!-- Seleção Rápida em Pílulas -->
              <fieldset class="b2b-demand-group">
                <legend class="field-label">Qual solução você busca?</legend>
                <div class="b2b-demand-grid">
                  <button
                    v-for="option in DEMAND_OPTIONS"
                    :key="option.id"
                    type="button"
                    class="b2b-demand-pill"
                    :class="{ 'b2b-demand-pill--active': selectedDemandId === option.id }"
                    :aria-pressed="selectedDemandId === option.id"
                    @click="selectedDemandId = option.id"
                  >
                    <component :is="option.icon" :size="17" :stroke-width="2" aria-hidden="true" />
                    <span>{{ option.label }}</span>
                  </button>
                </div>
                <span class="field-hint">{{ activeDemand.shortHint }}</span>
              </fieldset>

              <!-- 5 Campos Enxutos (16px sem zoom iOS) -->
              <div class="b2b-fields-grid">
                <div class="field-group">
                  <label class="field-label" for="b2b-company">Empresa / Evento *</label>
                  <input
                    id="b2b-company"
                    ref="firstInputRef"
                    v-model="form.companyOrEvent"
                    type="text"
                    class="field-input"
                    :class="{ 'field-input--error': errors.companyOrEvent }"
                    placeholder="Nome da empresa ou evento"
                    autocomplete="organization"
                    @input="errors.companyOrEvent = ''"
                  />
                  <span v-if="errors.companyOrEvent" class="field-error">{{ errors.companyOrEvent }}</span>
                </div>

                <div class="field-group">
                  <label class="field-label" for="b2b-cnpj">CNPJ ou Responsável *</label>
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
                  <label class="field-label" for="b2b-city">Cidade / Local *</label>
                  <input
                    id="b2b-city"
                    v-model="form.cityOrLocation"
                    type="text"
                    class="field-input"
                    :class="{ 'field-input--error': errors.cityOrLocation }"
                    placeholder="Ex.: Serra - ES, Vitória..."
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
                <label class="field-label" for="b2b-summary">Necessidade resumida</label>
                <textarea
                  id="b2b-summary"
                  v-model="form.summary"
                  rows="2"
                  class="field-input b2b-textarea"
                  :placeholder="activeDemand.placeholderNeed"
                ></textarea>
              </div>
            </form>

            <!-- Confirmação com Protocolo TOAI-CORP-... -->
            <div v-else class="b2b-confirmation">
              <div class="b2b-protocol-box">
                <div class="b2b-protocol-box__left">
                  <span class="icon-box icon-box--success" aria-hidden="true">
                    <CheckCircle2 :size="22" :stroke-width="2" />
                  </span>
                  <div>
                    <span class="b2b-protocol-box__eyebrow">PROTOCOLO CORPORATIVO ATIVO</span>
                    <strong class="b2b-protocol-box__code">{{ protocolCode }}</strong>
                  </div>
                </div>
                <button type="button" class="btn btn--outline btn--sm" @click="copyProtocol">
                  <Check v-if="copiedProtocol" :size="15" :stroke-width="2.2" aria-hidden="true" />
                  <Copy v-else :size="15" :stroke-width="2" aria-hidden="true" />
                  {{ copiedProtocol ? 'Copiado' : 'Copiar' }}
                </button>
              </div>

              <dl class="hairline-list b2b-summary-list">
                <div class="hairline-row b2b-summary-row">
                  <dt>Demanda</dt>
                  <dd>{{ activeDemand.label }}</dd>
                </div>
                <div class="hairline-row b2b-summary-row">
                  <dt>Empresa / Evento</dt>
                  <dd>{{ form.companyOrEvent }}</dd>
                </div>
                <div class="hairline-row b2b-summary-row">
                  <dt>CNPJ / Responsável</dt>
                  <dd>{{ form.cnpjOrResponsible }}</dd>
                </div>
                <div class="hairline-row b2b-summary-row">
                  <dt>Cidade / Local</dt>
                  <dd>{{ form.cityOrLocation }}</dd>
                </div>
                <div class="hairline-row b2b-summary-row">
                  <dt>WhatsApp</dt>
                  <dd>{{ form.whatsapp }}</dd>
                </div>
                <div v-if="form.summary.trim()" class="hairline-row b2b-summary-row b2b-summary-row--stack">
                  <dt>Resumo</dt>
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
                Enviar briefing ao WhatsApp Corporativo
                <ArrowRight :size="17" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
              </a>

              <div class="b2b-confirmation__links">
                <button type="button" class="btn btn--ghost btn--sm" @click="isSubmitted = false">
                  Editar informações
                </button>
                <button type="button" class="btn btn--ghost btn--sm" @click="handleResetNewBriefing">
                  <RotateCcw :size="15" :stroke-width="2" aria-hidden="true" />
                  Nova solicitação
                </button>
              </div>
            </div>
          </div>

          <!-- Rodapé Pill -->
          <footer v-if="!isSubmitted" class="b2b-footer">
            <div class="b2b-footer__trust">
              <ShieldCheck :size="16" :stroke-width="2" aria-hidden="true" />
              <span>Engenharia PJ · {{ props.channels.whatsappDisplay }}</span>
            </div>

            <div class="b2b-footer__actions">
              <a
                class="btn btn--outline btn--sm"
                :href="whatsappBriefingHref"
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp direto
              </a>
              <button type="submit" form="b2b-briefing-form" class="btn btn--cta">
                Gerar briefing corporativo
                <ArrowRight :size="17" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
              </button>
            </div>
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
  gap: var(--space-2);
}

.b2b-header__top-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
}

.b2b-header__brand {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.b2b-protocol-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.3rem 0.75rem;
  border-radius: var(--radius-pill);
  background-color: rgba(255, 255, 255, 0.14);
  color: var(--text-inverse);
  font-family: var(--font-display);
  font-size: var(--text-xs);
  font-weight: 600;
  transition: background-color var(--duration-fast) ease;
}

.b2b-protocol-chip:hover {
  background-color: rgba(255, 255, 255, 0.24);
}

.b2b-header__heading {
  font-size: clamp(1.35rem, 2.2vw, 1.7rem);
  color: var(--text-inverse);
  line-height: 1.2;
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
  transition: background-color var(--duration-fast) ease;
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
  margin: 0;
  padding: 0;
  border: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.b2b-demand-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-2);
  margin-top: 0.25rem;
}

.b2b-demand-pill {
  min-height: 48px;
  padding: 0.5rem 0.875rem;
  border-radius: var(--radius-pill);
  background-color: var(--surface-secondary);
  color: var(--text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  font-family: var(--font-body);
  font-size: 0.8125rem;
  font-weight: 600;
  text-align: center;
  transition:
    background-color var(--duration-fast) ease,
    color var(--duration-fast) ease,
    box-shadow var(--duration-fast) ease;
}

.b2b-demand-pill:hover {
  background-color: var(--surface-tint);
  color: var(--brand-navy);
}

.b2b-demand-pill--active {
  background-color: var(--brand-navy);
  color: var(--text-inverse);
  box-shadow: var(--shadow-xs);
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

.b2b-protocol-box {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
  border-radius: 22px;
  background-color: var(--status-success-bg);
}

.b2b-protocol-box__left {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.b2b-protocol-box__eyebrow {
  display: block;
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: var(--tracking-eyebrow);
  color: var(--status-success);
}

.b2b-protocol-box__code {
  display: block;
  font-family: var(--font-display);
  font-size: var(--text-lg);
  font-weight: 700;
  color: var(--brand-navy);
}

.b2b-summary-list {
  margin: 0;
}

.b2b-summary-row {
  display: flex;
  justify-content: space-between;
  gap: var(--space-4);
  padding-block: 0.6rem;
  font-size: var(--text-sm);
}

.b2b-summary-row--stack {
  flex-direction: column;
  gap: 0.25rem;
}

.b2b-summary-row dt {
  color: var(--text-muted);
  font-weight: 500;
}

.b2b-summary-row dd {
  margin: 0;
  color: var(--text-primary);
  font-weight: 600;
  text-align: right;
}

.b2b-summary-row--stack dd {
  text-align: left;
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
  background-color: var(--surface-secondary);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.b2b-footer__trust {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--text-muted);
}

.b2b-footer__actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-left: auto;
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

  .b2b-demand-grid,
  .b2b-fields-grid {
    grid-template-columns: 1fr;
  }

  .b2b-footer__trust {
    width: 100%;
  }

  .b2b-footer__actions {
    width: 100%;
    flex-direction: column-reverse;
  }

  .b2b-footer__actions .btn {
    width: 100%;
  }
}
</style>
