<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import ScrollSequenceCanvas from './ScrollSequenceCanvas.vue'
import { publicAsset } from '../data/siteData.js'

const CASAL_TOTAL_FRAMES = 62
const TECNICO_TOTAL_FRAMES = 64
const EMPREENDEDOR_TOTAL_FRAMES = 64
const FIRST_STEP_PROGRESS = 0.35
const LERP_FACTOR = 0.10

const heroSmileArcSrc = publicAsset('icons/v2/hero-smile-arc.svg')
const whatsappBtnIconSrc = publicAsset('icons/v2/whatsapp-btn-icon.svg')

const emit = defineEmits(['open-whatsapp'])

const SLIDE_INTERVAL_MS = 7500

const slides = [
  { id: 'fibra-casa', ariaLabel: 'Banner 1: Internet residencial', hasVideo: true },
  { id: 'atendimento-tecnico', ariaLabel: 'Banner 2: Atendimento residencial', hasVideo: true },
  { id: 'trabalho', ariaLabel: 'Banner 3: Internet para trabalho', hasVideo: true },
]

const heroSectionRef = ref(null)
const activeSlide = ref(0)
const isHovered = ref(false)
const isFocused = ref(false)
const reducedMotion = ref(false)
const heroProgress = ref(0)

let slideTimer = null
let rafId = 0
let currentProgress = 0
let targetProgress = 0
let firstStepConsumed = false
let hadScrolledDown = false
let trackpadHoldUntil = 0
let mql = null

const isAutoplayPaused = computed(
  () => reducedMotion.value || isHovered.value || isFocused.value
)

function clamp01(val) {
  return val < 0 ? 0 : val > 1 ? 1 : val
}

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
      publishProgress(currentProgress)
    }
  }, SLIDE_INTERVAL_MS)
}

