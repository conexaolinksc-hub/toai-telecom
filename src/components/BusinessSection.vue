<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { ArrowRight, ArrowUpRight } from 'lucide-vue-next'
import { usePointerGlow } from '../composables/usePointerGlow.js'
import { useScrollDepth } from '../composables/useScrollDepth.js'
import { BUSINESS_SOLUTIONS, CHANNELS, publicAsset } from '../data/siteData.js'

const { onPointerMove: handleGlowMove, onPointerLeave: handleGlowLeave } = usePointerGlow()
const businessRef = ref(null)
useScrollDepth(businessRef, { mode: 'section' })

const props = defineProps({
  solutions: {
    type: Array,
    default: () => BUSINESS_SOLUTIONS,
  },
  channels: {
    type: Object,
    default: () => CHANNELS,
  },
})

const emit = defineEmits(['open-b2b'])

const BG_SWITCH_INTERVAL_MS = 8000

const backgroundSlides = [
  {
    id: 'eventos',
    bgSrc: publicAsset('images/empresas-eventos-bg.webp'),
    fgSrc: publicAsset('images/empresas-eventos-fg.png'),
    width: 1024,
    height: 571,
    alt: 'Equipe operando transmissão e internet em evento ao vivo pela Toaí Telecom',
    photoClass: 'b2b-banner__photo--events',
  },
  {
    id: 'hotelaria',
    bgSrc: publicAsset('images/empresas-hotelaria-bg.jpg'),
    fgSrc: publicAsset('images/empresas-hotelaria-fg.png'),
    width: 1024,
    height: 317,
    alt: 'Hóspedes e recepção de hotel conectados com internet Toaí Telecom',
    photoClass: 'b2b-banner__photo--hotel',
  },
]

const activeBgIndex = ref(0)
let bgIntervalId = null

const FALLBACK_CORPORATE_ROWS = [
  {
    id: 'link-dedicado',
    subject: 'link-dedicado',
    title: 'Link dedicado',
    description: 'Conexão exclusiva com IP fixo e suporte prioritário.',
  },
  {
    id: 'internet-empresarial',
    subject: 'internet-empresarial',
    title: 'Internet para empresas',
    description: 'Wi-Fi bem distribuído e atendimento rápido para sua equipe.',
  },
  {
    id: 'hotelaria-pousadas',
    subject: 'hotelaria',
    title: 'Hotelaria e pousadas',
    description: 'Cobertura de alta performance nos quartos e áreas comuns.',
  },
  {
    id: 'eventos',
    subject: 'eventos',
    title: 'Eventos',
    description: 'Internet temporária para feiras, shows, vendas e lives.',
  },
]

const corporateRows = computed(() => {
  if (Array.isArray(props.solutions) && props.solutions.length >= 4) {
    return props.solutions.slice(0, 4)
  }
  return FALLBACK_CORPORATE_ROWS
})

function openB2b(subject = 'projeto-corporativo') {
  emit('open-b2b', { subject })
}

onMounted(() => {
  if (typeof window === 'undefined') return
  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (prefersReduced) return

  bgIntervalId = window.setInterval(() => {
    activeBgIndex.value = (activeBgIndex.value + 1) % backgroundSlides.length
  }, BG_SWITCH_INTERVAL_MS)
})

onBeforeUnmount(() => {
  if (bgIntervalId !== null && typeof window !== 'undefined') {
    window.clearInterval(bgIntervalId)
    bgIntervalId = null
  }
})
</script>

