<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import {
  ArrowRight,
  Building2,
  Check,
  Home,
  Minus,
} from 'lucide-vue-next'
import {
  BUSINESS_PLANS,
  PLAN_COMPARISON_ROWS,
  RESIDENTIAL_PLANS,
} from '../data/siteData.js'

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
  if (plan.subject === 'link-dedicado') return 'Link Dedicado'
  if (plan.subject === 'eventos') return 'Eventos'
  return `${plan.speedNumber} ${plan.speedUnit}`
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
      <!-- Cabeçalho Editorial + Toggle Pílula Instantâneo -->
      <header class="plans-header">
        <span class="eyebrow">NOSSOS PLANOS FIBRA</span>

        <h2 class="heading-editorial plans-header__title">
          Escolha a <strong>velocidade ideal</strong> para você
        </h2>

        <div class="plans-segment" role="tablist" aria-label="Segmento de planos">
          <button
            id="tab-plans-residential"
            type="button"
            role="tab"
            :aria-selected="activeSegment === 'residential' ? 'true' : 'false'"
            aria-controls="panel-plans-residential"
            class="plans-segment__btn"
            :class="{ 'plans-segment__btn--active': activeSegment === 'residential' }"
            @click="switchSegment('residential')"
          >
            <Home :size="16" :stroke-width="2" aria-hidden="true" />
            <span>Para sua casa</span>
          </button>

          <button
            id="tab-plans-business"
            type="button"
            role="tab"
            :aria-selected="activeSegment === 'business' ? 'true' : 'false'"
            aria-controls="panel-plans-business"
            class="plans-segment__btn"
            :class="{ 'plans-segment__btn--active': activeSegment === 'business' }"
            @click="switchSegment('business')"
          >
            <Building2 :size="16" :stroke-width="2" aria-hidden="true" />
            <span>Para sua empresa</span>
          </button>
        </div>
      </header>

      <!-- ABA 1: PARA SUA CASA -->
      <div
        v-show="activeSegment === 'residential'"
        id="panel-plans-residential"
        role="tabpanel"
        aria-labelledby="tab-plans-residential"
        class="plans-panel"
      >
        <!-- Seletores rápidos Mobile (< 860px) -->
        <div class="plans-mobile-pills" aria-label="Seleção rápida de velocidade">
          <button
            v-for="(plan, index) in normalizedPlans"
            :key="`pill-${plan.id}`"
            type="button"
            class="plans-mobile-pills__btn"
            :class="{
              'plans-mobile-pills__btn--active': activeMobilePlanId === String(plan.id),
            }"
            @click="selectMobileResidentialTab(plan, index)"
          >
            <span>{{ plan.speedNumber }} {{ plan.speedUnit }}</span>
          </button>
        </div>

        <!-- 3 Cards Leves Sem Borda Cinza (~470px altura) com Ilha Branca de Velocidade -->
        <div
          ref="residentialGridRef"
          class="plans-grid"
          @scroll.passive="handleResidentialScroll"
        >
          <article
            v-for="plan in normalizedPlans"
            :key="plan.id"
            data-plan-card
            class="plan-card card--interactive"
            :class="{ 'plan-card--featured card--popout': plan.featured }"
          >
            <!-- Badge Pop-out no Topo do 600 Mega -->
            <span v-if="plan.featured" class="badge badge--featured plan-card__popbadge">
              {{ plan.badge || 'Mais escolhido' }}
            </span>

            <!-- Ilha Branca de Velocidade (Estilo 3D Telecom) -->
            <div class="plan-island">
              <img
                v-if="plan.featured"
                src="/brand/smile-arc.svg"
                alt=""
                width="160"
                height="58"
                aria-hidden="true"
                class="plan-island__smile"
              />

              <span class="plan-island__kicker">
                {{ plan.featured ? 'Performance máxima' : plan.tierLabel }}
              </span>

              <div class="speed-display plan-island__speed">
                <span class="speed-display__number">{{ plan.speedNumber }}</span>
                <span class="speed-display__unit">{{ plan.speedUnit }}</span>
              </div>

              <p class="plan-island__bandwidth">
                {{ plan.downloadMbps }} Mbps download · {{ plan.uploadMbps }} Mbps upload
              </p>
            </div>

            <!-- Apenas 4 Itens Curtos (Zero Repetição!) -->
            <ul class="plan-features" aria-label="Benefícios do plano">
              <li
                v-for="feat in getPlanFeatures(plan)"
                :key="feat.key"
                class="plan-features__item"
                :class="{ 'plan-features__item--muted': !feat.included }"
              >
                <span class="plan-features__icon" aria-hidden="true">
                  <Check v-if="feat.included" :size="15" :stroke-width="2.4" />
                  <Minus v-else :size="15" :stroke-width="2" />
                </span>
                <span>{{ feat.label }}</span>
              </li>
            </ul>

            <!-- Preço Decomposto + Hierarquia Estrita de Botão (1 único laranja na seção) -->
            <div class="plan-footer">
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
                  {{
                    plan.featured
                      ? `Assinar ${plan.speedNumber} ${plan.speedUnit}`
                      : `Escolher ${plan.speedNumber} ${plan.speedUnit}`
                  }}
                </span>
                <ArrowRight :size="17" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>
      </div>

      <!-- ABA 2: PARA SUA EMPRESA -->
      <div
        v-show="activeSegment === 'business'"
        id="panel-plans-business"
        role="tabpanel"
        aria-labelledby="tab-plans-business"
        class="plans-panel"
      >
        <div class="plans-mobile-pills" aria-label="Seleção rápida empresarial">
          <button
            v-for="(b2bPlan, index) in normalizedBusinessPlans"
            :key="`b2b-pill-${b2bPlan.id}`"
            type="button"
            class="plans-mobile-pills__btn"
            :class="{
              'plans-mobile-pills__btn--active': activeMobileB2bId === String(b2bPlan.id),
            }"
            @click="selectMobileBusinessTab(b2bPlan, index)"
          >
            <span>{{ getShortB2bTabLabel(b2bPlan) }}</span>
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
            class="plan-card card--interactive"
            :class="{ 'plan-card--featured card--popout': index === 1 }"
          >
            <span v-if="index === 1" class="badge badge--featured plan-card__popbadge">
              {{ b2bPlan.badge }}
            </span>

            <div class="plan-island">
              <img
                v-if="index === 1"
                src="/brand/smile-arc.svg"
                alt=""
                width="160"
                height="58"
                aria-hidden="true"
                class="plan-island__smile"
              />

              <span class="plan-island__kicker">
                {{ index === 1 ? 'Missão crítica' : b2bPlan.badge }}
              </span>

              <div class="speed-display plan-island__speed">
                <span class="speed-display__number">{{ b2bPlan.speedNumber }}</span>
                <span class="speed-display__unit">{{ b2bPlan.speedUnit }}</span>
              </div>

              <p class="plan-island__bandwidth">{{ b2bPlan.name }}</p>
            </div>

            <ul class="plan-features" aria-label="Diferenciais corporativos">
              <li
                v-for="(item, hIdx) in b2bPlan.highlights"
                :key="`${b2bPlan.id}-${hIdx}`"
                class="plan-features__item"
              >
                <span class="plan-features__icon" aria-hidden="true">
                  <Check :size="15" :stroke-width="2.4" />
                </span>
                <span>{{ item }}</span>
              </li>
            </ul>

            <div class="plan-footer">
              <strong
                class="plan-b2b-price"
                :class="{ 'plan-b2b-price--inverse': index === 1 }"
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
  padding-top: clamp(56px, 6vw, 88px);
  padding-bottom: var(--section-space);
  overflow-x: clip;
}

