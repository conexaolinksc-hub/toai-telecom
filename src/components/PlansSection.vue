<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { ArrowRight, Check, Minus } from 'lucide-vue-next'
import {
  RESIDENTIAL_PLANS,
  buildWhatsAppUrl,
  publicAsset,
} from '../data/siteData.js'

const smileArcSrc = publicAsset('brand/smile-arc.svg')

const salesWhatsappHref = buildWhatsAppUrl(
  'Olá! Vim pelo site da Toaí Telecom e quero ajuda para escolher um plano de internet.'
)

const props = defineProps({
  plans: {
    type: Array,
    default: () => RESIDENTIAL_PLANS,
  },
  businessPlans: {
    type: Array,
    default: () => [],
  },
  selectedPlanId: {
    type: String,
    default: '600',
  },
})

const emit = defineEmits(['select-plan', 'open-assistant', 'open-b2b'])

const activeMobilePlanId = ref(props.selectedPlanId || '600')
const residentialGridRef = ref(null)

const normalizedPlans = computed(() =>
  Array.isArray(props.plans) && props.plans.length ? props.plans : RESIDENTIAL_PLANS
)

function getPlanFeatures(plan) {
  const raw = Array.isArray(plan?.features) ? plan.features : []
  return raw.map((item, idx) => {
    if (typeof item === 'string') {
      return {
        key: `feat-${idx}`,
        label: item,
        included: true,
      }
    }
    return {
      key: item.key || `feat-${idx}`,
      label: item.label,
      included: item.included !== false,
    }
  })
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

function handleChooseResidentialPlan(plan) {
  const planId = String(plan.id)
  activeMobilePlanId.value = planId
  emit('select-plan', planId)
  emit('open-assistant', { planId })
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
  <section id="planos" class="section section--secondary plans-section">
    <div class="container">
      <header class="plans-header">
        <h2 class="plans-header__title">Planos para sua casa</h2>
      </header>

      <div class="plans-panel">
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
            <!-- Marca sutil exclusiva no card destaque 600 Mega -->
            <img
              v-if="plan.featured"
              :src="smileArcSrc"
              alt=""
              width="170"
              height="70"
              aria-hidden="true"
              class="plan-column__smile"
            />

            <div class="plan-column__head">
              <span class="plan-column__meta">
                {{ plan.featured ? 'Mais escolhido' : plan.tierLabel }}
              </span>

              <div class="speed-display plan-column__speed">
                <span class="speed-display__number">{{ plan.speedNumber }}</span>
                <span class="speed-display__unit">{{ plan.speedUnit }}</span>
              </div>

              <p class="plan-column__bandwidth">
                {{ plan.downloadMbps }} Mega · Upload {{ plan.uploadMbps }} Mega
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
                  {{
                    plan.ctaLabel ||
                    (plan.featured
                      ? `Assinar ${plan.speedNumber} ${plan.speedUnit}`
                      : `Escolher ${plan.speedNumber} ${plan.speedUnit}`)
                  }}
                </span>
                <ArrowRight :size="17" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>

        <p class="plans-footnote">
          Fibra até dentro de casa e instalação grátis, sujeita à cobertura no endereço.
        </p>
        <p class="plans-help">
          Ficou em dúvida entre dois planos?
          <a :href="salesWhatsappHref" target="_blank" rel="noopener noreferrer">
            Fale com um consultor no WhatsApp
          </a>
        </p>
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
  gap: var(--space-3);
  margin-bottom: clamp(24px, 2.8vw, 34px);
}

.plans-header__title {
  font-size: var(--text-heading);
  line-height: var(--leading-heading);
  letter-spacing: var(--tracking-heading);
  max-width: 24ch;
}

.plans-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.plans-mobile-switch {
  display: none;
}

.plans-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(16px, 2vw, 24px);
  align-items: stretch;
}

.plan-column {
  position: relative;
  min-width: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding: clamp(22px, 2.4vw, 28px);
  border-radius: var(--radius-lg);
  border: 1px solid rgba(4, 25, 132, 0.08);
  background-color: var(--surface-primary);
  box-shadow: var(--shadow-xs);
  transition:
    transform var(--duration-normal) var(--ease-studio),
    box-shadow var(--duration-normal) var(--ease-studio),
    border-color var(--duration-normal) var(--ease-studio);
}

.plan-column--featured {
  background-color: var(--brand-navy);
  border-color: var(--brand-navy);
  color: var(--text-inverse);
  box-shadow: var(--shadow-lg);
}

.plan-column__smile {
  position: absolute;
  top: 18px;
  right: -14px;
  width: 112px;
  height: auto;
  opacity: 0.14;
  filter: brightness(2.1);
  pointer-events: none;
}

.plan-column__head {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.375rem;
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--hairline);
}

.plan-column--featured .plan-column__head {
  border-bottom-color: var(--hairline-inverse);
}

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

.plan-column__speed {
  margin-top: 0.125rem;
}

.plan-column--featured .plan-column__speed {
  color: var(--text-inverse);
}

.plan-column--featured .plan-column__speed .speed-display__unit {
  color: #8DC9FF;
}

.plan-column__bandwidth {
  margin-top: 0.125rem;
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

.plan-column__features {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding-block: var(--space-4);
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

.plan-column__foot {
  position: relative;
  z-index: 1;
  margin-top: auto;
  padding-top: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.plans-footnote {
  margin: var(--space-3) auto 0;
  max-width: 60ch;
  text-align: center;
  font-size: var(--text-sm);
  line-height: 1.5;
  color: var(--text-muted);
}

.plans-help {
  margin: var(--space-1) auto 0;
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
</style>