<template>
  <section
    id="empresas"
    ref="businessRef"
    class="section section--primary business-v3"
    aria-labelledby="empresas-v3-heading"
  >
    <div class="container">
      <div
        v-reveal
        class="b2b-banner"
        @pointermove="handleGlowMove"
        @pointerleave="handleGlowLeave"
      >
        <span class="b2b-banner__glow" aria-hidden="true"></span>
        <span class="b2b-banner__pointer-glow" aria-hidden="true"></span>
        <img
          :src="publicAsset('brand/smile-arc.svg')"
          alt=""
          aria-hidden="true"
          width="160"
          height="58"
          class="b2b-banner__arc"
          loading="lazy"
        />

        <div class="b2b-banner__media">
          <div
            v-for="(slide, idx) in backgroundSlides"
            :key="slide.id"
            class="b2b-slide-layer"
            :class="{ 'is-active': idx === activeBgIndex }"
            :aria-hidden="idx !== activeBgIndex ? 'true' : undefined"
          >
            <div class="b2b-depth__layer b2b-depth__layer--bg">
              <img
                :src="slide.bgSrc"
                alt=""
                :width="slide.width"
                :height="slide.height"
                loading="lazy"
                decoding="async"
                class="b2b-banner__photo"
                :class="slide.photoClass"
              />
            </div>
            <div class="b2b-depth__atmo"></div>
            <div class="b2b-depth__layer b2b-depth__layer--fg">
              <img
                :src="slide.fgSrc"
                :alt="idx === activeBgIndex ? slide.alt : ''"
                :width="slide.width"
                :height="slide.height"
                loading="lazy"
                decoding="async"
                class="b2b-banner__photo b2b-banner__photo--fg"
                :class="slide.photoClass"
              />
            </div>
          </div>
          <span class="b2b-banner__fade" aria-hidden="true"></span>
        </div>

        <div class="b2b-banner__editorial">
          <div class="b2b-banner__header">
            <h2 id="empresas-v3-heading" class="b2b-banner__title">
              Internet para empresas, hotelaria e eventos.
            </h2>
            <p class="b2b-banner__lead">
              Conexão sob medida para comércios, escritórios, hotéis e eventos.
            </p>
          </div>

          <div class="hairline-list hairline-list--inverse b2b-banner__list" role="list">
            <button
              v-for="item in corporateRows"
              :key="item.id"
              type="button"
              role="listitem"
              class="hairline-row b2b-banner__row"
              @click="openB2b(item.subject)"
            >
              <div class="b2b-banner__row-copy">
                <h3 class="b2b-banner__row-title">{{ item.title }}</h3>
                <p class="b2b-banner__row-desc">{{ item.description }}</p>
              </div>
              <span class="circle-arrow b2b-banner__arrow" aria-hidden="true">
                <ArrowUpRight :size="18" :stroke-width="2" />
              </span>
            </button>
          </div>

          <div class="b2b-banner__cta">
            <button
              type="button"
              class="btn btn--cta"
              @click="openB2b('projeto-corporativo')"
            >
              <span>Falar com um consultor</span>
              <ArrowRight :size="18" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.b2b-banner {
  position: relative;
  border-radius: 24px;
  overflow: hidden;
  background-color: #03124F;
  color: var(--text-inverse);
  display: grid;
  grid-template-columns: minmax(0, 0.98fr) minmax(0, 1.02fr);
  align-items: center;
  min-height: 480px;
  box-shadow: var(--shadow-md);
}

.b2b-banner__glow {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: radial-gradient(
    circle at 14% 20%,
    rgba(21, 132, 232, 0.20) 0%,
    rgba(21, 132, 232, 0) 48%
  );
  pointer-events: none;
}

.b2b-banner__pointer-glow {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: radial-gradient(
    circle 360px at var(--mx, 24%) var(--my, 38%),
    rgba(21, 132, 232, 0.22),
    transparent 72%
  );
  opacity: calc(var(--glow-active, 0) * 1);
  transition: opacity 280ms var(--ease-studio);
  pointer-events: none;
}

.b2b-banner__arc {
  position: absolute;
  left: -24px;
  bottom: -18px;
  width: 185px;
  height: auto;
  opacity: 0.10;
  z-index: 1;
  pointer-events: none;
  user-select: none;
  transition:
    transform 480ms var(--ease-studio),
    opacity 320ms var(--ease-studio);
}

.b2b-banner:hover .b2b-banner__arc {
  transform: translate(4px, -4px) rotate(4deg);
  opacity: 0.16;
}

.b2b-banner__media {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 74%;
  z-index: 0;
  overflow: hidden;
}

.b2b-slide-layer {
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 750ms var(--ease-studio);
  pointer-events: none;
}

.b2b-slide-layer.is-active {
  opacity: 1;
}

.b2b-depth__layer {
  position: absolute;
  inset: 0;
  will-change: transform;
  pointer-events: none;
}

.b2b-depth__layer--bg {
  transform: translate3d(
      calc((var(--sc-p, 0.5) - 0.5) * -14px),
      calc((var(--sc-p, 0.5) - 0.5) * -8px),
      0
    )
    scale(calc(1.02 + (var(--sc-p, 0.5) - 0.5) * 0.03));
  transform-origin: 65% 55%;
}