function goToSlide(index) {
  activeSlide.value = (index + slides.length) % slides.length
  publishProgress(currentProgress)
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

function computeTargetFromScroll() {
  if (typeof window === 'undefined') return 0
  const scrollY = window.scrollY || window.pageYOffset || 0
  const coarsePointer = Boolean(window.matchMedia?.('(pointer: coarse)').matches)
  const scrubSpan = window.innerWidth <= 768 ? 400 : 460
  const hasVideo = Boolean(slides[activeSlide.value]?.hasVideo)

  if (scrollY > 2) {
    hadScrolledDown = true
    firstStepConsumed = true
    const tail = clamp01(scrollY / scrubSpan)
    if (coarsePointer || !hasVideo) {
      return tail
    }
    return clamp01(FIRST_STEP_PROGRESS + tail * (1 - FIRST_STEP_PROGRESS))
  }

  if (hadScrolledDown) {
    hadScrolledDown = false
    firstStepConsumed = false
    trackpadHoldUntil = 0
    return 0
  }

  return !coarsePointer && hasVideo && firstStepConsumed ? FIRST_STEP_PROGRESS : 0
}

function publishProgress(p) {
  heroProgress.value = p
  const el = heroSectionRef.value
  if (!el) return
  const totalFrames =
    activeSlide.value === 0
      ? CASAL_TOTAL_FRAMES
      : activeSlide.value === 1
        ? TECNICO_TOTAL_FRAMES
        : EMPREENDEDOR_TOTAL_FRAMES
  el.style.setProperty('--hero-p', p.toFixed(4))
  el.setAttribute('data-hero-frame', String(Math.round(p * (totalFrames - 1))))
}

function scheduleTick() {
  if (!rafId && typeof window !== 'undefined') {
    rafId = window.requestAnimationFrame(tick)
  }
}

function tick() {
  rafId = 0
  if (reducedMotion.value) {
    currentProgress = 0
    targetProgress = 0
    firstStepConsumed = false
    hadScrolledDown = false
    trackpadHoldUntil = 0
    publishProgress(0)
    return
  }

  const diff = targetProgress - currentProgress
  if (Math.abs(diff) < 0.0008) {
    currentProgress = targetProgress
    publishProgress(currentProgress)
    return
  }

  currentProgress += diff * LERP_FACTOR
  publishProgress(currentProgress)
  rafId = window.requestAnimationFrame(tick)
}

function handleWheel(event) {
  if (typeof window === 'undefined' || reducedMotion.value) return
  if (window.matchMedia?.('(pointer: coarse)').matches) return
  if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
  if (document.querySelector('[aria-modal="true"]')) return
  if (!slides[activeSlide.value]?.hasVideo) return

  const scrollY = window.scrollY || window.pageYOffset || 0
  if (scrollY > 2) return

  let dy = event.deltaY
  if (event.deltaMode === 1) {
    dy *= 32
  } else if (event.deltaMode === 2) {
    dy *= 400
  }
  if (dy === 0) return

  if (dy > 0) {
    if (!firstStepConsumed) {
      event.preventDefault()
      firstStepConsumed = true
      if (Math.abs(dy) < 40) {
        trackpadHoldUntil = performance.now() + 140
      }
      targetProgress = FIRST_STEP_PROGRESS
      scheduleTick()
      return
    }
    if (performance.now() < trackpadHoldUntil) {
      event.preventDefault()
      return
    }
    return
  }

  if (firstStepConsumed) {
    firstStepConsumed = false
    trackpadHoldUntil = 0
    targetProgress = 0
    scheduleTick()
  }
}

function handleScrollOrResize() {
  if (reducedMotion.value) {
    currentProgress = 0
    targetProgress = 0
    firstStepConsumed = false
    hadScrolledDown = false
    trackpadHoldUntil = 0
    publishProgress(0)
    return
  }
  targetProgress = computeTargetFromScroll()
  scheduleTick()
}

function handleReducedMotionChange(event) {
  reducedMotion.value = Boolean(event?.matches)
  if (reducedMotion.value) {
    clearSlideTimer()
    if (rafId && typeof window !== 'undefined') {
      window.cancelAnimationFrame(rafId)
      rafId = 0
    }
    currentProgress = 0
    targetProgress = 0
    firstStepConsumed = false
    hadScrolledDown = false
    trackpadHoldUntil = 0
    publishProgress(0)
  } else {
    restartSlideTimer()
    handleScrollOrResize()
  }
}

onMounted(() => {
  if (typeof window === 'undefined') return
  mql = window.matchMedia?.('(prefers-reduced-motion: reduce)') || null
  reducedMotion.value = Boolean(mql?.matches)

  if (mql) {
    if (mql.addEventListener) {
      mql.addEventListener('change', handleReducedMotionChange)
    } else if (mql.addListener) {
      mql.addListener(handleReducedMotionChange)
    }
  }

  const initialP = reducedMotion.value ? 0 : computeTargetFromScroll()
  currentProgress = initialP
  targetProgress = initialP
  publishProgress(initialP)

  restartSlideTimer()
  window.addEventListener('wheel', handleWheel, { passive: false })
  window.addEventListener('scroll', handleScrollOrResize, { passive: true })
  window.addEventListener('resize', handleScrollOrResize, { passive: true })
})

onBeforeUnmount(() => {
  clearSlideTimer()
  if (typeof window !== 'undefined') {
    window.removeEventListener('wheel', handleWheel)
    window.removeEventListener('scroll', handleScrollOrResize)
    window.removeEventListener('resize', handleScrollOrResize)
  }
  if (mql) {
    if (mql.removeEventListener) {
      mql.removeEventListener('change', handleReducedMotionChange)
    } else if (mql.removeListener) {
      mql.removeListener(handleReducedMotionChange)
    }
  }
  if (rafId && typeof window !== 'undefined') {
    window.cancelAnimationFrame(rafId)
    rafId = 0
  }
})
</script>

<template>
  <section
    id="inicio"
    ref="heroSectionRef"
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
      <!-- Slide 1: Fibra residencial (vídeo sincronizado ao scroll) -->
      <article
        id="hero-panel-fibra-casa"
        class="hero-slide"
        :class="{ 'is-active': activeSlide === 0 }"
        :aria-hidden="activeSlide !== 0 ? 'true' : 'false'"
        :inert="activeSlide !== 0 || undefined"
      >
        <div class="hero-slide__media" aria-hidden="true">
          <div class="hero-slide__photo-box">
            <ScrollSequenceCanvas
              frame-prefix="videos/hero-casal/frame-"
              :total-frames="CASAL_TOTAL_FRAMES"
              :progress="heroProgress"
              :active="activeSlide === 0"
              :reduced-motion="reducedMotion"
              :focal-x="0.56"
              :focal-y="0.32"
              :mobile-focal-x="0.47"
              :mobile-focal-y="0.18"
              :width="1120"
              :height="630"
              fetchpriority="high"
              :preload-delay-ms="150"
            />
          </div>
          <div class="hero-slide__scrim"></div>
        </div>

        <img
          :src="heroSmileArcSrc"
          alt=""
          width="875"
          height="352"
          aria-hidden="true"
          class="hero__smile-arc"
        />

        <div class="container hero-slide__inner">
          <div class="hero-slide__content">
            <h1 class="hero__title">
              Internet que aproxima <span class="hero__accent">o que importa.</span>
            </h1>

            <p class="hero__lead">
              Internet 100% fibra para sua casa.
            </p>

            <div class="hero__actions">
              <button
                type="button"
                class="btn btn--mint hero__btn-primary"
                @click="emit('open-whatsapp')"
              >
                <img
                  :src="whatsappBtnIconSrc"
                  alt=""
                  width="20"
                  height="20"
                  aria-hidden="true"
                  class="hero__btn-icon"
                />
                <span>Falar no WhatsApp</span>
              </button>

              <a href="#planos" class="btn btn--outline-light">
                <span>Ver planos</span>
              </a>
            </div>
          </div>
        </div>
      </article>

      <!-- Slide 2: Técnico em atendimento residencial -->
      <article
        id="hero-panel-atendimento-tecnico"
        class="hero-slide"
        :class="{ 'is-active': activeSlide === 1 }"
        :aria-hidden="activeSlide !== 1 ? 'true' : 'false'"
        :inert="activeSlide !== 1 || undefined"
      >
        <div class="hero-slide__media" aria-hidden="true">
          <div class="hero-slide__photo-box hero-slide__photo-box--tecnico">
            <ScrollSequenceCanvas
              frame-prefix="videos/hero-tecnico/frame-"
              :total-frames="TECNICO_TOTAL_FRAMES"
              :progress="heroProgress"
              :active="activeSlide === 1"
              :reduced-motion="reducedMotion"
              :focal-x="0.25"
              :focal-y="0.30"
              :mobile-focal-x="0.42"
              :mobile-focal-y="0.22"
              :width="1120"
              :height="630"
              fetchpriority="low"
              :lazy-poster="true"
            />
          </div>
          <div class="hero-slide__scrim hero-slide__scrim--atendimento"></div>
        </div>

        <img
          :src="heroSmileArcSrc"
          alt=""
          width="875"
          height="352"
          aria-hidden="true"
          class="hero__smile-arc"
        />

        <div class="container hero-slide__inner">
          <div class="hero-slide__content">
            <h2 class="hero__title">
              Toaí perto <span class="hero__accent">de você.</span>
            </h2>

            <p class="hero__lead">
              Atendimento rápido e eficiência fazem parte da nossa missão.
            </p>

            <div class="hero__actions">
              <button
                type="button"
                class="btn btn--mint hero__btn-primary"
                @click="emit('open-whatsapp')"
              >
                <img
                  :src="whatsappBtnIconSrc"
                  alt=""
                  width="20"
                  height="20"
                  aria-hidden="true"
                  class="hero__btn-icon"
                />
                <span>Falar no WhatsApp</span>
              </button>

              <a href="#atendimento" class="btn btn--outline-light">
                <span>Ver atendimento</span>
              </a>
            </div>
          </div>
        </div>
      </article>

      <!-- Slide 3: Internet para trabalho (vídeo Empreendedor sincronizado ao scroll) -->
      <article
        id="hero-panel-trabalho"
        class="hero-slide"
        :class="{ 'is-active': activeSlide === 2 }"
        :aria-hidden="activeSlide !== 2 ? 'true' : 'false'"
        :inert="activeSlide !== 2 || undefined"
      >
        <div class="hero-slide__media" aria-hidden="true">
          <div class="hero-slide__photo-box">
            <ScrollSequenceCanvas
              frame-prefix="videos/hero-empreendedor/frame-"
              :total-frames="EMPREENDEDOR_TOTAL_FRAMES"
              :progress="heroProgress"
              :active="activeSlide === 2"
              :reduced-motion="reducedMotion"
              :focal-x="0.72"
              :focal-y="0.34"
              :mobile-focal-x="0.68"
              :mobile-focal-y="0.28"
              :width="1120"
              :height="630"
              fetchpriority="low"
              :lazy-poster="true"
            />
          </div>
          <div class="hero-slide__scrim"></div>
        </div>

        <img
          :src="heroSmileArcSrc"
          alt=""
          width="875"
          height="352"
          aria-hidden="true"
          class="hero__smile-arc"
        />

        <div class="container hero-slide__inner">
          <div class="hero-slide__content">
            <h2 class="hero__title">
              Internet para trabalhar <span class="hero__accent">sem travar.</span>
            </h2>

            <p class="hero__lead">
              Fibra rápida e estável para atender clientes, vender e produzir sem parar.
            </p>

            <div class="hero__actions">
              <button
                type="button"
                class="btn btn--mint hero__btn-primary"
                @click="emit('open-whatsapp')"
              >
                <img
                  :src="whatsappBtnIconSrc"
                  alt=""
                  width="20"
                  height="20"
                  aria-hidden="true"
                  class="hero__btn-icon"
                />
                <span>Falar no WhatsApp</span>
              </button>

              <a href="#planos" class="btn btn--outline-light">
                <span>Ver planos</span>
              </a>
            </div>
          </div>
        </div>
      </article>
    </div>

    <!-- Controles do carrossel alinhados ao padrão V2: 3 indicadores -->
    <div class="hero__controls-band">
      <div class="container hero__controls-inner">
        <div class="hero__controls-group">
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
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  width: 100%;
  height: 560px;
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

.hero-slide__photo-box {
  position: absolute;
  top: -90px;
  right: 0;
  width: 74%;
  height: calc(100% + 90px);
  max-width: none;
  transform: translate3d(0, calc(var(--hero-p, 0) * 90px), 0);
  will-change: transform;
}

.hero-slide__photo-box--tecnico {
  width: 68%;
}

.hero-slide .hero__title,
.hero-slide .hero__lead,
.hero-slide .hero__actions {
  opacity: 0;
  transform: translateY(12px);
  transition:
    opacity 360ms var(--ease-studio),
    transform 420ms var(--ease-studio);
}

.hero-slide .hero__lead,
.hero-slide .hero__actions {
  transition-delay: 50ms;
}

.hero-slide.is-active .hero__title,
.hero-slide.is-active .hero__lead,
.hero-slide.is-active .hero__actions {
  opacity: 1;
  transform: translateY(0);
}

.hero-slide__scrim {
  position: absolute;
  inset: 0;
  z-index: 2;
  background:
    linear-gradient(
      180deg,
      rgba(2, 15, 83, 0) 70%,
      rgba(2, 15, 83, 0.8) 100%
    ),
    linear-gradient(
      90deg,
      #020F53 0%,
      #020F53 27%,
      rgba(2, 15, 83, 0.88) 36%,
      rgba(2, 15, 83, 0.42) 48%,
      rgba(2, 15, 83, 0) 64%
    );
}

.hero-slide__scrim--atendimento {
  background:
    linear-gradient(
      180deg,
      rgba(2, 15, 83, 0) 70%,
      rgba(2, 15, 83, 0.8) 100%
    ),
    linear-gradient(
      90deg,
      #020F53 0%,
      #020F53 31%,
      rgba(2, 15, 83, 0.88) 40%,
      rgba(2, 15, 83, 0.34) 48%,
      rgba(2, 15, 83, 0) 58%
    );
}

.hero__smile-arc {
  position: absolute;
  left: -46px;
  top: 193px;
  width: 875px;
  height: 352px;
  max-width: none;
  z-index: 2;
  transform: rotate(11.7deg);
  transform-origin: 0 0;
  pointer-events: none;
  user-select: none;
}

.hero-slide__inner {
  position: relative;
  z-index: 3;
  height: 100%;
  display: flex;
  align-items: flex-start;
}

.hero-slide__content {
  width: 100%;
  max-width: 580px;
  padding-top: 76px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
}

.hero__title {
  margin: 0;
  max-width: 13ch;
  font-family: var(--font-display);
  font-weight: 900;
  font-size: clamp(2.45rem, 4.72vw, 4.25rem);
  line-height: 0.95;
  letter-spacing: -0.036em;
  color: var(--text-inverse);
}

.hero__accent {
  display: block;
  color: #A8D5FF;
}

.hero__lead {
  margin: 0;
  max-width: 42ch;
  font-family: var(--font-body);
  font-size: clamp(1rem, 1.55vw, 1.375rem);
  font-weight: 400;
  line-height: 1.5;
  color: #E8F0FF;
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.hero__btn-primary {
  gap: 9px;
}

.hero__btn-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  display: block;
}

.hero__controls-band {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 42px;
  z-index: 4;
}

.hero__controls-inner {
  display: flex;
  align-items: center;
  justify-content: flex-start;
}

.hero__controls-group {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}

.hero__bars {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}

.hero__bar-btn {
  display: inline-flex;
  align-items: center;
  padding-block: 8px;
  background: transparent;
}

.hero__bar-track {
  position: relative;
  display: block;
  width: 20px;
  height: 4px;
  border-radius: 4px;
  background-color: rgba(168, 213, 255, 0.7);
  overflow: hidden;
  transition:
    width var(--duration-normal) var(--ease-studio),
    background-color var(--duration-fast) var(--ease-studio);
}

.hero__bar-btn:hover .hero__bar-track {
  background-color: rgba(255, 255, 255, 0.85);
}

.hero__bar-btn.is-active .hero__bar-track {
  width: 32px;
}

.hero__bar-fill {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 4px;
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
    height: 540px;
  }

  .hero-slide__photo-box,
  .hero-slide__photo {
    width: 82%;
  }

  .hero-slide__photo-box--tecnico {
    width: 76%;
  }
}

