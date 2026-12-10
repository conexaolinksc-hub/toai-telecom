<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import ScrollSequenceCanvas from './ScrollSequenceCanvas.vue'
import { usePointerGlow } from '../composables/usePointerGlow.js'
import { publicAsset } from '../data/siteData.js'

const EVENTO_TOTAL_FRAMES = 64
const LERP_FACTOR = 0.07

const { onPointerMove: handleGlowMove, onPointerLeave: handleGlowLeave } = usePointerGlow()

const emit = defineEmits(['open-b2b'])

const smileArcSrc = publicAsset('icons/v2/hero-smile-arc.svg')

const bannerRef = ref(null)
const scrollProgress = ref(0)
const isNearViewport = ref(false)
const reducedMotion = ref(false)

let currentProgress = 0
let targetProgress = 0
let rafId = 0
let mql = null
let observer = null

function computeTargetProgress() {
  if (typeof window === 'undefined' || !bannerRef.value || reducedMotion.value) return 0
  const rect = bannerRef.value.getBoundingClientRect()
  const vh = window.innerHeight || 900
  const startY = (vh - rect.height) / 2
  const endY = -rect.height
  const span = Math.max(startY - endY, 1)
  const raw = (startY - rect.top) / span
  return Math.max(0, Math.min(1, raw))
}

function tick() {
  rafId = 0
  if (reducedMotion.value) {
    currentProgress = 0
    targetProgress = 0
    scrollProgress.value = 0
    return
  }

  const diff = targetProgress - currentProgress
  if (Math.abs(diff) < 0.0008) {
    currentProgress = targetProgress
    scrollProgress.value = currentProgress
    return
  }

  currentProgress += diff * LERP_FACTOR
  scrollProgress.value = currentProgress
  rafId = window.requestAnimationFrame(tick)
}

function scheduleTick() {
  if (typeof window === 'undefined' || reducedMotion.value) return
  if (!rafId) {
    rafId = window.requestAnimationFrame(tick)
  }
}

function handleScrollOrResize() {
  if (reducedMotion.value) {
    currentProgress = 0
    targetProgress = 0
    scrollProgress.value = 0
    return
  }
  targetProgress = computeTargetProgress()
  scheduleTick()
}

function handleReducedMotionChange(event) {
  reducedMotion.value = Boolean(event?.matches)
  if (reducedMotion.value) {
    if (rafId && typeof window !== 'undefined') {
      window.cancelAnimationFrame(rafId)
      rafId = 0
    }
    currentProgress = 0
    targetProgress = 0
    scrollProgress.value = 0
  } else {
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

  if (typeof IntersectionObserver !== 'undefined' && bannerRef.value) {
    observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        isNearViewport.value = Boolean(entry?.isIntersecting)
        if (entry?.isIntersecting) {
          handleScrollOrResize()
        }
      },
      { rootMargin: '150px 0px' }
    )
    observer.observe(bannerRef.value)
  } else {
    isNearViewport.value = true
  }

  const initialP = computeTargetProgress()
  currentProgress = initialP
  targetProgress = initialP
  scrollProgress.value = initialP

  window.addEventListener('scroll', handleScrollOrResize, { passive: true })
  window.addEventListener('resize', handleScrollOrResize, { passive: true })
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    if (rafId) {
      window.cancelAnimationFrame(rafId)
      rafId = 0
    }
    window.removeEventListener('scroll', handleScrollOrResize)
    window.removeEventListener('resize', handleScrollOrResize)
  }
  if (observer) {
    observer.disconnect()
    observer = null
  }
  if (mql) {
    if (mql.removeEventListener) {
      mql.removeEventListener('change', handleReducedMotionChange)
    } else if (mql.removeListener) {
      mql.removeListener(handleReducedMotionChange)
    }
    mql = null
  }
})

