<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ArrowRight, MapPin } from 'lucide-vue-next'
import { useScrollDepth } from '../composables/useScrollDepth.js'
import { buildWhatsAppUrl, formatCep, publicAsset } from '../data/siteData.js'

const heroCasalBgSrc = publicAsset('images/hero-casal-bg.webp')
const heroCasalFgSrc = publicAsset('images/hero-casal-fg.png')
const heroMovelBgSrc = publicAsset('images/hero-movel-bg.webp')
const heroMovelFgSrc = publicAsset('images/hero-movel-fg.png')
const heroHomeOfficeBgSrc = publicAsset('images/hero-homeoffice-bg.webp')
const heroHomeOfficeFgSrc = publicAsset('images/hero-homeoffice-fg.png')

const heroRef = ref(null)
useScrollDepth(heroRef, { mode: 'hero' })

const props = defineProps({
  featuredPlan: {
    type: Object,
    default: () => ({
      id: '600',
      speedNumber: '600',
      speedUnit: 'Mega',
      priceFormatted: 'R$ 99,90',
    }),
  },
  initialCep: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['open-assistant'])

const SLIDE_INTERVAL_MS = 7500

const slides = [
  { id: 'fibra-casa', ariaLabel: 'Banner 1: Internet residencial' },
  { id: 'toai-movel', ariaLabel: 'Banner 2: Toaí Móvel' },
  { id: 'home-office', ariaLabel: 'Banner 3: Trabalhe de casa' },
]

const activeSlide = ref(0)
const isHovered = ref(false)
const isFocused = ref(false)
const reducedMotion = ref(false)
const cepInput = ref(formatCep(props.initialCep || ''))

let slideTimer = null

const isAutoplayPaused = computed(
  () =>
    reducedMotion.value ||
    isHovered.value ||
    isFocused.value ||
    cepInput.value.trim().length > 0
)

const isCepComplete = computed(() => cepInput.value.replace(/\D/g, '').length === 8)

const salesWhatsappHref = buildWhatsAppUrl(
  'Olá! Vim pelo site da Toaí Telecom e gostaria de falar com um consultor sobre os planos.'
)

watch(
  () => props.initialCep,
  (nextCep) => {
    const formatted = formatCep(nextCep || '')
    if (formatted !== cepInput.value) {
      cepInput.value = formatted
    }
  }
)

function clearSlideTimer() {
  if (slideTimer !== null && typeof window !== 'undefined') {
    window.clearInterval(slideTimer)
    slideTimer = null
  }
}

function restartSlideTimer() {
  clearSlideTimer()
  if (typeof window === 'undefined' || reducedMotion.value) return
  slideTimer = window.setInterval(() => {
    if (!isAutoplayPaused.value) {
      activeSlide.value = (activeSlide.value + 1) % slides.length
    }
  }, SLIDE_INTERVAL_MS)
}

function goToSlide(index) {
  activeSlide.value = (index + slides.length) % slides.length
  restartSlideTimer()
}

let touchStartX = 0
let touchStartY = 0

function handleTouchStart(event) {
  const touch = event.changedTouches?.[0]
  if (!touch) return
  touchStartX = touch.clientX
  touchStartY = touch.clientY
}

function handleTouchEnd(event) {
  const touch = event.changedTouches?.[0]
  if (!touch) return
  const targetTag = event.target?.tagName?.toLowerCase()
  if (targetTag === 'input' || targetTag === 'button' || targetTag === 'a') return
  const dx = touch.clientX - touchStartX
  const dy = touch.clientY - touchStartY
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    goToSlide(dx < 0 ? activeSlide.value + 1 : activeSlide.value - 1)
  }
}

function handleCepInput(event) {
  const formatted = formatCep(event.target.value)
  cepInput.value = formatted
  event.target.value = formatted
}

