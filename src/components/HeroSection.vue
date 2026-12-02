<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  SearchCheck,
} from 'lucide-vue-next'
import { ORIGIN_STORY, RESIDENTIAL_PLANS, formatCep } from '../data/siteData.js'

const props = defineProps({
  featuredPlan: {
    type: Object,
    default: () => RESIDENTIAL_PLANS[2],
  },
  initialCep: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['open-assistant'])

const activePlan = computed(() => props.featuredPlan || RESIDENTIAL_PLANS[2])
const founders = computed(() => ORIGIN_STORY.founders || [])

const cepInput = ref(formatCep(props.initialCep || ''))
const activeSlide = ref(0)
const isPaused = ref(false)
let autoplayTimer = null

const slides = [
  { id: 'campanha-600', number: '01', label: 'Campanha Fibra 600 Mega' },
  { id: 'sinergia-04-01', number: '02', label: 'Sinergia 04 para 01' },
]

watch(
  () => props.initialCep,
  (val) => {
    if (typeof val === 'string') {
      const formatted = formatCep(val)
      if (formatted !== cepInput.value) {
        cepInput.value = formatted
      }
    }
  }
)

function goToSlide(index) {
  activeSlide.value = index
  restartAutoplay()
}

function startAutoplay() {
  stopAutoplay()
  if (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  ) {
    return
  }
  autoplayTimer = window.setInterval(() => {
    if (!isPaused.value) {
      activeSlide.value = (activeSlide.value + 1) % slides.length
    }
  }, 6800)
}

function stopAutoplay() {
  if (autoplayTimer) {
    window.clearInterval(autoplayTimer)
    autoplayTimer = null
  }
}

function restartAutoplay() {
  startAutoplay()
}

function handleCepInput(event) {
  const formatted = formatCep(event.target.value)
  cepInput.value = formatted
  if (event.target.value !== formatted) {
    event.target.value = formatted
  }
}

function handleConsultCoverage() {
  const formattedCep = formatCep(cepInput.value)
  cepInput.value = formattedCep
  emit('open-assistant', {
    cep: formattedCep,
    planId: activePlan.value?.id || '600',
  })
}

function handleSubscribeFeatured() {
  emit('open-assistant', {
    cep: formatCep(cepInput.value),
    planId: activePlan.value?.id || '600',
  })
}

function handleResumeProtocol() {
  emit('open-assistant', {
    resumeMode: true,
  })
}

onMounted(() => {
  startAutoplay()
})

onBeforeUnmount(() => {
  stopAutoplay()
})
</script>

<template>
  <section id="inicio" class="hero-stage">
    <div class="container">
      <!-- Banner Principal Emoldurado sobre Palco Branco -->
      <div
        class="hero-banner"
        role="region"
        aria-roledescription="carrossel"
        aria-label="Destaques Toaí Telecom"
        @mouseenter="isPaused = true"
        @mouseleave="isPaused = false"
        @focusin="isPaused = true"
        @focusout="isPaused = false"
      >
        <div class="hero-slides">
          <!-- SLIDE 01: Campanha Fibra 600 Mega + Embaixadora 4K sobre Arcos Toaí -->
          <article
            class="hero-slide hero-slide--campaign"
            :class="{ 'hero-slide--active': activeSlide === 0 }"
            :aria-hidden="activeSlide === 0 ? 'false' : 'true'"
          >
            <div class="hero-slide__copy">
              <span class="hero-pill">100% FIBRA ÓPTICA</span>

              <h1 class="heading-editorial hero-slide__title">
                Fibra ultrarrápida para a
                <strong class="hero-keyword">
                  casa inteira.
                  <svg
                    viewBox="0 0 240 18"
                    fill="none"
                    aria-hidden="true"
                    class="hero-keyword__smile"
                  >
                    <path
                      d="M6 5C68 15 172 15 234 5"
                      stroke="#5EB5FF"
                      stroke-width="4.5"
                      stroke-linecap="round"
                    />
                  </svg>
                </strong>
              </h1>

              <p class="hero-slide__lead">
                Estabilidade todo dia, Wi-Fi incluso e suporte humano local.
              </p>

              <button
                type="button"
                class="hero-offer-capsule"
                :tabindex="activeSlide === 0 ? 0 : -1"
                @click="handleSubscribeFeatured"
              >
                <span class="hero-offer-capsule__speed">
                  ATÉ {{ activePlan.speedNumber }} {{ activePlan.speedUnit?.toUpperCase() || 'MEGA' }}
                </span>
                <span class="hero-offer-capsule__sep" aria-hidden="true">·</span>
                <span class="hero-offer-capsule__price">
                  {{ activePlan.priceFormatted || 'R$ 99,90' }}{{ activePlan.pricePeriod || '/mês' }}
                </span>
                <span class="hero-offer-capsule__icon" aria-hidden="true">
                  <ArrowUpRight :size="16" :stroke-width="2.2" />
                </span>
              </button>
            </div>

            <!-- Composição Escultural: Arcos do Sorriso Toaí + Embaixadora 4K em Alfa -->
            <div class="hero-slide__artwork">
              <div class="hero-arcs" aria-hidden="true">
                <span class="hero-arcs__glow"></span>
                <img
                  src="/brand/smile-arc.svg"
                  alt=""
                  width="160"
                  height="58"
                  class="hero-arcs__svg hero-arcs__svg--outer"
                />
                <img
                  src="/brand/smile-arc.svg"
                  alt=""
                  width="160"
                  height="58"
                  class="hero-arcs__svg hero-arcs__svg--mid"
                />
                <img
                  src="/brand/smile-arc.svg"
                  alt=""
                  width="160"
                  height="58"
                  class="hero-arcs__svg hero-arcs__svg--inner"
                />
              </div>

              <img
                src="/images/embaixadora-hero.webp"
                alt="Embaixadora Toaí Telecom"
                width="808"
                height="1260"
                fetchpriority="high"
                decoding="async"
                class="hero-ambassador"
              />
            </div>
          </article>

          <!-- SLIDE 02: Sinergia 04 -> 01 (União das 4 Operadoras Capixabas) -->
          <article
            class="hero-slide hero-slide--synergy"
            :class="{ 'hero-slide--active': activeSlide === 1 }"
            :aria-hidden="activeSlide === 1 ? 'false' : 'true'"
          >
            <div class="hero-slide__copy">
              <span class="hero-pill">SINERGIA: 04 → 01</span>

              <h2 class="heading-editorial hero-slide__title">
                Quatro histórias locais.
                <strong class="hero-keyword">
                  Uma só rede fibra.
                  <svg
                    viewBox="0 0 240 18"
                    fill="none"
                    aria-hidden="true"
                    class="hero-keyword__smile"
                  >
                    <path
                      d="M6 5C68 15 172 15 234 5"
                      stroke="#5EB5FF"
                      stroke-width="4.5"
                      stroke-linecap="round"
                    />
                  </svg>
                </strong>
              </h2>

              <p class="hero-slide__lead">
                NV7, Conect Mais, Conexão Link e WVN Fibra unidas na Toaí.
              </p>

              <div class="hero-slide__actions">
                <a
                  href="#solucoes"
                  class="btn btn--inverse"
                  :tabindex="activeSlide === 1 ? 0 : -1"
                >
                  <span>Conhecer a união</span>
                  <ArrowUpRight :size="18" :stroke-width="2" class="btn__arrow-diag" aria-hidden="true" />
                </a>
              </div>
            </div>

            <!-- Grafismo Monumental Símbolo Sorriso + 4 Logos Oficiais -->
            <div class="hero-synergy-art">
              <img
                src="/brand/symbol-smile-white.svg"
                alt=""
                width="205"
                height="230"
                aria-hidden="true"
                class="hero-synergy-art__watermark"
              />

              <div class="hero-synergy-art__panel">
                <div class="hero-synergy-art__code">
                  <span class="hero-synergy-art__num">04</span>
                  <ArrowRight :size="24" :stroke-width="2.2" aria-hidden="true" />
                  <span class="hero-synergy-art__num hero-synergy-art__num--accent">01</span>
                </div>

                <div class="hero-synergy-art__founders">
                  <div
                    v-for="founder in founders"
                    :key="founder.id"
                    class="hero-synergy-pill"
                  >
                    <img
                      :src="founder.logo"
                      :alt="founder.name"
                      loading="eager"
                      decoding="async"
                    />
                  </div>
                </div>
              </div>
            </div>
          </article>
        </div>

        <!-- Controles discretos 01 / 02 -->
        <div class="hero-controls" role="tablist" aria-label="Selecionar destaque">
          <button
            v-for="(slide, index) in slides"
            :key="slide.id"
            type="button"
            role="tab"
            :aria-selected="activeSlide === index ? 'true' : 'false'"
            :aria-label="`Slide ${slide.number}: ${slide.label}`"
            class="hero-controls__btn"
            :class="{ 'hero-controls__btn--active': activeSlide === index }"
            @click="goToSlide(index)"
          >
            <span class="hero-controls__num">{{ slide.number }}</span>
            <span class="hero-controls__bar" aria-hidden="true"></span>
          </button>
        </div>
      </div>

      <!-- Barra Flutuante de Cobertura CEP (Ponte entre Banner e Planos — único CTA laranja da dobra) -->
      <div class="hero-cep-bridge">
        <form class="hero-cep-form" novalidate @submit.prevent="handleConsultCoverage">
          <div class="hero-cep-form__field">
            <label for="hero-cep-input" class="sr-only">
              Digite seu CEP para consultar cobertura
            </label>
            <span class="hero-cep-form__pin" aria-hidden="true">
              <MapPin :size="20" :stroke-width="2" />
            </span>
            <input
              id="hero-cep-input"
              :value="cepInput"
              type="text"
              inputmode="numeric"
              autocomplete="postal-code"
              maxlength="9"
              placeholder="Digite seu CEP (00000-000)"
              class="hero-cep-form__input"
              @input="handleCepInput"
            />
          </div>

          <button type="submit" class="btn btn--cta hero-cep-form__submit">
            <span>Consultar cobertura</span>
            <ArrowRight :size="18" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
          </button>
        </form>

        <div class="hero-resume-strip">
          <button type="button" class="hero-resume-link" @click="handleResumeProtocol">
            <SearchCheck :size="15" :stroke-width="2" aria-hidden="true" />
            <span>Já iniciou um pedido? <strong>Retomar com protocolo</strong></span>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero-stage {
  position: relative;
  background-color: var(--surface-primary);
  padding-top: clamp(8px, 1.4vw, 18px);
  padding-bottom: clamp(16px, 2.5vw, 32px);
}

/* Moldura Monumental do Banner */
.hero-banner {
  position: relative;
  width: 100%;
  border-radius: var(--radius-banner);
  overflow: hidden;
  background-color: #03146B;
  box-shadow: 0 24px 60px rgba(2, 15, 83, 0.14);
}

.hero-slides {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
}

.hero-slide {
  grid-area: 1 / 1;
  position: relative;
  min-height: clamp(490px, 55vh, 556px);
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
  align-items: center;
  padding: clamp(36px, 4.5vw, 60px) clamp(28px, 4.8vw, 68px) clamp(56px, 5.5vw, 72px);
  color: var(--text-inverse);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  z-index: 1;
  transition:
    opacity 460ms var(--ease-studio),
    visibility 460ms var(--ease-studio);
}

.hero-slide--active {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  z-index: 2;
}

/* Fundos luminosos autorais (NADA de parede escura opaca) */
.hero-slide--campaign {
  background:
    radial-gradient(
      circle at 76% 45%,
      rgba(182, 224, 255, 0.46) 0%,
      rgba(21, 132, 232, 0.38) 32%,
      rgba(7, 44, 166, 0) 66%
    ),
    linear-gradient(116deg, #03146B 0%, #072CA6 52%, #1584E8 100%);
}

.hero-slide--synergy {
  background:
    radial-gradient(
      circle at 78% 48%,
      rgba(141, 201, 255, 0.34) 0%,
      rgba(21, 132, 232, 0.26) 36%,
      transparent 68%
    ),
    linear-gradient(120deg, #020F53 0%, #041984 52%, #1068C8 100%);
}

/* Coluna Esquerda Editorial */
.hero-slide__copy {
  position: relative;
  z-index: 3;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-4);
  max-width: 590px;
}

.hero-pill {
  display: inline-flex;
  align-items: center;
  padding: 0.4375rem 0.9375rem;
  border-radius: var(--radius-pill);
  background-color: rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  font-family: var(--font-body);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: var(--tracking-eyebrow);
  text-transform: uppercase;
  color: var(--text-inverse);
}

.hero-slide__title {
  color: var(--text-inverse);
  font-family: var(--font-display);
  font-size: clamp(2.25rem, 4.3vw, 3.85rem);
  font-weight: 400;
  line-height: 1.06;
  letter-spacing: -0.025em;
}

.hero-keyword {
  position: relative;
  display: inline-block;
  font-weight: 700;
  color: var(--text-inverse);
  padding-bottom: 0.16em;
}

.hero-keyword__smile {
  position: absolute;
  left: 0;
  bottom: -0.16em;
  width: 100%;
  height: 0.24em;
  overflow: visible;
  pointer-events: none;
}

.hero-slide__lead {
  font-size: clamp(1rem, 1.35vw, 1.1875rem);
  line-height: 1.48;
  color: rgba(255, 255, 255, 0.86);
  max-width: 44ch;
  margin-top: var(--space-1);
}

.hero-slide__actions {
  margin-top: var(--space-2);
}

/* Cápsula compacta clicável ATÉ 600 MEGA · R$ 99,90/mês */
.hero-offer-capsule {
  margin-top: var(--space-2);
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.625rem;
  min-height: 50px;
  padding: 0.4375rem 0.5rem 0.4375rem 1.125rem;
  border-radius: var(--radius-pill);
  background-color: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.28);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: var(--text-inverse);
  transition:
    background-color var(--duration-normal) var(--ease-studio),
    transform var(--duration-normal) var(--ease-studio),
    border-color var(--duration-normal) var(--ease-studio);
}

.hero-offer-capsule:hover {
  background-color: rgba(255, 255, 255, 0.24);
  border-color: rgba(255, 255, 255, 0.48);
  transform: translateY(-2px);
}

.hero-offer-capsule__speed {
  font-family: var(--font-display);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.05em;
  color: var(--brand-blue-soft);
}

.hero-offer-capsule__sep {
  color: rgba(255, 255, 255, 0.45);
}

.hero-offer-capsule__price {
  font-family: var(--font-display);
  font-size: var(--text-base);
  font-weight: 700;
  color: var(--text-inverse);
}

.hero-offer-capsule__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-pill);
  background-color: var(--surface-primary);
  color: var(--brand-navy);
  transition: transform var(--duration-normal) var(--ease-studio);
}