const serviceCards = [
  {
    id: 'internet-empresarial',
    subject: 'internet-empresarial',
    title: 'Internet para empresas',
    description: 'Estrutura para seu time trabalhar e sua operação crescer.',
    ctaLabel: 'Falar com consultor',
    iconSrc: publicAsset('icons/v2/svc-empresas.svg'),
  },
  {
    id: 'link-dedicado',
    subject: 'link-dedicado',
    title: 'Link dedicado',
    description: 'Banda exclusiva e previsibilidade para operar sem parar.',
    ctaLabel: 'Solicitar proposta',
    iconSrc: publicAsset('icons/v2/svc-dedicado.svg'),
  },
  {
    id: 'eventos',
    subject: 'eventos',
    title: 'Conectividade para eventos',
    description: 'Plano temporário de transmissão, credenciamento, equipe e público.',
    ctaLabel: 'Cotar meu evento',
    iconSrc: publicAsset('icons/v2/svc-eventos.svg'),
  },
]

function openB2b(subject = 'projeto-corporativo') {
  emit('open-b2b', { subject })
}
</script>

<template>
  <section id="empresas" class="b2b-v2" aria-labelledby="empresas-v2-heading">
    <div class="container">
      <div
        ref="bannerRef"
        v-reveal
        class="b2b-v2__banner"
        @pointermove="handleGlowMove"
        @pointerleave="handleGlowLeave"
      >
        <span class="b2b-v2__pointer-glow" aria-hidden="true"></span>

        <img
          :src="smileArcSrc"
          alt=""
          width="525"
          height="211"
          aria-hidden="true"
          class="b2b-v2__smile-arc"
        />

        <div class="b2b-v2__copy">
          <h2 id="empresas-v2-heading" class="b2b-v2__title">
            Internet para <span class="b2b-v2__accent">empresas e eventos.</span>
          </h2>

          <p class="b2b-v2__lead">
            Conte como sua operação funciona. Nossa equipe ajuda a escolher a conexão para o seu negócio ou projeto.
          </p>

          <button
            type="button"
            class="btn btn--mint b2b-v2__cta"
            @click="openB2b('projeto-corporativo')"
          >
            Falar com a equipe comercial
          </button>
        </div>

        <div
          class="b2b-v2__media"
          role="img"
          aria-label="Equipe técnica operando conexão e transmissão ao vivo em evento com a Toaí Telecom"
        >
          <div class="b2b-v2__video-box">
            <ScrollSequenceCanvas
              frame-prefix="videos/empresas-evento/frame-"
              :total-frames="EVENTO_TOTAL_FRAMES"
              :progress="scrollProgress"
              :active="isNearViewport"
              :reduced-motion="reducedMotion"
              :focal-x="0.60"
              :focal-y="0.42"
              :mobile-focal-x="0.56"
              :mobile-focal-y="0.40"
              :width="1120"
              :height="630"
              fetchpriority="low"
              :lazy-poster="true"
            />
          </div>
          <span class="b2b-v2__fade" aria-hidden="true"></span>
        </div>
      </div>

      <div class="b2b-v2__services">
        <article
          v-for="item in serviceCards"
          :key="item.id"
          class="b2b-service-card"
        >
          <div class="b2b-service-card__head">
            <img
              :src="item.iconSrc"
              alt=""
              width="25"
              height="25"
              aria-hidden="true"
              class="b2b-service-card__icon"
              loading="lazy"
            />
            <h3 class="b2b-service-card__title">{{ item.title }}</h3>
          </div>

          <p class="b2b-service-card__desc">{{ item.description }}</p>

          <button
            type="button"
            class="b2b-service-card__link"
            @click="openB2b(item.subject)"
          >
            {{ item.ctaLabel }}
          </button>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.b2b-v2 {
  background-color: var(--surface-paper);
  padding-block: 48px;
}

.b2b-v2__banner {
  position: relative;
  border-radius: 30px 30px 30px 2px;
  overflow: hidden;
  background-color: var(--brand-navy-deep);
  color: var(--text-inverse);
  display: grid;
  grid-template-columns: minmax(0, 560px) minmax(0, 1fr);
  align-items: center;
  min-height: 370px;
}

.b2b-v2__pointer-glow {
  position: absolute;
  inset: 0;
  z-index: 2;
  background: radial-gradient(
    circle 340px at var(--mx, 22%) var(--my, 42%),
    rgba(0, 255, 194, 0.11),
    transparent 72%
  );
  opacity: calc(var(--glow-active, 0) * 1);
  transition: opacity 280ms var(--ease-studio);
  pointer-events: none;
}

