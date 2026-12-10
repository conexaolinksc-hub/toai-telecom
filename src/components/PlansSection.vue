<script setup>
import { computed, ref } from 'vue'
import { Search } from 'lucide-vue-next'
import { RESIDENTIAL_PLANS, buildWhatsAppUrl, formatCep } from '../data/siteData.js'

const props = defineProps({
  plans: {
    type: Array,
    default: () => RESIDENTIAL_PLANS,
  },
  selectedPlanId: {
    type: String,
    default: '600',
  },
})

const emit = defineEmits(['select-plan', 'open-assistant'])

const normalizedPlans = computed(() =>
  Array.isArray(props.plans) && props.plans.length ? props.plans : RESIDENTIAL_PLANS
)

const coverageCep = ref('')
const coverageWhatsapp = ref('')
const coverageError = ref('')
const coverageFeedback = ref('')
const cepInputRef = ref(null)
const whatsappInputRef = ref(null)

function formatWhatsapp(value = '') {
  const digits = String(value).replace(/\D/g, '').slice(0, 11)
  if (!digits) return ''
  if (digits.length <= 2) return `(${digits}`
  const ddd = digits.slice(0, 2)
  const rest = digits.slice(2)
  if (digits.length <= 6) return `(${ddd}) ${rest}`
  if (digits.length <= 10) return `(${ddd}) ${rest.slice(0, 4)}-${rest.slice(4)}`
  return `(${ddd}) ${rest.slice(0, 5)}-${rest.slice(5)}`
}

function clearCoverageStatus() {
  if (coverageError.value) coverageError.value = ''
  if (coverageFeedback.value) coverageFeedback.value = ''
}

function handleCepInput(event) {
  const formatted = formatCep(event.target.value)
  coverageCep.value = formatted
  event.target.value = formatted
  clearCoverageStatus()
}

function handleWhatsappInput(event) {
  const formatted = formatWhatsapp(event.target.value)
  coverageWhatsapp.value = formatted
  event.target.value = formatted
  clearCoverageStatus()
}

function handleCoverageSubmit() {
  const cepDigits = coverageCep.value.replace(/\D/g, '')
  const phoneDigits = coverageWhatsapp.value.replace(/\D/g, '')

  if (!cepDigits && !phoneDigits) {
    coverageError.value = 'Informe seu CEP e WhatsApp para consultar a cobertura.'
    cepInputRef.value?.focus()
    return
  }

  if (cepDigits.length < 8) {
    coverageError.value = 'Informe um CEP válido com 8 dígitos.'
    cepInputRef.value?.focus()
    return
  }

  if (phoneDigits.length < 10) {
    coverageError.value = 'Informe seu WhatsApp com DDD.'
    whatsappInputRef.value?.focus()
    return
  }

  coverageError.value = ''
  const message = `Olá! Gostaria de consultar a cobertura da Toaí Telecom na minha região. Meu CEP é ${formatCep(cepDigits)} e meu WhatsApp é ${formatWhatsapp(phoneDigits)}.`
  const whatsappUrl = buildWhatsAppUrl(message)

  if (typeof window !== 'undefined') {
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer')
  }

  coverageFeedback.value = 'Abrindo WhatsApp da Toaí Telecom com seus dados...'
}

function choosePlan(plan) {
  const id = String(plan?.id || '600')
  emit('select-plan', id)
  emit('open-assistant', { planId: id })
}
</script>