.hero-offer-capsule:hover .hero-offer-capsule__icon {
  transform: rotate(45deg);
}

/* Coluna Direita Slide 01: Arcos do Sorriso + Embaixadora Ancorada na Base */
.hero-slide__artwork {
  position: absolute;
  top: 0;
  right: clamp(16px, 4vw, 64px);
  bottom: 0;
  width: min(47%, 540px);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  pointer-events: none;
  z-index: 2;
}

.hero-arcs {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-arcs__glow {
  position: absolute;
  width: 420px;
  height: 420px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(255, 255, 255, 0.34) 0%,
    rgba(141, 201, 255, 0.2) 42%,
    transparent 72%
  );
}

.hero-arcs__svg {
  position: absolute;
  height: auto;
  filter: brightness(2.2);
}

.hero-arcs__svg--outer {
  width: 112%;
  max-width: none;
  bottom: 8%;
  opacity: 0.18;
  transform: rotate(-8deg);
}

.hero-arcs__svg--mid {
  width: 88%;
  max-width: none;
  bottom: 18%;
  opacity: 0.3;
  transform: rotate(-6deg);
}

.hero-arcs__svg--inner {
  width: 64%;
  max-width: none;
  bottom: 29%;
  opacity: 0.45;
  transform: rotate(-4deg);
}