@media (max-width: 768px) {
  .hero {
    height: 560px;
  }

  .hero-slide__photo-box {
    top: 0;
    bottom: auto;
    width: 100%;
    height: 62%;
    transform: none;
    will-change: auto;
  }

  .hero-slide__scrim,
  .hero-slide__scrim--atendimento {
    background: linear-gradient(
      180deg,
      rgba(2, 15, 83, 0.14) 0%,
      rgba(2, 15, 83, 0.1) 34%,
      rgba(2, 15, 83, 0.84) 56%,
      #020F53 72%,
      #020F53 100%
    );
  }

  .hero__smile-arc {
    left: -54px;
    top: auto;
    bottom: -26px;
    width: 520px;
    height: auto;
    transform-origin: center center;
    opacity: 0.85;
  }

  .hero-slide__inner {
    align-items: flex-end;
  }

  .hero-slide__content {
    max-width: 100%;
    padding-top: 24px;
    padding-bottom: 64px;
    gap: 12px;
  }

  .hero__title {
    max-width: 14ch;
    font-size: clamp(2rem, 8.2vw, 2.5rem);
  }

  .hero__lead {
    font-size: 1rem;
  }

  .hero__controls-band {
    bottom: 18px;
  }
}

@media (max-width: 480px) {
  .hero__actions {
    width: 100%;
  }

  .hero__actions .btn {
    flex: 1 1 auto;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-slide,
  .hero-slide.is-active,
  .hero-slide .hero__title,
  .hero-slide .hero__lead,
  .hero-slide .hero__actions {
    transition: none;
  }

  .hero-slide__photo-box {
    top: 0;
    height: 100%;
    transform: none !important;
    will-change: auto;
  }

  .hero-slide__photo,
  .hero-slide .hero__title,
  .hero-slide .hero__lead,
  .hero-slide .hero__actions {
    transform: none;
  }

  .hero__bar-btn.is-active .hero__bar-fill {
    animation: none;
    transform: scaleX(1);
  }
}
</style>
