<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { ArrowRight, Check, Minus } from 'lucide-vue-next'
import {
  BUSINESS_PLANS,
  PLAN_COMPARISON_ROWS,
  RESIDENTIAL_PLANS,
  buildWhatsAppUrl,
} from '../data/siteData.js'

const salesWhatsappHref = buildWhatsAppUrl(
  'Olá! Vim pelo site da Toaí e quero ajuda para escolher um plano de internet.'
)

const props = defineProps({
  plans: {
    type: Array,
    default: () => RESIDENTIAL_PLANS,
  },
  businessPlans: {
    type: Array,
    default: () => BUSINESS_PLANS,
  },
  selectedPlanId: {
    type: String,
    default: '600',
  },
})

const emit = defineEmits(['select-plan', 'open-assistant', 'open-b2b'])

const activeSegment = ref('residential')
const activeMobilePlanId = ref(props.selectedPlanId || '600')
const activeMobileB2bId = ref(props.businessPlans?.[1]?.id || 'b2b-dedicado')

const residentialGridRef = ref(null)
const businessGridRef = ref(null)

const normalizedPlans = computed(() =>
  Array.isArray(props.plans) && props.plans.length ? props.plans : RESIDENTIAL_PLANS
)

const normalizedBusinessPlans = computed(() =>
  Array.isArray(props.businessPlans) && props.businessPlans.length
    ? props.businessPlans
    : BUSINESS_PLANS
)

function getPlanFeatures(plan) {
  const raw = Array.isArray(plan?.features) ? plan.features : []
  return raw.map((item) => ({
    key: item.key,
    label: item.label,
    included: item.included !== false,
  }))
}

function getPlanFeaturesLegacy(plan) {
  const raw = Array.isArray(plan?.features) ? plan.features : []
  if (!raw.length) return []
  const byKey = new Map(raw.map((item) => [item.key, item]))

  return PLAN_COMPARISON_ROWS.map((row, idx) => {
    const match = byKey.get(row.key) || raw[idx]
    if (!match) {
      return {
        key: row.key,
        label: 'Não incluso',
        included: false,
      }
    }
    return {
      key: match.key || row.key,
      label: match.label,
      included: match.included !== false,
    }
  })
}

function getShortB2bTabLabel(plan) {
  if (plan.subject === 'link-dedicado') return 'Link dedicado'
  if (plan.subject === 'eventos') return 'Eventos'
  return `${plan.speedNumber} ${plan.speedUnit}`
}

function getB2bMetaLabel(plan, index) {
  if (plan.tierLabel) return plan.tierLabel
  if (index === 1) return 'IP fixo e SLA'
  if (plan.subject === 'eventos') return 'Por dia ou temporada'
  return 'Lojas, clínicas e escritórios'
}

function scrollTrackToCard(containerEl, index, smooth = true) {
  if (!containerEl || typeof window === 'undefined' || window.innerWidth >= 860) return
  const cards = containerEl.querySelectorAll('[data-plan-card]')
  const target = cards[index]
  if (!target) return

  const targetLeft =
    target.offsetLeft - (containerEl.clientWidth - target.clientWidth) / 2

  containerEl.scrollTo({
    left: Math.max(0, targetLeft),
    behavior: smooth ? 'smooth' : 'auto',
  })
}

function selectMobileResidentialTab(plan, index) {
  activeMobilePlanId.value = String(plan.id)
  emit('select-plan', String(plan.id))
  scrollTrackToCard(residentialGridRef.value, index, true)
}

function selectMobileBusinessTab(plan, index) {
  activeMobileB2bId.value = String(plan.id)
  scrollTrackToCard(businessGridRef.value, index, true)
}

function handleResidentialScroll() {
  const el = residentialGridRef.value
  if (!el || typeof window === 'undefined' || window.innerWidth >= 860) return
  const center = el.scrollLeft + el.clientWidth / 2
  const cards = Array.from(el.querySelectorAll('[data-plan-card]'))
  let closestIdx = 0
  let smallestDist = Infinity

  cards.forEach((card, idx) => {
    const dist = Math.abs(center - (card.offsetLeft + card.clientWidth / 2))
    if (dist < smallestDist) {
      smallestDist = dist
      closestIdx = idx
    }
  })

  const plan = normalizedPlans.value[closestIdx]
  if (plan && String(plan.id) !== activeMobilePlanId.value) {
    activeMobilePlanId.value = String(plan.id)
  }
}