.b2b-v2__smile-arc {
  position: absolute;
  left: 16px;
  top: 101px;
  width: 525px;
  height: 211px;
  max-width: none;
  z-index: 2;
  opacity: 0.65;
  transform: rotate(11.7deg);
  transform-origin: 0 0;
  pointer-events: none;
  user-select: none;
}

.b2b-v2__copy {
  position: relative;
  z-index: 3;
  padding: 48px 36px 48px clamp(32px, 5.8vw, 84px);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
}

.b2b-v2__title {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 900;
  font-size: clamp(2rem, 3.47vw, 3.125rem);
  line-height: 1.04;
  letter-spacing: -0.032em;
  color: var(--text-inverse);
}

.b2b-v2__accent {
  display: block;
  color: #9ED0FF;
}

.b2b-v2__lead {
  margin: 0;
  max-width: 44ch;
  font-family: var(--font-body);
  font-size: 16px;
  font-weight: 400;
  line-height: 1.55;
  color: var(--text-inverse-muted);
}

.b2b-v2__cta {
  min-height: 48px;
  padding-inline: 20px;
  border-radius: 10px 10px 10px 2px;
  font-family: var(--font-body);
  font-size: 16px;
  font-weight: 800;
}

.b2b-v2__media {
  position: relative;
  z-index: 1;
  height: 100%;
  min-height: 370px;
  overflow: hidden;
}

.b2b-v2__video-box {
  position: absolute;
  inset: 0;
  z-index: 0;
}

.b2b-v2__fade {
  position: absolute;
  inset: 0;
  z-index: 2;
  background: linear-gradient(
    90deg,
    #020F53 0%,
    rgba(2, 15, 83, 0) 38%
  );
  pointer-events: none;
}

.b2b-v2__services {
  margin-top: 20px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(20px, 3.6vw, 52px);
}

.b2b-service-card {
  background-color: #F1F6FD;
  border: 1px solid #D8E6FF;
  border-radius: 20px 20px 20px 0;
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  transition:
    transform var(--duration-normal) var(--ease-studio),
    box-shadow var(--duration-normal) var(--ease-studio);
}

.b2b-service-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-xs);
}

.b2b-service-card__head {
  display: flex;
  align-items: center;
  gap: 10px;
}

.b2b-service-card__icon {
  width: 25px;
  height: 25px;
  flex-shrink: 0;
  display: block;
}

.b2b-service-card__title {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 900;
  font-size: 19px;
  line-height: 1.2;
  color: var(--text-navy);
}

.b2b-service-card__desc {
  margin: 0;
  font-family: var(--font-body);
  font-size: 15px;
  font-weight: 400;
  line-height: 1.5;
  color: var(--text-muted);
}

.b2b-service-card__link {
  margin-top: auto;
  font-family: var(--font-body);
  font-size: 15px;
  font-weight: 800;
  color: var(--brand-link-blue);
  text-decoration: none;
  transition: color var(--duration-fast) var(--ease-studio);
}

.b2b-service-card__link:hover,
.b2b-service-card__link:focus-visible {
  color: var(--text-navy);
  text-decoration: underline;
  text-underline-offset: 3px;
}

@media (max-width: 960px) {
  .b2b-v2__banner {
    grid-template-columns: 1fr;
    min-height: 0;
  }

  .b2b-v2__media {
    order: -1;
    min-height: 240px;
    aspect-ratio: 16 / 9;
  }

  .b2b-v2__fade {
    background: linear-gradient(
      180deg,
      rgba(2, 15, 83, 0) 48%,
      #020F53 100%
    );
  }

  .b2b-v2__smile-arc {
    left: -24px;
    top: auto;
    bottom: -18px;
    width: 380px;
    height: auto;
    transform-origin: center center;
    opacity: 0.85;
  }

  .b2b-v2__copy {
    padding: 24px 24px 32px;
  }

  .b2b-v2__services {
    grid-template-columns: 1fr;
    gap: 14px;
  }
}

@media (max-width: 560px) {
  .b2b-v2__cta {
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .b2b-service-card {
    transition: none;
  }

  .b2b-service-card:hover {
    transform: none;
  }
}
</style>