/* Cabeçalho Editorial */
.plans-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: var(--space-4);
  margin-bottom: clamp(36px, 4.5vw, 56px);
}

.plans-header__title {
  max-width: 18ch;
}

/* Toggle Pílula Tonal (Zero borda cinza) */
.plans-segment {
  margin-top: var(--space-1);
  display: inline-grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.25rem;
  padding: 0.3125rem;
  border-radius: var(--radius-pill);
  background-color: var(--surface-secondary);
  max-width: 100%;
}

.plans-segment__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-height: 44px;
  padding: 0.5rem 1.375rem;
  border-radius: var(--radius-pill);
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--text-secondary);
  white-space: nowrap;
  transition:
    background-color var(--duration-normal) var(--ease-studio),
    color var(--duration-normal) var(--ease-studio),
    box-shadow var(--duration-normal) var(--ease-studio);
}

.plans-segment__btn:hover:not(.plans-segment__btn--active) {
  color: var(--brand-navy);
}

.plans-segment__btn--active {
  background-color: var(--brand-navy);
  color: var(--text-inverse);
  box-shadow: 0 6px 18px rgba(4, 25, 132, 0.18);
}

.plans-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.plans-mobile-pills {
  display: none;
}

/* Grade de 3 Cards Compactos (~460–500px) */
.plans-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(20px, 2.4vw, 28px);
  align-items: stretch;
  padding-top: 16px; /* respiro para o badge pop-out superior */
}