<template>
  <section id="planos" class="plans-v2" aria-labelledby="planos-heading">
    <div class="container">
      <div class="plans-v2__header">
        <h2 id="planos-heading" class="plans-v2__heading">
          Qual plano combina <span class="plans-v2__accent">com você?</span>
        </h2>
      </div>

      <div class="plans-v2__grid">
        <article
          v-for="plan in normalizedPlans"
          :key="plan.id"
          class="plan-card-v2"
          :class="{
            'plan-card-v2--featured': plan.featured,
            'is-selected': props.selectedPlanId === plan.id,
          }"
        >
          <p class="plan-card-v2__tier">{{ plan.tierLabel }}</p>

          <div class="plan-card-v2__speed">
            <span class="plan-card-v2__speed-num">{{ plan.speedNumber }}</span>
            <span class="plan-card-v2__speed-unit">{{ plan.speedUnit }}</span>
          </div>

          <p class="plan-card-v2__desc">{{ plan.shortDescription }}</p>

          <div class="plan-card-v2__price-block">
            <p class="plan-card-v2__price-kicker">Por apenas</p>
            <div class="plan-card-v2__price-row">
              <span class="plan-card-v2__price-amount">{{ plan.priceFormatted }}</span>
              <span class="plan-card-v2__price-period">{{ plan.pricePeriod || '/mês' }}</span>
            </div>
          </div>

          <button
            type="button"
            class="btn plan-card-v2__cta"
            :class="plan.featured ? 'btn--mint plan-card-v2__cta--mint' : 'btn--navy'"
            @click="choosePlan(plan)"
          >
            {{ plan.ctaLabel }}
          </button>
        </article>
      </div>

      <div class="coverage-lookup" aria-labelledby="coverage-lookup-heading">
        <h3 id="coverage-lookup-heading" class="coverage-lookup__title">
          Confira se a Toaí <span class="plans-v2__accent">atende sua região</span>
        </h3>
        <p class="coverage-lookup__subtitle">
          Informe seu CEP e WhatsApp para consultar a nossa cobertura.
        </p>

        <form class="coverage-bar" novalidate @submit.prevent="handleCoverageSubmit">
          <label class="sr-only" for="coverage-cep">Digite seu CEP</label>
          <input
            id="coverage-cep"
            ref="cepInputRef"
            :value="coverageCep"
            type="text"
            inputmode="numeric"
            autocomplete="postal-code"
            maxlength="9"
            placeholder="Digite seu CEP..."
            class="coverage-bar__input"
            :aria-invalid="Boolean(coverageError)"
            @input="handleCepInput"
          />

          <span class="coverage-bar__divider" aria-hidden="true"></span>

          <label class="sr-only" for="coverage-whatsapp">Seu WhatsApp</label>
          <input
            id="coverage-whatsapp"
            ref="whatsappInputRef"
            :value="coverageWhatsapp"
            type="tel"
            inputmode="tel"
            autocomplete="tel"
            maxlength="15"
            placeholder="Seu WhatsApp..."
            class="coverage-bar__input coverage-bar__input--phone"
            :aria-invalid="Boolean(coverageError)"
            @input="handleWhatsappInput"
          />

          <button type="submit" class="btn btn--navy coverage-bar__submit">
            <Search :size="17" :stroke-width="2.4" aria-hidden="true" />
            <span>Consultar</span>
          </button>
        </form>

        <p v-if="coverageError" class="coverage-lookup__msg coverage-lookup__msg--error" role="alert">
          {{ coverageError }}
        </p>
        <p
          v-else-if="coverageFeedback"
          class="coverage-lookup__msg coverage-lookup__msg--ok"
          role="status"
        >
          {{ coverageFeedback }}
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.plans-v2 {
  background-color: var(--surface-ice);
  padding-block: clamp(48px, 5vw, 68px) clamp(56px, 5.6vw, 78px);
}

.plans-v2__header {
  margin-bottom: 24px;
}

.plans-v2__heading {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 900;
  font-size: clamp(2rem, 3.47vw, 3.125rem);
  line-height: 1.04;
  letter-spacing: -0.036em;
  color: var(--text-navy);
}

.plans-v2__accent {
  color: var(--brand-accent-blue);
}

.plans-v2__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 15px;
  align-items: stretch;
}

.plan-card-v2 {
  background-color: var(--surface-paper);
  border: 1px solid var(--border-line);
  border-radius: 30px 30px 30px 2px;
  box-shadow: 0 6px 14px rgba(2, 15, 83, 0.04);
  min-height: 340px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  transition:
    transform var(--duration-normal) var(--ease-studio),
    box-shadow var(--duration-normal) var(--ease-studio),
    border-color var(--duration-fast) var(--ease-studio);
}

.plan-card-v2:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
}