.b2b-depth__atmo {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    circle at 74% 38%,
    rgba(21, 132, 232, 0.20) 0%,
    rgba(3, 18, 79, 0.34) 74%
  );
  opacity: calc(0.18 + var(--sc-p, 0.5) * 0.54);
  pointer-events: none;
}

.b2b-depth__layer--fg {
  transform: translate3d(
      calc((var(--sc-p, 0.5) - 0.5) * 16px),
      calc((var(--sc-p, 0.5) - 0.5) * 4px),
      0
    )
    scale(calc(1.01 + (var(--sc-p, 0.5) - 0.5) * 0.055));
  transform-origin: 70% 100%;
}

.b2b-banner__photo {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  object-fit: cover;
  display: block;
}

.b2b-banner__photo--events {
  object-position: 62% center;
}

.b2b-banner__photo--hotel {
  object-position: right center;
}

.b2b-banner__fade {
  position: absolute;
  inset: -2px;
  background: linear-gradient(
    90deg,
    #03124F 0%,
    #03124F 22%,
    rgba(3, 18, 79, 0.94) 33%,
    rgba(3, 18, 79, 0.72) 45%,
    rgba(3, 18, 79, 0.36) 57%,
    rgba(3, 18, 79, 0.12) 69%,
    rgba(3, 18, 79, 0) 82%
  );
  pointer-events: none;
}

.b2b-banner__editorial {
  position: relative;
  z-index: 2;
  grid-column: 1;
  padding: clamp(28px, 3.6vw, 48px);
  padding-right: clamp(20px, 2.5vw, 32px);
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--space-5);
}

.b2b-banner__header {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.b2b-banner__title {
  margin: 0;
  font-size: var(--text-heading);
  line-height: var(--leading-heading);
  letter-spacing: var(--tracking-heading);
  color: var(--text-inverse);
}

.b2b-banner__lead {
  margin: 0;
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: var(--text-inverse-muted);
  max-width: 46ch;
}

.b2b-banner__row {
  width: 100%;
  padding-block: 0.75rem;
  padding-inline: 10px;
  margin-inline: -10px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  text-align: left;
  transition: background-color var(--duration-fast) var(--ease-studio);
}

.b2b-banner__row:hover,
.b2b-banner__row:focus-visible {
  background-color: rgba(255, 255, 255, 0.04);
}

.b2b-banner__row-copy {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  max-width: 46ch;
  transition: transform var(--duration-normal) var(--ease-studio);
}

.b2b-banner__row:hover .b2b-banner__row-copy,
.b2b-banner__row:focus-visible .b2b-banner__row-copy {
  transform: translateX(6px);
}

.b2b-banner__row-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: var(--text-body);
  font-weight: 700;
  line-height: var(--leading-tight);
  color: var(--text-inverse);
  transition: color var(--duration-fast) var(--ease-studio);
}

.b2b-banner__row:hover .b2b-banner__row-title,
.b2b-banner__row:focus-visible .b2b-banner__row-title {
  color: var(--brand-blue-soft);
}

.b2b-banner__row-desc {
  margin: 0;
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: var(--text-inverse-muted);
}

.b2b-banner__arrow {
  border-color: rgba(255, 255, 255, 0.28);
  color: var(--text-inverse);
}

.b2b-banner__cta {
  display: flex;
  align-items: center;
}

@media (max-width: 960px) {
  .b2b-banner {
    grid-template-columns: 1fr;
    min-height: 0;
  }

  .b2b-banner__media {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 10;
  }

  .b2b-banner__photo--events {
    object-position: 56% center;
  }

  .b2b-banner__photo--hotel {
    object-position: 78% center;
  }

  .b2b-banner__fade {
    background: linear-gradient(
      180deg,
      rgba(3, 18, 79, 0) 52%,
      rgba(3, 18, 79, 0.68) 80%,
      #03124F 100%
    );
  }

  .b2b-banner__editorial {
    padding: var(--space-5) var(--space-5) var(--space-6);
    gap: var(--space-4);
  }
}

@media (max-width: 560px) {
  .b2b-banner__cta .btn {
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .b2b-slide-layer {
    transition: none;
  }

  .b2b-depth__layer--bg,
  .b2b-depth__layer--fg {
    transform: none !important;
    will-change: auto;
  }
}
</style>
