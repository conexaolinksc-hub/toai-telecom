<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ArrowRight, Check, Minus } from 'lucide-vue-next'
import { usePointerGlow } from '../composables/usePointerGlow.js'
import {
  BUSINESS_PLANS,
  RESIDENTIAL_PLANS,
  buildWhatsAppUrl,
  publicAsset,
} from '../data/siteData.js'

const smileArcSrc = publicAsset('brand/smile-arc.svg')

const salesWhatsappHref = buildWhatsAppUrl(
  'Olá! Vim pelo site da Toaí Telecom e quero ajuda para escolher um plano de internet.'
)

const b2bWhatsappHref = buildWhatsAppUrl(
  'Olá! Vim pelo site da Toaí Telecom e gostaria de montar uma proposta para minha empresa.'
)

const FALLBACK_BUSINESS_PLANS = [
  {
    id: 'b2b-empresas',
    name: 'Internet para empresas',
    tierLabel: 'Comércios e escritórios',
    subject: 'fibra-empresarial',
    featured: false,
    priceLabel: 'Plano personalizado',
    subLabel: 'Sob consulta',
    highlights: [
      'Wi-Fi bem distribuído para sua equipe',
      'Atendimento técnico prioritário',
      'Nota fiscal no CNPJ',
    ],
    ctaLabel: 'Falar com consultor',
  },
  {
    id: 'b2b-dedicado',
    name: 'Link dedicado',
    tierLabel: 'Mais procurado',
    subject: 'link-dedicado',
    featured: true,
    priceLabel: 'Projeto sob medida',
    subLabel: 'Personalizado para sua empresa',
    highlights: [
      'Conexão exclusiva sem divisão de banda',
      'IP fixo para servidores, VPN e câmeras',
      'SLA em contrato e suporte prioritário',
    ],
    ctaLabel: 'Solicitar proposta',
  },
  {
    id: 'b2b-eventos',
    name: 'Eventos',
    tierLabel: 'Feiras, shows e lives',
    subject: 'eventos',
    featured: false,
    priceLabel: 'Por diária ou período',
    subLabel: 'Sob consulta',
    highlights: [
      'Internet temporária no local do evento',
      'Rede dedicada para vendas, Pix e lives',
      'Acompanhamento técnico dedicado',
    ],
    ctaLabel: 'Cotar meu evento',
  },
]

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
const activeMobileB2bId = ref('b2b-dedicado')

const residentialGridRef = ref(null)
const businessGridRef = ref(null)
const segmentToggleRef = ref(null)
const residentialTabRef = ref(null)
const businessTabRef = ref(null)
const segmentThumbStyle = ref({
  width: '0px',
  transform: 'translateX(0px)',
})
const thumbReady = ref(false)

const {
  onPointerMove: handleCardGlowMove,
  onPointerLeave: handleCardGlowLeave,
} = usePointerGlow()

function updateSegmentThumb() {
  const activeEl =
    activeSegment.value === 'residential'
      ? residentialTabRef.value
      : businessTabRef.value
  if (!activeEl) return
  const width = activeEl.offsetWidth
  const left = activeEl.offsetLeft
  if (!width) return

  segmentThumbStyle.value = {
    width: `${width}px`,
    transform: `translateX(${left}px)`,
  }
  thumbReady.value = true
}

const normalizedPlans = computed(() =>
  Array.isArray(props.plans) && props.plans.length ? props.plans : RESIDENTIAL_PLANS
)

const normalizedBusinessPlans = computed(() => {
  const raw =
    Array.isArray(props.businessPlans) && props.businessPlans.length
      ? props.businessPlans
      : Array.isArray(BUSINESS_PLANS) && BUSINESS_PLANS.length
        ? BUSINESS_PLANS
        : FALLBACK_BUSINESS_PLANS

  const hasExplicitFeatured = raw.some((item) => Boolean(item?.featured))

  return raw.map((item, idx) => {
    const idStr = String(item?.id || `b2b-${idx}`)
    const subjectStr = String(item?.subject || 'fibra-empresarial')
    const isFeatured = hasExplicitFeatured
      ? Boolean(item?.featured)
      : idStr.includes('dedicado') || subjectStr.includes('dedicado')

    return {
      ...item,
      id: idStr,
      subject: subjectStr,
      featured: isFeatured,
      tierLabel: item?.tierLabel || (isFeatured ? 'Mais procurado' : 'Sob consulta'),
      priceLabel:
        item?.priceLabel || (isFeatured ? 'Projeto sob medida' : 'Plano personalizado'),
      subLabel:
        item?.subLabel ||
        (isFeatured ? 'Personalizado para sua empresa' : 'Sob consulta'),
      highlights: Array.isArray(item?.highlights) ? item.highlights : [],
      ctaLabel:
        item?.ctaLabel || (isFeatured ? 'Solicitar proposta' : 'Falar com consultor'),
    }
  })
})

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