function handleBusinessScroll() {
  const el = businessGridRef.value
  if (!el || typeof window === 'undefined' || window.innerWidth >= 860) return
  const center = el.scrollLeft + el.clientWidth / 2
  const cards = Array.from(el.querySelectorAll('[data-plan-card]'))
  let closestIdx = 0
  let smallestDist = Infinity

  cards.forEach((card, idx) => {
    const dist = Math.abs(center - (card.offsetLeft + card.clientWidth / 2))
    if (dist < smallestDist) {
      smallestDist = dist
      closestIdx = idx
    }
  })

  const plan = normalizedBusinessPlans.value[closestIdx]
  if (plan && String(plan.id) !== activeMobileB2bId.value) {
    activeMobileB2bId.value = String(plan.id)
  }
}

function switchSegment(segment) {
  activeSegment.value = segment
  nextTick(() => {
    if (segment === 'residential') {
      const idx = normalizedPlans.value.findIndex(
        (p) => String(p.id) === activeMobilePlanId.value
      )
      scrollTrackToCard(residentialGridRef.value, idx >= 0 ? idx : 2, false)
    } else {
      const idx = normalizedBusinessPlans.value.findIndex(
        (p) => String(p.id) === activeMobileB2bId.value
      )
      scrollTrackToCard(businessGridRef.value, idx >= 0 ? idx : 1, false)
    }
  })
}

function handleChooseResidentialPlan(plan) {
  const planId = String(plan.id)
  activeMobilePlanId.value = planId
  emit('select-plan', planId)
  emit('open-assistant', { planId })
}

function handleChooseBusinessPlan(plan) {
  emit('open-b2b', {
    subject: plan.subject || 'fibra-empresarial',
    planName: plan.name,
  })
}

watch(
  () => props.selectedPlanId,
  (val) => {
    if (val) {
      activeMobilePlanId.value = String(val)
    }
  }
)

onMounted(() => {
  nextTick(() => {
    const featuredIdx = normalizedPlans.value.findIndex((p) => p.featured)
    const initialIdx = normalizedPlans.value.findIndex(
      (p) => String(p.id) === activeMobilePlanId.value
    )
    const targetIdx = initialIdx >= 0 ? initialIdx : featuredIdx >= 0 ? featuredIdx : 0
    scrollTrackToCard(residentialGridRef.value, targetIdx, false)
  })
})
</script>