.hero-ambassador {
  position: relative;
  z-index: 2;
  height: clamp(430px, 51vh, 512px);
  width: auto;
  max-width: none;
  object-fit: contain;
  object-position: bottom center;
  filter: drop-shadow(0 18px 36px rgba(2, 15, 83, 0.28));
}

/* Coluna Direita Slide 02: Sinergia 04 -> 01 */
.hero-synergy-art {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-synergy-art__watermark {
  position: absolute;
  right: -12px;
  top: -36px;
  width: 300px;
  height: auto;
  opacity: 0.1;
  pointer-events: none;
}

.hero-synergy-art__panel {
  position: relative;
  width: 100%;
  max-width: 440px;
  padding: var(--space-6);
  border-radius: 32px;
  background-color: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.hero-synergy-art__code {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  font-family: var(--font-display);
  font-size: clamp(2rem, 3vw, 2.75rem);
  font-weight: 800;
  line-height: 1;
  color: var(--text-inverse);
}

.hero-synergy-art__code :deep(svg) {
  color: var(--brand-blue-soft);
}

.hero-synergy-art__num--accent {
  color: var(--brand-blue-soft);
}

.hero-synergy-art__founders {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
}

.hero-synergy-pill {
  height: 68px;
  padding: 12px 16px;
  border-radius: 18px;
  background-color: var(--surface-primary);
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-synergy-pill img {
  max-height: 36px;
  max-width: min(100%, 124px);
  width: auto;
  height: auto;
  object-fit: contain;
}

/* Controles discretos 01 / 02 */
.hero-controls {
  position: absolute;
  left: clamp(28px, 4.8vw, 68px);
  bottom: 48px;
  z-index: 4;
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
}

.hero-controls__btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem 0;
  font-family: var(--font-display);
  font-size: var(--text-xs);
  font-weight: 600;
  color: rgba(255, 255, 255, 0.56);
  transition: color var(--duration-fast) ease;
}

.hero-controls__btn:hover {
  color: var(--text-inverse);
}

.hero-controls__btn--active {
  color: var(--text-inverse);
}

.hero-controls__bar {
  width: 22px;
  height: 3px;
  border-radius: var(--radius-pill);
  background-color: rgba(255, 255, 255, 0.28);
  transition:
    width var(--duration-normal) var(--ease-studio),
    background-color var(--duration-normal) var(--ease-studio);
}

.hero-controls__btn--active .hero-controls__bar {
  width: 42px;
  background-color: var(--brand-blue-soft);
}

/* Ponte Flutuante de Cobertura CEP (Método Nio — Único CTA Laranja da 1ª dobra) */
.hero-cep-bridge {
  position: relative;
  z-index: 5;
  max-width: 840px;
  margin: -36px auto 0;
  padding-inline: var(--space-3);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
}

.hero-cep-form {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.5rem 0.5rem 0.5rem 1.25rem;
  border-radius: var(--radius-pill);
  background-color: var(--surface-primary);
  box-shadow: 0 20px 52px rgba(2, 15, 83, 0.14);
}

.hero-cep-form:focus-within {
  box-shadow:
    0 20px 52px rgba(2, 15, 83, 0.16),
    0 0 0 3px var(--brand-blue-alpha-16);
}

.hero-cep-form__field {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.hero-cep-form__pin {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  border-radius: var(--radius-pill);
  background-color: var(--surface-tint);
  color: var(--brand-blue);
}

.hero-cep-form__input {
  width: 100%;
  min-width: 0;
  min-height: 48px;
  border: 0;
  outline: none;
  background: transparent;
  font-family: var(--font-body);
  font-size: 1rem; /* 16px estrito sem auto-zoom iOS */
  font-weight: 600;
  color: var(--text-primary);
  font-variant-numeric: tabular-nums;
}

.hero-cep-form__input::placeholder {
  font-weight: 400;
  color: var(--text-muted);
}

.hero-cep-form__submit {
  flex-shrink: 0;
  min-height: 54px;
  padding-inline: 1.875rem;
}

.hero-resume-strip {
  display: flex;
  justify-content: center;
}

.hero-resume-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4375rem;
  padding: 0.3125rem 0.75rem;
  border-radius: var(--radius-pill);
  font-size: var(--text-xs);
  font-weight: 500;
  color: var(--text-secondary);
  transition:
    color var(--duration-fast) ease,
    background-color var(--duration-fast) ease;
}

.hero-resume-link :deep(svg) {
  color: var(--brand-blue);
  flex-shrink: 0;
}

.hero-resume-link strong {
  font-weight: 700;
  color: var(--brand-navy);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.hero-resume-link:hover {
  background-color: var(--surface-secondary);
  color: var(--brand-navy);
}

/* Responsividade Tablet & Mobile (390x844 — Zero overflow horizontal) */
@media (max-width: 960px) {
  .hero-banner {
    border-radius: 28px;
  }

  .hero-slide {
    min-height: 0;
    grid-template-columns: minmax(0, 1fr);
    padding: 28px 22px 0;
    gap: var(--space-4);
  }

  .hero-slide--synergy {
    padding-bottom: 56px;
  }

  .hero-slide__copy {
    max-width: 100%;
    gap: var(--space-3);
  }

  .hero-slide__title {
    font-size: clamp(1.95rem, 7.6vw, 2.5rem);
  }

  .hero-offer-capsule {
    margin-top: var(--space-1);
    max-width: 100%;
  }

  .hero-slide__artwork {
    position: relative;
    right: auto;
    top: auto;
    bottom: auto;
    width: 100%;
    height: 256px;
    margin-top: var(--space-1);
  }

  .hero-arcs__glow {
    width: 260px;
    height: 260px;
  }

  .hero-ambassador {
    height: 252px;
    max-width: 100%;
  }

  .hero-synergy-art__panel {
    max-width: 100%;
    padding: var(--space-4);
  }

  .hero-controls {
    left: auto;
    top: 28px;
    right: 22px;
    bottom: auto;
    justify-content: flex-end;
  }

  .hero-cep-bridge {
    margin-top: -22px;
    padding-inline: var(--space-2);
  }

  .hero-cep-form {
    flex-direction: column;
    align-items: stretch;
    padding: 0.75rem;
    border-radius: 24px;
    gap: 0.625rem;
  }

  .hero-cep-form__field {
    padding: 0 0.5rem;
    border-radius: 16px;
    background-color: var(--surface-secondary);
  }

  .hero-cep-form__pin {
    width: 34px;
    height: 34px;
    background-color: var(--surface-primary);
  }

  .hero-cep-form__submit {
    width: 100%;
    min-height: 50px;
  }
}

@media (max-width: 380px) {
  .hero-controls {
    position: relative;
    inset: auto;
    padding: 0 22px 28px;
    justify-content: flex-start;
  }
}
</style>