function getMobileB2bLabel(plan) {
  if (plan?.shortName) return plan.shortName
  if (plan?.mobileLabel) return plan.mobileLabel
  const key = `${plan?.id || ''} ${plan?.name || ''}`.toLowerCase()
  if (key.includes('dedicado')) return 'Link dedicado'
  if (key.includes('evento')) return 'Eventos'
  return 'Empresas'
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

function syncActiveTrackPosition(smooth = false) {
  if (activeSegment.value === 'residential') {
    const idx = normalizedPlans.value.findIndex(
      (p) => String(p.id) === activeMobilePlanId.value
    )
    const fallbackIdx = normalizedPlans.value.findIndex((p) => p.featured)
    scrollTrackToCard(
      residentialGridRef.value,
      idx >= 0 ? idx : fallbackIdx >= 0 ? fallbackIdx : 0,
      smooth
    )
  } else {
    const featuredB2b = normalizedBusinessPlans.value.find((p) => p.featured)
    if (
      featuredB2b &&
      !normalizedBusinessPlans.value.some((p) => p.id === activeMobileB2bId.value)
    ) {
      activeMobileB2bId.value = featuredB2b.id
    }
    const idx = normalizedBusinessPlans.value.findIndex(
      (p) => p.id === activeMobileB2bId.value
    )
    const fallbackIdx = normalizedBusinessPlans.value.findIndex((p) => p.featured)
    scrollTrackToCard(
      businessGridRef.value,
      idx >= 0 ? idx : fallbackIdx >= 0 ? fallbackIdx : 0,
      smooth
    )
  }
}

function setSegment(segment) {
  if (activeSegment.value === segment) return
  activeSegment.value = segment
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

function handleChooseResidentialPlan(plan) {
  const planId = String(plan.id)
  activeMobilePlanId.value = planId
  emit('select-plan', planId)
  emit('open-assistant', { planId })
}

function handleChooseBusinessPlan(plan) {
  activeMobileB2bId.value = String(plan.id)
  emit('open-b2b', { subject: plan.subject || 'fibra-empresarial' })
}

watch(
  () => props.selectedPlanId,
  (val) => {
    if (val) {
      activeMobilePlanId.value = String(val)
    }
  }
)

watch(activeSegment, () => {
  nextTick(updateSegmentThumb)
})

onMounted(() => {
  const featuredB2b = normalizedBusinessPlans.value.find((p) => p.featured)
  if (featuredB2b) {
    activeMobileB2bId.value = featuredB2b.id
  }

  nextTick(() => {
    updateSegmentThumb()
    const featuredIdx = normalizedPlans.value.findIndex((p) => p.featured)
    const initialIdx = normalizedPlans.value.findIndex(
      (p) => String(p.id) === activeMobilePlanId.value
    )
    const targetIdx = initialIdx >= 0 ? initialIdx : featuredIdx >= 0 ? featuredIdx : 0
    scrollTrackToCard(residentialGridRef.value, targetIdx, false)
  })

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      nextTick(updateSegmentThumb)
    })
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', updateSegmentThumb, { passive: true })
  }
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', updateSegmentThumb)
  }
})
</script>