<template>
  <section id="planos" class="section section--primary plans-section">
    <div class="container">
      <header class="plans-header">
        <h2 class="plans-header__title brand-smile brand-smile--center">Quanto de internet sua casa precisa?</h2>
      </header>

      <div
        v-show="activeSegment === 'residential'"
        id="panel-plans-residential"
        class="plans-panel"
      >
        <div
          class="segmented-control plans-mobile-switch"
          role="tablist"
          aria-label="Selecionar velocidade residencial"
        >
          <button
            v-for="(plan, index) in normalizedPlans"
            :key="`res-switch-${plan.id}`"
            type="button"
            role="tab"
            :aria-selected="activeMobilePlanId === String(plan.id) ? 'true' : 'false'"
            class="segmented-control__option plans-mobile-switch__option"
            :class="{ 'is-active': activeMobilePlanId === String(plan.id) }"
            @click="selectMobileResidentialTab(plan, index)"
          >
            {{ plan.speedNumber }} {{ plan.speedUnit }}
          </button>
        </div>

        <div
          ref="residentialGridRef"
          class="plans-grid"
          @scroll.passive="handleResidentialScroll"
        >
          <article
            v-for="plan in normalizedPlans"
            :key="plan.id"
            data-plan-card
            class="plan-column card--interactive"
            :class="{ 'plan-column--featured': plan.featured }"
          >
            <img
              v-if="plan.featured"
              src="/brand/smile-arc.svg"
              alt=""
              width="170"
              height="70"
              aria-hidden="true"
              class="plan-column__arc"
            />

            <div class="plan-column__head">
              <span class="plan-column__meta">
                {{ plan.featured ? 'Mais escolhido' : plan.tierLabel }}
              </span>

              <h3 class="plan-column__name">{{ plan.name }}</h3>

              <div class="speed-display plan-column__speed">
                <span class="speed-display__number">{{ plan.speedNumber }}</span>
                <span class="speed-display__unit">{{ plan.speedUnit }}</span>
              </div>

              <p class="plan-column__bandwidth">
                {{ plan.downloadMbps }} Mega pra baixar, {{ plan.uploadMbps }} pra enviar
              </p>
            </div>

            <ul class="plan-column__features" aria-label="Benefícios inclusos">
              <li
                v-for="feat in getPlanFeatures(plan)"
                :key="feat.key"
                class="plan-column__feature"
                :class="{ 'plan-column__feature--muted': !feat.included }"
              >
                <Check
                  v-if="feat.included"
                  :size="16"
                  :stroke-width="2.2"
                  class="plan-column__check"
                  aria-hidden="true"
                />
                <Minus
                  v-else
                  :size="16"
                  :stroke-width="2"
                  class="plan-column__minus"
                  aria-hidden="true"
                />
                <span>{{ feat.label }}</span>
              </li>
            </ul>

            <div class="plan-column__foot">
              <div
                class="price-lockup"
                :class="{ 'price-lockup--inverse': plan.featured }"
              >
                <span class="price-lockup__currency">{{ plan.priceCurrency || 'R$' }}</span>
                <span class="price-lockup__amount">{{ plan.priceAmount }}</span>
                <span class="price-lockup__cents">{{ plan.priceCents }}</span>
                <span class="price-lockup__period">{{ plan.pricePeriod || '/mês' }}</span>
              </div>

              <button
                type="button"
                class="btn btn--block"
                :class="plan.featured ? 'btn--cta' : 'btn--navy'"
                @click="handleChooseResidentialPlan(plan)"
              >
                <span>
                  {{ plan.ctaLabel || `Quero o ${plan.speedNumber} ${plan.speedUnit}` }}
                </span>
                <ArrowRight :size="17" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>

        <p class="plans-footnote">
          Todos os planos têm fibra até dentro de casa, roteador Wi-Fi emprestado e instalação grátis.
          Instalação sujeita à viabilidade técnica e análise de cadastro.
        </p>
        <p class="plans-help">
          Ficou em dúvida entre dois planos?
          <a :href="salesWhatsappHref" target="_blank" rel="noopener noreferrer">
            Um vendedor ajuda você no WhatsApp
          </a>
        </p>
      </div>

      <div
        v-show="activeSegment === 'business'"
        id="panel-plans-business"
        role="tabpanel"
        aria-labelledby="tab-plans-business"
        class="plans-panel"
      >
        <div
          class="segmented-control plans-mobile-switch"
          role="tablist"
          aria-label="Selecionar modalidade empresarial"
        >
          <button
            v-for="(b2bPlan, index) in normalizedBusinessPlans"
            :key="`b2b-switch-${b2bPlan.id}`"
            type="button"
            role="tab"
            :aria-selected="activeMobileB2bId === String(b2bPlan.id) ? 'true' : 'false'"
            class="segmented-control__option plans-mobile-switch__option"
            :class="{ 'is-active': activeMobileB2bId === String(b2bPlan.id) }"
            @click="selectMobileBusinessTab(b2bPlan, index)"
          >
            {{ getShortB2bTabLabel(b2bPlan) }}
          </button>
        </div>

        <div
          ref="businessGridRef"
          class="plans-grid"
          @scroll.passive="handleBusinessScroll"
        >
          <article
            v-for="(b2bPlan, index) in normalizedBusinessPlans"
            :key="b2bPlan.id"
            data-plan-card
            class="plan-column card--interactive"
            :class="{ 'plan-column--featured': index === 1 }"
          >
            <img
              v-if="index === 1"
              src="/brand/smile-arc.svg"
              alt=""
              width="170"
              height="70"
              aria-hidden="true"
              class="plan-column__arc"
            />

            <div class="plan-column__head">
              <span class="plan-column__meta">
                {{ getB2bMetaLabel(b2bPlan, index) }}
              </span>

              <h3 class="plan-column__name">{{ b2bPlan.name }}</h3>

              <div class="speed-display plan-column__speed">
                <span class="speed-display__number">{{ b2bPlan.speedNumber }}</span>
                <span class="speed-display__unit">{{ b2bPlan.speedUnit }}</span>
              </div>

              <p class="plan-column__bandwidth">{{ b2bPlan.shortDescription }}</p>
            </div>

            <ul class="plan-column__features" aria-label="Diferenciais corporativos">
              <li
                v-for="(item, hIdx) in b2bPlan.highlights"
                :key="`${b2bPlan.id}-${hIdx}`"
                class="plan-column__feature"
              >
                <Check
                  :size="16"
                  :stroke-width="2.2"
                  class="plan-column__check"
                  aria-hidden="true"
                />
                <span>{{ item }}</span>
              </li>
            </ul>

            <div class="plan-column__foot">
              <strong
                class="plan-column__b2b-price"
                :class="{ 'plan-column__b2b-price--inverse': index === 1 }"
              >
                {{ b2bPlan.priceLabel }}
              </strong>

              <button
                type="button"
                class="btn btn--block"
                :class="index === 1 ? 'btn--cta' : 'btn--navy'"
                @click="handleChooseBusinessPlan(b2bPlan)"
              >
                <span>{{ b2bPlan.ctaLabel || 'Solicitar proposta PJ' }}</span>
                <ArrowRight :size="17" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.plans-section {
  overflow-x: clip;
}

.plans-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: var(--space-5);
  margin-bottom: clamp(40px, 5vw, 60px);
}