function handleConsultCoverage() {
  const formatted = formatCep(cepInput.value)
  cepInput.value = formatted
  emit('open-assistant', {
    cep: formatted,
    planId: String(props.featuredPlan?.id || '600'),
  })
}

onMounted(() => {
  if (typeof window === 'undefined') return
  reducedMotion.value = Boolean(
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  )
  restartSlideTimer()
})

onBeforeUnmount(() => {
  clearSlideTimer()
})
</script>

<template>
  <section
    id="inicio"
    ref="heroRef"
    class="hero"
    aria-roledescription="carrossel"
    aria-label="Destaques Toaí Telecom"
    @mouseenter="isHovered = true"
    @mouseleave="isHovered = false"
    @focusin="isFocused = true"
    @focusout="isFocused = false"
    @touchstart.passive="handleTouchStart"
    @touchend.passive="handleTouchEnd"
  >
    <div class="hero__slides">
      <!-- Slide 1: Fibra residencial -->
      <article
        id="hero-panel-fibra-casa"
        class="hero-slide"
        :class="{ 'is-active': activeSlide === 0 }"
        :aria-hidden="activeSlide !== 0 ? 'true' : 'false'"
        :inert="activeSlide !== 0 || undefined"
      >
        <div class="hero-slide__media" aria-hidden="true">
          <div class="hero-depth__layer hero-depth__layer--bg">
            <img
              :src="heroCasalBgSrc"
              alt=""
              width="940"
              height="571"
              fetchpriority="high"
              decoding="async"
              class="hero-slide__photo hero-slide__photo--bg hero-slide__photo--casal"
            />
          </div>
          <div class="hero-depth__atmo"></div>
          <div class="hero-depth__layer hero-depth__layer--fg">
            <img
              :src="heroCasalFgSrc"
              alt=""
              width="940"
              height="571"
              fetchpriority="high"
              decoding="async"
              class="hero-slide__photo hero-slide__photo--fg hero-slide__photo--casal"
            />
          </div>
          <div class="hero-slide__scrim"></div>
        </div>

        <div class="container hero-slide__inner">
          <div class="hero-slide__content">
            <h1 class="hero__title">
              Internet que aproxima tudo <span class="hero__accent">o que importa.</span>
            </h1>

            <div class="hero__conversion">
              <form
                class="hero__cep-bar"
                :class="{ 'is-complete': isCepComplete }"
                novalidate
                @submit.prevent="handleConsultCoverage"
              >
                <div class="hero__cep-field">
                  <label for="hero-cep-input" class="sr-only">Seu CEP</label>
                  <span class="hero__cep-pin" aria-hidden="true">
                    <MapPin :size="18" :stroke-width="2" />
                  </span>
                  <input
                    id="hero-cep-input"
                    :value="cepInput"
                    type="text"
                    inputmode="numeric"
                    autocomplete="postal-code"
                    maxlength="9"
                    placeholder="Seu CEP"
                    class="hero__cep-input"
                    @input="handleCepInput"
                  />
                </div>

                <button type="submit" class="btn btn--cta hero__cep-submit">
                  <span>Ver se chega aqui</span>
                  <ArrowRight :size="17" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
                </button>
              </form>

              <p class="hero__alt">
                Não sabe o CEP?
                <a :href="salesWhatsappHref" target="_blank" rel="noopener noreferrer">
                  Chame um vendedor no WhatsApp
                </a>
              </p>
            </div>
          </div>
        </div>
      </article>

      <!-- Slide 2: Toaí Móvel -->
      <article
        id="hero-panel-toai-movel"
        class="hero-slide"
        :class="{ 'is-active': activeSlide === 1 }"
        :aria-hidden="activeSlide !== 1 ? 'true' : 'false'"
        :inert="activeSlide !== 1 || undefined"
      >
        <div class="hero-slide__media" aria-hidden="true">
          <div class="hero-depth__layer hero-depth__layer--bg">
            <img
              :src="heroMovelBgSrc"
              alt=""
              width="1024"
              height="571"
              loading="eager"
              decoding="async"
              class="hero-slide__photo hero-slide__photo--bg hero-slide__photo--movel"
            />
          </div>
          <div class="hero-depth__atmo"></div>
          <div class="hero-depth__layer hero-depth__layer--fg">
            <img
              :src="heroMovelFgSrc"
              alt=""
              width="1024"
              height="571"
              loading="eager"
              decoding="async"
              class="hero-slide__photo hero-slide__photo--fg hero-slide__photo--movel"
            />
          </div>
          <div class="hero-slide__scrim hero-slide__scrim--movel"></div>
        </div>

        <div class="container hero-slide__inner">
          <div class="hero-slide__content">
            <h2 class="hero__title hero__title--wide">
              Toaí Móvel: conectado
              <span class="hero__accent hero__accent--green">onde você estiver.</span>
            </h2>

            <p class="hero__lead">
              Chip com cobertura nacional e atendimento no WhatsApp.
            </p>

            <div class="hero__cta-wrap">
              <a href="#movel" class="btn btn--cta">
                <span>Conhecer o Toaí Móvel</span>
                <ArrowRight :size="18" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </article>

      <!-- Slide 3: Trabalhe de casa -->
      <article
        id="hero-panel-home-office"
        class="hero-slide"
        :class="{ 'is-active': activeSlide === 2 }"
        :aria-hidden="activeSlide !== 2 ? 'true' : 'false'"
        :inert="activeSlide !== 2 || undefined"
      >
        <div class="hero-slide__media" aria-hidden="true">
          <div class="hero-depth__layer hero-depth__layer--bg">
            <img
              :src="heroHomeOfficeBgSrc"
              alt=""
              width="1024"
              height="571"
              loading="eager"
              decoding="async"
              class="hero-slide__photo hero-slide__photo--bg hero-slide__photo--office"
            />
          </div>
          <div class="hero-depth__atmo"></div>
          <div class="hero-depth__layer hero-depth__layer--fg">
            <img
              :src="heroHomeOfficeFgSrc"
              alt=""
              width="1024"
              height="571"
              loading="eager"
              decoding="async"
              class="hero-slide__photo hero-slide__photo--fg hero-slide__photo--office"
            />
          </div>
          <div class="hero-slide__scrim"></div>
        </div>

        <div class="container hero-slide__inner">
          <div class="hero-slide__content">
            <h2 class="hero__title hero__title--wide">
              Trabalhe de casa <span class="hero__accent">sem travar.</span>
            </h2>

            <p class="hero__lead">
              Internet rápida e estável para reuniões, estudos e lazer.
            </p>

            <div class="hero__cta-wrap">
              <a href="#planos" class="btn btn--cta">
                <span>Ver planos</span>
                <ArrowRight :size="18" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </article>
    </div>

    <!-- Indicadores minimalistas em 3 barrinhas clicáveis (zero tags textuais e zero setas) -->
    <div class="hero__controls-band">
      <div class="container hero__controls-inner">
        <div class="hero__bars" role="tablist" aria-label="Navegação de destaques">
          <button
            v-for="(slide, idx) in slides"
            :key="slide.id"
            type="button"
            role="tab"
            :aria-selected="activeSlide === idx ? 'true' : 'false'"
            :aria-controls="`hero-panel-${slide.id}`"
            :aria-label="slide.ariaLabel"
            class="hero__bar-btn"
            :class="{
              'is-active': activeSlide === idx,
              'is-paused': activeSlide === idx && isAutoplayPaused,
            }"
            @click="goToSlide(idx)"
            @keydown.left.prevent="goToSlide(idx - 1)"
            @keydown.right.prevent="goToSlide(idx + 1)"
          >
            <span class="hero__bar-track" aria-hidden="true">
              <span
                :key="activeSlide === idx ? `fill-${idx}-${activeSlide}` : `idle-${idx}`"
                class="hero__bar-fill"
              ></span>
            </span>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Altura 100% fixa: zero variação entre os 3 slides */