<template>
  <section id="planos" class="section section--secondary plans-section">
    <div class="container">
      <header class="plans-header">
        <h2 class="plans-header__title">Escolha o plano perfeito:</h2>

        <!-- Seletor pílula segmentado centralizado: Para sua casa | Para sua empresa -->
        <div
          ref="segmentToggleRef"
          class="segmented-control plans-segment-toggle"
          :class="{ 'has-thumb': thumbReady }"
          role="tablist"
          aria-label="Tipo de plano"
        >
          <span
            v-if="thumbReady"
            class="plans-segment-toggle__thumb"
            :style="segmentThumbStyle"
            aria-hidden="true"
          ></span>
          <button
            id="tab-plans-residential"
            ref="residentialTabRef"
            type="button"
            role="tab"
            :aria-selected="activeSegment === 'residential' ? 'true' : 'false'"
            aria-controls="panel-plans-residential"
            class="segmented-control__option plans-segment-toggle__option"
            :class="{ 'is-active': activeSegment === 'residential' }"
            @click="setSegment('residential')"
          >
            Para sua casa
          </button>
          <button
            id="tab-plans-business"
            ref="businessTabRef"
            type="button"
            role="tab"
            :aria-selected="activeSegment === 'business' ? 'true' : 'false'"
            aria-controls="panel-plans-business"
            class="segmented-control__option plans-segment-toggle__option"
            :class="{ 'is-active': activeSegment === 'business' }"
            @click="setSegment('business')"
          >
            Para sua empresa
          </button>
        </div>
      </header>

      <Transition
        name="plans-switch"
        mode="out-in"
        @enter="() => syncActiveTrackPosition(false)"
      >
        <!-- Painel 1: Para sua casa -->
        <div
          v-if="activeSegment === 'residential'"
          id="panel-plans-residential"
          key="residential"
          role="tabpanel"
          aria-labelledby="tab-plans-residential"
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
              v-for="(plan, idx) in normalizedPlans"
              :key="plan.id"
              v-reveal="idx * 75"
              data-plan-card
              class="plan-column"
              :class="{ 'plan-column--featured': plan.featured }"
              @pointermove="plan.featured ? handleCardGlowMove($event) : undefined"
              @pointerleave="plan.featured ? handleCardGlowLeave($event) : undefined"
            >
              <span v-if="plan.featured" class="plan-column__glow" aria-hidden="true"></span>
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

        <p class="plans-help">
          <a :href="salesWhatsappHref" target="_blank" rel="noopener noreferrer">
            Fale com um consultor no WhatsApp
          </a>
        </p>
      </div>

        <!-- Painel 2: Para sua empresa -->
        <div
          v-else
          id="panel-plans-business"
          key="business"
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
              v-for="(plan, index) in normalizedBusinessPlans"
              :key="`b2b-switch-${plan.id}`"
              type="button"
              role="tab"
              :aria-selected="activeMobileB2bId === String(plan.id) ? 'true' : 'false'"
              class="segmented-control__option plans-mobile-switch__option"
              :class="{ 'is-active': activeMobileB2bId === String(plan.id) }"
              @click="selectMobileBusinessTab(plan, index)"
            >
              {{ getMobileB2bLabel(plan) }}
            </button>
          </div>

          <div
            ref="businessGridRef"
            class="plans-grid plans-grid--b2b"
            @scroll.passive="handleBusinessScroll"
          >
            <article
              v-for="(plan, idx) in normalizedBusinessPlans"
              :key="plan.id"
              v-reveal="idx * 75"
              data-plan-card
              class="plan-column"
              :class="{ 'plan-column--featured': plan.featured }"
              @pointermove="plan.featured ? handleCardGlowMove($event) : undefined"
              @pointerleave="plan.featured ? handleCardGlowLeave($event) : undefined"
            >
              <span v-if="plan.featured" class="plan-column__glow" aria-hidden="true"></span>
              <!-- Marca sutil exclusiva no card destaque Link dedicado -->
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
                {{ plan.tierLabel }}
              </span>

              <h3 class="plan-column__b2b-title">
                {{ plan.name }}
              </h3>
            </div>

            <ul class="plan-column__features" aria-label="Benefícios empresariais">
              <li
                v-for="(highlight, idx) in plan.highlights"
                :key="`${plan.id}-hl-${idx}`"
                class="plan-column__feature"
              >
                <Check
                  :size="16"
                  :stroke-width="2.2"
                  class="plan-column__check"
                  aria-hidden="true"
                />
                <span>{{ highlight }}</span>
              </li>
            </ul>

            <div class="plan-column__foot">
              <div class="plan-column__b2b-pricing">
                <span class="plan-column__b2b-price">{{ plan.priceLabel }}</span>
                <span class="plan-column__b2b-sub">{{ plan.subLabel }}</span>
              </div>

              <button
                type="button"
                class="btn btn--block"
                :class="plan.featured ? 'btn--cta' : 'btn--navy'"
                @click="handleChooseBusinessPlan(plan)"
              >
                <span>{{ plan.ctaLabel }}</span>
                <ArrowRight :size="17" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>

        <p class="plans-footnote">
          Planos personalizados conforme o tamanho da sua empresa. Fale com nossa equipe para montar sua proposta.
        </p>
        <p class="plans-help">
          Prefere falar direto pelo WhatsApp?
          <a :href="b2bWhatsappHref" target="_blank" rel="noopener noreferrer">
            Chame um consultor corporativo
          </a>
        </p>
        </div>
      </Transition>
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
  margin-bottom: clamp(24px, 2.8vw, 34px);
}

.plans-header__title {
  font-size: var(--text-heading);
  line-height: var(--leading-heading);
  letter-spacing: var(--tracking-heading);
  max-width: 36ch;
  text-wrap: balance;
}

/* Pílula segmentada principal: Para sua casa | Para sua empresa */
.plans-segment-toggle {
  position: relative;
  padding: 5px;
  gap: 4px;
  border-radius: var(--radius-pill);
  background-color: #E7EDF8;
  border: 1px solid rgba(4, 25, 132, 0.06);
}

.plans-segment-toggle__thumb {
  position: absolute;
  top: 5px;
  bottom: 5px;
  left: 0;
  z-index: 0;
  border-radius: var(--radius-pill);
  background-color: var(--surface-primary);
  box-shadow: 0 3px 10px rgba(4, 25, 132, 0.08);
  pointer-events: none;
  transition:
    transform 240ms var(--ease-studio),
    width 240ms var(--ease-studio);
}