.plan-card {
  position: relative;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding: 1.125rem;
  border-radius: 32px;
  border: 0;
  background-color: var(--surface-secondary);
  transition:
    transform var(--duration-normal) var(--ease-studio),
    box-shadow var(--duration-normal) var(--ease-studio);
}

/* Protagonismo Autoral no 600 Mega (#041984 + Ilha Branca + Pop-out Badge) */
.plan-card--featured {
  background: linear-gradient(165deg, #041984 0%, #020F53 100%);
  color: var(--text-inverse);
  box-shadow: 0 22px 52px rgba(2, 15, 83, 0.18);
}

.plan-card__popbadge {
  position: absolute;
  top: -14px;
  left: 26px;
  z-index: 3;
  box-shadow: 0 8px 20px rgba(21, 132, 232, 0.34);
}

/* Ilha Branca de Velocidade (Estilo 3D Telecom) */
.plan-island {
  position: relative;
  overflow: hidden;
  padding: 1.25rem 1.375rem;
  border-radius: 22px;
  background-color: var(--surface-primary);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.375rem;
}

.plan-island__smile {
  position: absolute;
  right: -14px;
  top: 10px;
  width: 104px;
  height: auto;
  opacity: 0.16;
  pointer-events: none;
}

.plan-island__kicker {
  font-family: var(--font-body);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.plan-card--featured .plan-island__kicker {
  color: var(--brand-blue);
}

.plan-island__speed {
  margin-top: 0.125rem;
}

.plan-island__bandwidth {
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
}

/* 4 Benefícios Curtos Sem Caixinhas */
.plan-features {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  padding-inline: 0.5rem;
}

.plan-features__item {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  font-size: 0.9375rem;
  line-height: 1.35;
  color: var(--text-primary);
}

.plan-card--featured .plan-features__item {
  color: rgba(255, 255, 255, 0.92);
}

.plan-features__item--muted {
  color: var(--text-disabled);
}

.plan-features__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  flex-shrink: 0;
  border-radius: var(--radius-pill);
  background-color: var(--surface-tint);
  color: var(--brand-blue);
}

.plan-card--featured .plan-features__icon {
  background-color: rgba(255, 255, 255, 0.14);
  color: var(--brand-blue-soft);
}

/* Rodapé: Preço Decomposto + Pill CTA */
.plan-footer {
  margin-top: auto;
  padding: 0.25rem 0.5rem 0.25rem;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.plan-b2b-price {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: 700;
  color: var(--brand-navy);
  line-height: 1.2;
}

.plan-b2b-price--inverse {
  color: var(--text-inverse);
}

/* Mobile (< 860px): Pílulas Tonalizadas + Carrossel Scroll-Snap sem cortes */
@media (max-width: 859px) {
  .plans-segment {
    width: 100%;
    max-width: 380px;
  }

  .plans-segment__btn {
    padding-inline: 0.875rem;
    font-size: var(--text-xs);
  }

  .plans-mobile-pills {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.5rem;
    width: 100%;
  }

  .plans-mobile-pills__btn {
    min-height: 46px;
    padding: 0.5rem;
    border-radius: var(--radius-pill);
    background-color: var(--surface-secondary);
    font-family: var(--font-display);
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--text-secondary);
    transition:
      background-color var(--duration-fast) var(--ease-studio),
      color var(--duration-fast) var(--ease-studio);
  }

  .plans-mobile-pills__btn--active {
    background-color: var(--brand-navy);
    color: var(--text-inverse);
  }

  .plans-grid {
    display: flex;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    gap: var(--space-4);
    padding-top: 18px;
    padding-bottom: var(--space-3);
    width: 100%;
    max-width: 100%;
  }

  .plans-grid::-webkit-scrollbar {
    display: none;
  }

  .plan-card {
    flex: 0 0 86%;
    max-width: 332px;
    scroll-snap-align: center;
  }
}
</style>