.hero {
  position: relative;
  width: 100%;
  height: 600px;
  overflow: hidden;
  background-color: var(--brand-navy-deep);
  color: var(--text-inverse);
}

.hero__slides {
  position: relative;
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);
}

.hero-slide {
  grid-area: 1 / 1;
  position: relative;
  width: 100%;
  height: 100%;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  z-index: 1;
  transition:
    opacity 320ms var(--ease-studio),
    visibility 0s linear 320ms;
}

.hero-slide.is-active {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  z-index: 2;
  transition:
    opacity 360ms var(--ease-studio),
    visibility 0s linear 0s;
}

.hero-slide__media {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.hero-depth__layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  will-change: transform;
}

.hero-depth__layer--bg {
  transform: translate3d(
      calc(var(--sc-p, 0) * -10px),
      calc(var(--sc-p, 0) * -16px),
      0
    )
    scale(calc(1.015 + var(--sc-p, 0) * 0.025));
  transform-origin: 65% 55%;
}

.hero-depth__atmo {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    circle at 72% 40%,
    rgba(26, 151, 243, 0.24) 0%,
    rgba(4, 25, 132, 0.34) 72%
  );
  opacity: calc(0.14 + var(--sc-p, 0) * 0.62);
  pointer-events: none;
}

.hero-depth__layer--fg {
  transform: translate3d(
      calc(var(--sc-p, 0) * 14px),
      calc(var(--sc-p, 0) * 4px),
      0
    )
    scale(calc(1 + var(--sc-p, 0) * 0.055));
  transform-origin: 66% 100%;
}