.plans-segment-toggle__option {
  position: relative;
  z-index: 1;
  min-height: 46px;
  padding: 0.625rem 1.5rem;
  font-size: var(--text-body);
  font-weight: 600;
  color: var(--text-secondary);
}

.plans-segment-toggle__option.is-active,
.plans-segment-toggle__option[aria-selected='true'] {
  background-color: var(--surface-primary);
  color: var(--brand-navy);
  font-weight: 700;
  box-shadow: 0 3px 10px rgba(4, 25, 132, 0.08);
}

.plans-segment-toggle.has-thumb .plans-segment-toggle__option.is-active,
.plans-segment-toggle.has-thumb .plans-segment-toggle__option[aria-selected='true'] {
  background-color: transparent;
  box-shadow: none;
}

.plans-switch-enter-active,
.plans-switch-leave-active {
  transition:
    opacity 180ms var(--ease-studio),
    transform 180ms var(--ease-studio);
}

.plans-switch-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.plans-switch-leave-to {
  opacity: 0;
  transform: translateY(-6px);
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

@media (min-width: 860px) {
  .plans-grid {
    grid-template-rows: auto 1fr auto;
  }

  .plan-column {
    display: grid;
    grid-row: span 3;
    grid-template-rows: subgrid;
    gap: 0;
  }
}

.plan-column {
  position: relative;
  min-width: 0;
  overflow: hidden;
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

.plan-column.reveal-item {
  transition:
    opacity 460ms var(--ease-studio) var(--reveal-delay, 0ms),
    transform 460ms var(--ease-studio) var(--reveal-delay, 0ms),
    box-shadow var(--duration-normal) var(--ease-studio),
    border-color var(--duration-normal) var(--ease-studio);
}

.plan-column:hover {
  transform: translateY(-5px);
  border-color: rgba(21, 132, 232, 0.34);
  box-shadow: var(--shadow-md);
}

.plan-column:hover :deep(.btn__arrow) {
  transform: translateX(3px);
}

.plan-column:hover :deep(.btn:hover .btn__arrow) {
  transform: translateX(5px);
}

.plan-column--featured {
  background-color: var(--brand-navy);
  border-color: var(--brand-navy);
  color: var(--text-inverse);
  box-shadow: var(--shadow-lg);
}

.plan-column--featured:hover {
  border-color: rgba(141, 201, 255, 0.38);
  box-shadow: 0 24px 56px rgba(4, 25, 132, 0.28);
}

.plan-column__glow {
  position: absolute;
  inset: 0;
  z-index: 0;
  background: radial-gradient(
    circle 280px at var(--mx, 50%) var(--my, 20%),
    rgba(21, 132, 232, 0.24),
    transparent 72%
  );
  opacity: calc(var(--glow-active, 0) * 1);
  transition: opacity 260ms var(--ease-studio);
  pointer-events: none;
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
  transition:
    transform 360ms var(--ease-studio),
    opacity 240ms var(--ease-studio);
}

.plan-column--featured:hover .plan-column__smile {
  transform: translate(-4px, -2px) rotate(5deg);
  opacity: 0.24;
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

.plan-column__b2b-title {
  margin: 0.125rem 0 0;
  font-family: var(--font-display);
  font-size: var(--text-heading);
  font-weight: 700;
  line-height: var(--leading-heading);
  letter-spacing: var(--tracking-heading);
  color: var(--brand-navy);
}

.plan-column--featured .plan-column__b2b-title {
  color: var(--text-inverse);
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
  padding-top: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.plan-column__b2b-pricing {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.125rem;
}

.plan-column__b2b-price {
  font-family: var(--font-display);
  font-size: var(--text-body);
  font-weight: 700;
  line-height: var(--leading-tight);
  color: var(--brand-navy);
}

.plan-column--featured .plan-column__b2b-price {
  color: var(--text-inverse);
}

.plan-column__b2b-sub {
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: 500;
  line-height: var(--leading-sm);
  color: var(--text-muted);
}

.plan-column--featured .plan-column__b2b-sub {
  color: var(--text-inverse-muted);
}

.plans-footnote {
  margin: var(--space-3) auto 0;
  max-width: 64ch;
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
    display: flex;
    flex-direction: column;
    flex: 0 0 88%;
    max-width: 340px;
    scroll-snap-align: center;
    padding: var(--space-6);
  }

  .plan-column__foot {
    margin-top: auto;
  }
}

@media (max-width: 480px) {
  .plans-segment-toggle {
    width: 100%;
    max-width: 360px;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .plans-segment-toggle__option {
    min-height: 44px;
    padding: 0.5rem 0.75rem;
    font-size: var(--text-sm);
    text-align: center;
  }
}
</style>