.plans-header__title {
  font-size: var(--text-heading);
  line-height: var(--leading-heading);
  letter-spacing: var(--tracking-heading);
  max-width: 22ch;
}

.plans-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.plans-mobile-switch {
  display: none;
}

/* 3 Colunas Arquiteturais Limpas (Zero Card-in-Card, Zero Bordas Cinzas) */
.plans-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(20px, 2.4vw, 28px);
  align-items: stretch;
}

.plan-column {
  position: relative;
  min-width: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding: var(--space-8);
  border-radius: var(--radius-lg);
  border: 0;
  background-color: var(--surface-secondary);
  transition:
    transform var(--duration-normal) var(--ease-studio),
    box-shadow var(--duration-normal) var(--ease-studio);
}

/* Destaque por Color-Blocking Profundo (#041984) */
.plan-column--featured {
  background-color: var(--brand-navy);
  color: var(--text-inverse);
  box-shadow: var(--shadow-lg);
}

.plan-column__arc {
  position: absolute;
  top: 18px;
  right: -18px;
  width: 124px;
  height: auto;
  opacity: 0.22;
  filter: brightness(2.1);
  pointer-events: none;
}

.plan-column__head {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-2);
  padding-bottom: var(--space-5);
  border-bottom: 1px solid var(--hairline);
}

.plan-column--featured .plan-column__head {
  border-bottom-color: var(--hairline-inverse);
}

/* Hierarquia tipográfica pura (Zero cápsula ou badge decorativo) */
.plan-column__meta {
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: 600;
  line-height: var(--leading-sm);
  color: var(--text-muted);
}

.plan-column--featured .plan-column__meta {
  color: #8DC9FF;
}

/* H3 diferenciado por família/peso/cor mantendo --text-body (16px) */
.plan-column__name {
  font-family: var(--font-display);
  font-size: var(--text-body);
  font-weight: 700;
  line-height: var(--leading-tight);
  color: var(--brand-navy);
}

.plan-column--featured .plan-column__name {
  color: var(--text-inverse);
}

.plan-column__speed {
  margin-top: var(--space-2);
}

.plan-column--featured .plan-column__speed {
  color: var(--text-inverse);
}

.plan-column--featured .plan-column__speed .speed-display__unit {
  color: #8DC9FF;
}

.plan-column__bandwidth {
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: 500;
  line-height: var(--leading-sm);
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
}

.plan-column--featured .plan-column__bandwidth {
  color: var(--text-inverse-muted);
}

/* Lista de Benefícios em Escala Única --text-body (16px) */
.plan-column__features {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding-block: var(--space-5);
  border-bottom: 1px solid var(--hairline);
}

.plan-column--featured .plan-column__features {
  border-bottom-color: var(--hairline-inverse);
}

.plan-column__feature {
  display: flex;
  align-items: flex-start;
  gap: 0.625rem;
  font-family: var(--font-body);
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: var(--text-primary);
}

.plan-column--featured .plan-column__feature {
  color: var(--text-inverse);
}

.plan-column__feature--muted {
  color: var(--text-disabled);
}

.plan-column__check {
  margin-top: 0.25rem;
  flex-shrink: 0;
  color: var(--brand-blue);
}

.plan-column--featured .plan-column__check {
  color: #8DC9FF;
}

.plan-column__minus {
  margin-top: 0.25rem;
  flex-shrink: 0;
  color: var(--text-disabled);
}

/* Rodapé Alinhado na Base */
.plan-column__foot {
  position: relative;
  z-index: 1;
  margin-top: auto;
  padding-top: var(--space-5);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.plan-column__b2b-price {
  font-family: var(--font-display);
  font-size: var(--text-body);
  font-weight: 700;
  line-height: var(--leading-body);
  color: var(--brand-navy);
}

.plan-column__b2b-price--inverse {
  color: var(--text-inverse);
}

@media (max-width: 859px) {
  .plans-mobile-switch {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    width: 100%;
  }

  .plans-mobile-switch__option {
    padding-inline: 0.5rem;
    text-align: center;
  }

  .plans-grid {
    display: flex;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    gap: var(--space-4);
    padding-bottom: var(--space-2);
    width: 100%;
    max-width: 100%;
  }

  .plans-grid::-webkit-scrollbar {
    display: none;
  }

  .plan-column {
    flex: 0 0 88%;
    max-width: 340px;
    scroll-snap-align: center;
    padding: var(--space-6);
  }
}

.plans-footnote {
  margin: var(--space-6) auto 0;
  max-width: 68ch;
  text-align: center;
  font-size: var(--text-sm);
  line-height: 1.5;
  color: var(--text-muted);
}

.plans-help {
  margin: var(--space-3) auto 0;
  text-align: center;
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.plans-help a {
  font-weight: 700;
  color: var(--brand-navy);
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