.hero-slide__photo {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 78%;
  height: 100%;
  max-width: none;
  object-fit: cover;
}

.hero-slide__photo--fg {
  filter: drop-shadow(0 12px 26px rgba(2, 15, 83, 0.22));
}

.hero-slide .hero__title,
.hero-slide .hero__lead,
.hero-slide .hero__conversion,
.hero-slide .hero__cta-wrap {
  opacity: 0;
  transform: translateY(12px);
  transition:
    opacity 360ms var(--ease-studio),
    transform 420ms var(--ease-studio);
}

.hero-slide .hero__lead,
.hero-slide .hero__conversion,
.hero-slide .hero__cta-wrap {
  transition-delay: 50ms;
}

.hero-slide.is-active .hero__title,
.hero-slide.is-active .hero__lead,
.hero-slide.is-active .hero__conversion,
.hero-slide.is-active .hero__cta-wrap {
  opacity: 1;
  transform: translateY(0);
}

.hero-slide__photo--casal {
  object-position: 62% 24%;
}

.hero-slide__photo--movel {
  object-position: 66% 24%;
}

.hero-slide__photo--office {
  object-position: 64% 22%;
}

.hero-slide__scrim {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(
      180deg,
      rgba(2, 15, 83, 0.16) 0%,
      rgba(2, 15, 83, 0) 20%,
      rgba(2, 15, 83, 0) 80%,
      rgba(2, 15, 83, 0.66) 100%
    ),
    linear-gradient(
      90deg,
      #020F53 0%,
      #020F53 27%,
      rgba(3, 18, 92, 0.92) 37%,
      rgba(4, 25, 132, 0.48) 50%,
      rgba(4, 25, 132, 0.14) 68%,
      rgba(4, 25, 132, 0.06) 100%
    );
}

.hero-slide__scrim--movel {
  background:
    linear-gradient(
      180deg,
      rgba(2, 15, 83, 0.16) 0%,
      rgba(2, 15, 83, 0) 20%,
      rgba(2, 15, 83, 0) 80%,
      rgba(2, 15, 83, 0.68) 100%
    ),
    linear-gradient(
      90deg,
      #020F53 0%,
      #020F53 26%,
      rgba(3, 18, 92, 0.9) 36%,
      rgba(4, 25, 132, 0.42) 47%,
      rgba(4, 25, 132, 0.08) 62%,
      rgba(4, 25, 132, 0.04) 100%
    );
}