.plan-card-v2--featured {
  background: linear-gradient(130deg, #0B2EA1 0%, #020F53 71%);
  border-color: transparent;
  color: var(--text-inverse);
  box-shadow: 0 10px 24px rgba(2, 15, 83, 0.14);
}

.plan-card-v2__tier {
  margin: 0;
  font-family: var(--font-body);
  font-size: 15px;
  font-weight: 700;
  line-height: 1.2;
  color: var(--text-navy);
}

.plan-card-v2--featured .plan-card-v2__tier {
  color: var(--text-inverse);
}

.plan-card-v2__speed {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  font-variant-numeric: tabular-nums lining-nums;
}

.plan-card-v2__speed-num {
  font-family: var(--font-display);
  font-weight: 900;
  font-size: 56px;
  line-height: 1;
  letter-spacing: -0.056em;
  color: var(--text-navy);
}

.plan-card-v2--featured .plan-card-v2__speed-num {
  color: var(--text-inverse);
}

.plan-card-v2__speed-unit {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 18px;
  line-height: 1.2;
  color: #164DAE;
}

.plan-card-v2--featured .plan-card-v2__speed-unit {
  color: #A8D5FF;
}

.plan-card-v2__desc {
  margin: 0;
  flex: 1 0 auto;
  font-family: var(--font-body);
  font-size: 15px;
  font-weight: 400;
  line-height: 1.42;
  color: var(--text-muted);
}

.plan-card-v2--featured .plan-card-v2__desc {
  color: var(--text-inverse-muted);
}

.plan-card-v2__price-block {
  width: 100%;
  padding-top: 14px;
  border-top: 1px solid rgba(120, 147, 187, 0.35);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.plan-card-v2__price-kicker {
  margin: 0;
  font-family: var(--font-body);
  font-size: 14px;
  line-height: 1.2;
  color: var(--text-muted);
}

.plan-card-v2--featured .plan-card-v2__price-kicker {
  color: var(--text-inverse-muted);
}

.plan-card-v2__price-row {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  font-variant-numeric: tabular-nums lining-nums;
}

.plan-card-v2__price-amount {
  font-family: var(--font-display);
  font-weight: 900;
  font-size: 24px;
  line-height: 1.15;
  color: var(--text-navy);
}

.plan-card-v2--featured .plan-card-v2__price-amount {
  color: var(--text-inverse);
}

.plan-card-v2__price-period {
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 400;
  color: var(--text-muted);
}

.plan-card-v2--featured .plan-card-v2__price-period {
  color: var(--text-inverse-muted);
}

.plan-card-v2__cta {
  width: 100%;
  min-height: 48px;
  font-family: var(--font-body);
  font-size: 16px;
  font-weight: 800;
}

.plan-card-v2__cta--mint {
  border-radius: 15px 15px 15px 2px;
}

.coverage-lookup {
  margin-top: clamp(40px, 4.4vw, 56px);
  max-width: 780px;
  margin-inline: auto;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.coverage-lookup__title {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 900;
  font-size: clamp(1.55rem, 2.5vw, 2.15rem);
  line-height: 1.12;
  letter-spacing: -0.03em;
  color: var(--text-navy);
}

.coverage-lookup__subtitle {
  margin: 10px 0 24px;
  font-family: var(--font-body);
  font-size: 16px;
  font-weight: 400;
  line-height: 1.45;
  color: var(--text-muted);
}

.coverage-bar {
  width: 100%;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 1px minmax(0, 1fr) auto;
  align-items: center;
  padding: 8px 8px 8px 22px;
  background-color: var(--surface-paper);
  border: 1px solid var(--border-line);
  border-radius: 22px 22px 22px 2px;
  box-shadow: 0 10px 28px rgba(2, 15, 83, 0.06);
  transition:
    border-color var(--duration-fast) var(--ease-studio),
    box-shadow var(--duration-fast) var(--ease-studio);
}

.coverage-bar:focus-within {
  border-color: var(--brand-blue);
  box-shadow: 0 12px 30px rgba(21, 132, 232, 0.14);
}

.coverage-bar__input {
  width: 100%;
  height: 48px;
  padding: 0 14px 0 4px;
  border: 0;
  background: transparent;
  font-family: var(--font-body);
  font-size: 15.5px;
  font-weight: 500;
  color: var(--text-navy);
  outline: none;
}

.coverage-bar__input--phone {
  padding-left: 18px;
}

.coverage-bar__input::placeholder {
  color: #7C8CA8;
}

.coverage-bar__divider {
  width: 1px;
  height: 26px;
  background-color: var(--border-line);
}

.coverage-bar__submit {
  min-height: 48px;
  padding: 0 22px;
  gap: 8px;
  border-radius: 10px 10px 10px 2px;
  background-color: #041A84;
  color: #FFFFFF;
  font-family: var(--font-body);
  font-size: 16px;
  font-weight: 800;
}

.coverage-bar__submit:hover:not(:disabled) {
  background-color: var(--brand-blue);
}

.coverage-lookup__msg {
  margin: 10px 0 0;
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 600;
}

.coverage-lookup__msg--error {
  color: var(--status-error);
}

.coverage-lookup__msg--ok {
  color: var(--status-success);
}

@media (max-width: 1080px) {
  .plans-v2__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 720px) {
  .coverage-bar {
    grid-template-columns: 1fr;
    padding: 14px;
    gap: 8px;
    border-radius: 20px 20px 20px 2px;
  }

  .coverage-bar__divider {
    width: 100%;
    height: 1px;
  }

  .coverage-bar__input--phone {
    padding-left: 4px;
  }

  .coverage-bar__submit {
    width: 100%;
    margin-top: 4px;
  }
}

@media (max-width: 580px) {
  .plans-v2__grid {
    grid-template-columns: 1fr;
  }

  .plan-card-v2 {
    min-height: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .plan-card-v2 {
    transition: none;
  }

  .plan-card-v2:hover {
    transform: none;
  }
}
</style>