.hero-slide__inner {
  position: relative;
  z-index: 1;
  height: 100%;
  display: flex;
  align-items: center;
}

.hero-slide__content {
  width: 100%;
  max-width: 560px;
  padding-top: 76px;
  padding-bottom: 52px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-5);
}

.hero__title {
  margin: 0;
  max-width: 11.5ch;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: clamp(2.15rem, 4.1vw, 3.6rem);
  line-height: 1.03;
  letter-spacing: -0.035em;
  color: var(--text-inverse);
}

.hero__title--wide {
  max-width: 13ch;
}

.hero__accent {
  display: block;
  color: #8DC9FF;
}

.hero__accent--green {
  color: var(--brand-green-soft, #4ADE80);
}

.hero__lead {
  margin: 0;
  max-width: 44ch;
  font-family: var(--font-body);
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: rgba(255, 255, 255, 0.92);
}

.hero__cta-wrap {
  display: flex;
  align-items: center;
}

.hero__conversion {
  width: 100%;
  max-width: 520px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.hero__cep-bar {
  width: 100%;
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: 6px;
  border-radius: var(--radius-pill);
  background-color: var(--surface-primary);
  box-shadow: 0 16px 36px rgba(2, 15, 83, 0.28);
  transition:
    box-shadow var(--duration-fast) var(--ease-studio),
    transform var(--duration-fast) var(--ease-studio);
}

.hero__cep-bar:focus-within {
  transform: translateY(-1px);
  box-shadow:
    0 18px 40px rgba(2, 15, 83, 0.34),
    0 0 0 3px rgba(158, 208, 255, 0.44);
}

.hero__cep-field {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding-left: 0.5rem;
}

.hero__cep-pin {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border-radius: var(--radius-pill);
  background-color: var(--surface-tint);
  color: var(--brand-blue);
  transition:
    background-color var(--duration-fast) var(--ease-studio),
    color var(--duration-fast) var(--ease-studio),
    transform var(--duration-fast) var(--ease-studio);
}

.hero__cep-bar:focus-within .hero__cep-pin {
  background-color: var(--brand-blue);
  color: var(--text-inverse);
  transform: scale(1.08);
}

.hero__cep-bar.is-complete .hero__cep-pin {
  background-color: var(--status-success-bg);
  color: var(--status-success);
  transform: scale(1.08);
}

.hero__cep-input {
  width: 100%;
  min-width: 0;
  min-height: 44px;
  border: 0;
  outline: none;
  background: transparent;
  font-family: var(--font-body);
  font-size: var(--text-body);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--text-primary);
}

.hero__cep-input::placeholder {
  color: var(--text-muted);
}

.hero__cep-submit {
  flex-shrink: 0;
  min-height: 46px;
  padding: 0.5rem 1.35rem;
  font-size: var(--text-sm);
}

.hero__alt {
  margin: 10px 0 0 8px;
  font-family: var(--font-body);
  font-size: var(--text-sm);
  line-height: var(--leading-sm);
  color: rgba(255, 255, 255, 0.88);
}

.hero__alt a {
  font-weight: 700;
  color: #9ED0FF;
  text-decoration: underline;
  text-underline-offset: 3px;
  transition: color var(--duration-fast) var(--ease-studio);
}

.hero__alt a:hover {
  color: var(--text-inverse);
}

/* Barra inferior: apenas as 3 barrinhas minimalistas clicáveis */
.hero__controls-band {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 4;
  padding-block: 10px 16px;
}

.hero__controls-inner {
  display: flex;
  align-items: center;
  justify-content: flex-start;
}

.hero__bars {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.hero__bar-btn {
  display: inline-flex;
  align-items: center;
  padding-block: 10px;
  background: transparent;
}

.hero__bar-track {
  position: relative;
  display: block;
  width: 28px;
  height: 4px;
  border-radius: var(--radius-pill);
  background-color: rgba(255, 255, 255, 0.32);
  overflow: hidden;
  transition:
    width var(--duration-normal) var(--ease-studio),
    background-color var(--duration-fast) var(--ease-studio),
    transform var(--duration-fast) var(--ease-studio);
}

.hero__bar-btn:hover .hero__bar-track {
  background-color: rgba(255, 255, 255, 0.48);
  transform: scaleY(1.3);
}

.hero__bar-btn.is-active .hero__bar-track {
  width: 52px;
}

.hero__bar-fill {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: var(--radius-pill);
  background-color: var(--text-inverse);
  transform: scaleX(0);
  transform-origin: left center;
}

.hero__bar-btn.is-active .hero__bar-fill {
  animation: heroBarProgress 7500ms linear forwards;
}

.hero__bar-btn.is-active.is-paused .hero__bar-fill {
  animation: none;
  transform: scaleX(1);
}

@keyframes heroBarProgress {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

@media (max-width: 980px) {
  .hero {
    height: 560px;
  }

  .hero-slide__photo {
    width: 84%;
  }
}

@media (max-width: 768px) {
  .hero {
    height: 550px;
  }

  .hero-slide__photo {
    width: 100%;
  }

  .hero-slide__photo--casal {
    object-position: 64% 18%;
  }

  .hero-slide__photo--movel {
    object-position: 56% 18%;
  }

  .hero-slide__photo--office {
    object-position: 64% 18%;
  }

  .hero-slide__scrim,
  .hero-slide__scrim--movel {
    background: linear-gradient(
      180deg,
      rgba(2, 15, 83, 0.2) 0%,
      rgba(2, 15, 83, 0.14) 28%,
      rgba(2, 15, 83, 0.78) 50%,
      rgba(2, 15, 83, 0.96) 72%,
      #020F53 100%
    );
  }

  .hero-slide__inner {
    align-items: flex-end;
  }

  .hero-slide__content {
    max-width: 100%;
    padding-top: 68px;
    padding-bottom: 52px;
    gap: var(--space-3);
  }

  .hero__title,
  .hero__title--wide {
    max-width: 14ch;
    font-size: clamp(1.75rem, 7.2vw, 2.25rem);
  }

  .hero__conversion {
    max-width: 100%;
  }
}

@media (max-width: 560px) {
  .hero__cep-bar {
    flex-direction: column;
    align-items: stretch;
    border-radius: 20px;
    padding: 6px;
    gap: 6px;
  }

  .hero__cep-field {
    padding-inline: 0.375rem;
    border-radius: 14px;
    background-color: var(--surface-secondary);
  }

  .hero__cep-pin {
    width: 30px;
    height: 30px;
    background-color: var(--surface-primary);
  }

  .hero__cep-input {
    min-height: 40px;
  }

  .hero__cep-submit {
    width: 100%;
    min-height: 44px;
    font-size: var(--text-body);
  }

  .hero__alt {
    margin: 8px 0 0 2px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-slide,
  .hero-slide.is-active,
  .hero-slide__photo,
  .hero-slide .hero__title,
  .hero-slide .hero__lead,
  .hero-slide .hero__conversion,
  .hero-slide .hero__cta-wrap {
    transition: none;
  }

  .hero-slide__photo,
  .hero-depth__layer--bg,
  .hero-depth__layer--fg,
  .hero-slide .hero__title,
  .hero-slide .hero__lead,
  .hero-slide .hero__conversion,
  .hero-slide .hero__cta-wrap {
    transform: none !important;
    will-change: auto;
  }

  .hero__bar-btn.is-active .hero__bar-fill {
    animation: none;
    transform: scaleX(1);
  }
}
</style>
