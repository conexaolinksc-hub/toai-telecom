<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Clock,
  FileText,
  Headphones,
  Mail,
  MessageCircle,
  Phone,
  Search,
  Wifi,
} from 'lucide-vue-next'
import { useSubpageHeroScrub } from '../composables/useSubpageHeroScrub.js'
import ScrollSequenceCanvas from './ScrollSequenceCanvas.vue'
import BlogTechTipsSection from './BlogTechTipsSection.vue'
import {
  BLOG_TECH_TIPS,
  CHANNELS,
  FAQ_ITEMS,
  buildWhatsAppUrl,
  publicAsset,
} from '../data/siteData.js'

const props = defineProps({
  faqItems: {
    type: Array,
    default: () => FAQ_ITEMS,
  },
  blogPosts: {
    type: Array,
    default: () => BLOG_TECH_TIPS,
  },
  channels: {
    type: Object,
    default: () => CHANNELS,
  },
})

const emit = defineEmits(['navigate-home', 'open-assistant', 'open-blog-post'])

const {
  heroRef: clientHeroRef,
  progress: heroProgress,
  reducedMotion,
} = useSubpageHeroScrub({ totalFrames: 64 })

const mascotSrc = computed(() => publicAsset('images/mascote-tecnico-toai.webp'))
const heroSmileArcSrc = publicAsset('icons/v2/hero-smile-arc.svg')
const faqScenerySrc = publicAsset('images/v2/faq-cenario-watermark.webp')
const faqSceneryRef = ref(null)

let spotRafId = 0
let spotActive = false
let spotCurrentX = 0
let spotCurrentY = 0
let spotTargetX = 0
let spotTargetY = 0

function applySpotlightVars(x, y, active) {
  const el = faqSceneryRef.value
  if (!el) return
  el.style.setProperty('--spot-x', `${x.toFixed(1)}px`)
  el.style.setProperty('--spot-y', `${y.toFixed(1)}px`)
  el.style.setProperty('--spot-active', active ? '1' : '0')
}

function tickSpotlight() {
  spotRafId = 0
  if (!spotActive) return
  const dx = spotTargetX - spotCurrentX
  const dy = spotTargetY - spotCurrentY
  if (Math.abs(dx) < 0.4 && Math.abs(dy) < 0.4) {
    spotCurrentX = spotTargetX
    spotCurrentY = spotTargetY
    applySpotlightVars(spotCurrentX, spotCurrentY, true)
    return
  }
  spotCurrentX += dx * 0.28
  spotCurrentY += dy * 0.28
  applySpotlightVars(spotCurrentX, spotCurrentY, true)
  spotRafId = window.requestAnimationFrame(tickSpotlight)
}

function handleFaqPointerMove(event) {
  if (typeof window === 'undefined' || event?.pointerType === 'touch') return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  const el = faqSceneryRef.value
  if (!el) return

  const rect = el.getBoundingClientRect()
  if (!rect.width || !rect.height) return

  spotTargetX = event.clientX - rect.left
  spotTargetY = event.clientY - rect.top

  if (!spotActive) {
    spotActive = true
    spotCurrentX = spotTargetX
    spotCurrentY = spotTargetY
    applySpotlightVars(spotCurrentX, spotCurrentY, true)
    return
  }

  if (!spotRafId) {
    spotRafId = window.requestAnimationFrame(tickSpotlight)
  }
}

function handleFaqPointerLeave() {
  spotActive = false
  if (spotRafId && typeof window !== 'undefined') {
    window.cancelAnimationFrame(spotRafId)
    spotRafId = 0
  }
  faqSceneryRef.value?.style.setProperty('--spot-active', '0')
}

onBeforeUnmount(() => {
  if (spotRafId && typeof window !== 'undefined') {
    window.cancelAnimationFrame(spotRafId)
    spotRafId = 0
  }
})

const secondCopyHref = computed(() =>
  buildWhatsAppUrl('Olá! Gostaria de solicitar a 2ª via ou o Pix da minha fatura Toaí Telecom.')
)

const supportWhatsappHref = computed(() =>
  buildWhatsAppUrl('Olá! Preciso de suporte técnico com minha internet Toaí Telecom.')
)

function pickDefaultFaqId(list = []) {
  const found = list.find((item) => item.defaultOpen) || list[0]
  return found ? found.id : null
}

const openFaqId = ref(pickDefaultFaqId(props.faqItems))

watch(
  () => props.faqItems,
  (nextItems) => {
    if (!Array.isArray(nextItems) || !nextItems.length) return
    if (!nextItems.some((item) => item.id === openFaqId.value)) {
      openFaqId.value = pickDefaultFaqId(nextItems)
    }
  }
)

function toggleFaq(id) {
  openFaqId.value = openFaqId.value === id ? null : id
}
</script>

<template>
  <div class="client-area">
    <!-- 1. Hero exclusiva da Área do cliente -->
    <section
      id="central-inicio"
      ref="clientHeroRef"
      class="client-hero"
      aria-labelledby="client-hero-title"
    >
      <div class="client-hero__media" aria-hidden="true">
        <div class="client-hero__photo-box">
          <ScrollSequenceCanvas
            frame-prefix="videos/area-cliente/frame-"
            :total-frames="64"
            :progress="heroProgress"
            :active="true"
            :reduced-motion="reducedMotion"
            :focal-x="0.55"
            :focal-y="0.46"
            :mobile-focal-x="0.54"
            :mobile-focal-y="0.24"
            :width="1120"
            :height="630"
            fetchpriority="high"
            :preload-delay-ms="120"
          />
        </div>
        <span class="client-hero__fade"></span>
      </div>

      <img
        :src="heroSmileArcSrc"
        alt=""
        width="680"
        height="274"
        aria-hidden="true"
        class="client-hero__smile-arc"
      />

      <div class="container client-hero__inner">
        <div class="client-hero__copy">
          <button
            type="button"
            class="client-hero__back"
            aria-label="Voltar para o site"
            @click="emit('navigate-home', '#inicio')"
          >
            <ArrowLeft :size="16" :stroke-width="2" aria-hidden="true" />
            <span>Voltar</span>
          </button>

          <h1 id="client-hero-title" class="client-hero__title">
            Área do <span class="client-hero__accent">cliente</span>
          </h1>

          <p class="client-hero__lead">
            Emita sua 2ª via, fale com o suporte e acompanhe seu pedido em um só lugar.
          </p>
        </div>
      </div>
    </section>

    <!-- 2. Atalhos rápidos e canais oficiais -->
    <section class="client-actions-section" aria-label="Atalhos e canais do cliente">
      <div class="container">
        <div class="client-actions-grid">
          <a
            v-reveal="0"
            class="client-action-card"
            :href="secondCopyHref"
            target="_blank"
            rel="noopener noreferrer"
          >
            <div class="client-action-card__head">
              <span class="client-action-card__icon" aria-hidden="true">
                <FileText :size="22" :stroke-width="1.85" />
              </span>
              <h2 class="client-action-card__title">2ª via e Pix</h2>
            </div>
            <span class="client-action-card__cta">
              <span>Pedir no WhatsApp</span>
              <ArrowUpRight :size="15" :stroke-width="2.2" class="client-action-card__cta-arrow" aria-hidden="true" />
            </span>
          </a>

          <a
            v-reveal="60"
            class="client-action-card"
            :href="supportWhatsappHref"
            target="_blank"
            rel="noopener noreferrer"
          >
            <div class="client-action-card__head">
              <span class="client-action-card__icon" aria-hidden="true">
                <Headphones :size="22" :stroke-width="1.85" />
              </span>
              <h2 class="client-action-card__title">Suporte técnico</h2>
            </div>
            <span class="client-action-card__cta">
              <span>Falar com técnico</span>
              <ArrowUpRight :size="15" :stroke-width="2.2" class="client-action-card__cta-arrow" aria-hidden="true" />
            </span>
          </a>

          <button
            v-reveal="120"
            type="button"
            class="client-action-card"
            @click="emit('open-assistant', { resumeMode: true })"
          >
            <div class="client-action-card__head">
              <span class="client-action-card__icon" aria-hidden="true">
                <Search :size="22" :stroke-width="1.85" />
              </span>
              <h2 class="client-action-card__title">Continuar meu pedido</h2>
            </div>
            <span class="client-action-card__cta">
              <span>Consultar código</span>
              <ArrowUpRight :size="15" :stroke-width="2.2" class="client-action-card__cta-arrow" aria-hidden="true" />
            </span>
          </button>

          <button
            v-reveal="180"
            type="button"
            class="client-action-card"
            @click="emit('navigate-home', '#planos')"
          >
            <div class="client-action-card__head">
              <span class="client-action-card__icon" aria-hidden="true">
                <Wifi :size="22" :stroke-width="1.85" />
              </span>
              <h2 class="client-action-card__title">Mudar ou contratar plano</h2>
            </div>
            <span class="client-action-card__cta">
              <span>Ver planos</span>
              <ArrowUpRight :size="15" :stroke-width="2.2" class="client-action-card__cta-arrow" aria-hidden="true" />
            </span>
          </button>
        </div>

        <div v-reveal="80" class="client-channels-bar" role="list" aria-label="Canais de atendimento">
          <a
            role="listitem"
            class="client-channel-item"
            :href="supportWhatsappHref"
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle :size="17" :stroke-width="2" aria-hidden="true" />
            <span>WhatsApp {{ props.channels.whatsappDisplay }}</span>
          </a>

          <a role="listitem" class="client-channel-item" :href="props.channels.phoneHref">
            <Phone :size="17" :stroke-width="2" aria-hidden="true" />
            <span>{{ props.channels.phone0800 }}</span>
          </a>

          <a role="listitem" class="client-channel-item" :href="`mailto:${props.channels.email}`">
            <Mail :size="17" :stroke-width="2" aria-hidden="true" />
            <span>{{ props.channels.email }}</span>
          </a>

          <div role="listitem" class="client-channel-item client-channel-item--static">
            <Clock :size="17" :stroke-width="2" aria-hidden="true" />
            <span>{{ props.channels.serviceHours }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. Perguntas frequentes + Mascote Técnico 3D (inspirado na página de referência) -->
    <section
      id="duvidas"
      class="section section--navy client-faq-section"
      aria-labelledby="client-faq-heading"
      @pointermove="handleFaqPointerMove"
      @pointerleave="handleFaqPointerLeave"
    >

      <div class="container client-faq__grid">
        <div v-reveal class="client-faq__left">
          <header class="client-faq__header">
            <h2 id="client-faq-heading" class="client-faq__title">Perguntas frequentes</h2>
            <p class="client-faq__lead">
              Respostas rápidas para as dúvidas mais comuns do seu dia a dia.
            </p>
          </header>

          <div class="client-faq__list">
            <article
              v-for="item in props.faqItems"
              :key="item.id"
              class="client-faq__item"
              :class="{ 'client-faq__item--open': openFaqId === item.id }"
            >
              <h3 class="client-faq__heading">
                <button
                  :id="`client-faq-trigger-${item.id}`"
                  type="button"
                  class="client-faq__trigger"
                  :aria-expanded="openFaqId === item.id"
                  :aria-controls="`client-faq-panel-${item.id}`"
                  @click="toggleFaq(item.id)"
                >
                  <span class="client-faq__question">{{ item.question }}</span>
                  <span class="client-faq__indicator" aria-hidden="true">
                    <span class="client-faq__plus-icon"></span>
                  </span>
                </button>
              </h3>

              <div
                :id="`client-faq-panel-${item.id}`"
                role="region"
                :aria-labelledby="`client-faq-trigger-${item.id}`"
                :aria-hidden="openFaqId !== item.id"
                class="client-faq__collapse"
                :class="{ 'client-faq__collapse--open': openFaqId === item.id }"
              >
                <div class="client-faq__collapse-inner">
                  <p class="client-faq__answer">{{ item.answer }}</p>
                </div>
              </div>
            </article>
          </div>

          <div class="client-faq__cta-wrap">
            <a
              class="btn btn--mint"
              :href="supportWhatsappHref"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Chamar suporte no WhatsApp</span>
              <ArrowRight :size="18" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div v-reveal="90" class="client-faq__right">
          <div ref="faqSceneryRef" class="client-faq__scenery" aria-hidden="true">
            <img
              :src="faqScenerySrc"
              alt=""
              width="770"
              height="506"
              loading="lazy"
              decoding="async"
              class="client-faq__scenery-img"
            />
          </div>

          <div class="client-faq__mascot-stage">
            <img
              :src="mascotSrc"
              alt="Técnico Toaí Telecom segurando cabo de fibra óptica e tablet"
              width="540"
              height="960"
              loading="lazy"
              class="client-faq__mascot"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- 4. Atalho para o Blog Dicas do Técnico -->
    <BlogTechTipsSection
      :posts="props.blogPosts"
      @open-blog-post="(slug) => emit('open-blog-post', slug)"
    />
  </div>
</template>

<style scoped>
/* 1. HERO DA ÁREA DO CLIENTE */
.client-hero {
  position: relative;
  overflow: hidden;
  background-color: var(--brand-navy-deep);
  color: var(--text-inverse);
  min-height: 400px;
  padding-block: clamp(48px, 5vw, 72px);
  display: flex;
  align-items: center;
}

.client-hero__media {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(65%, 920px);
  overflow: hidden;
  z-index: 0;
  pointer-events: none;
}

.client-hero__photo-box {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.client-hero__fade {
  position: absolute;
  inset: 0;
  z-index: 2;
  background: linear-gradient(
    90deg,
    #020F53 0%,
    #020F53 14%,
    rgba(2, 15, 83, 0.84) 26%,
    rgba(2, 15, 83, 0.34) 38%,
    rgba(2, 15, 83, 0) 50%
  );
}

.client-hero__smile-arc {
  position: absolute;
  left: -46px;
  top: 96px;
  width: 680px;
  height: 274px;
  max-width: none;
  z-index: 2;
  transform: rotate(11.7deg);
  transform-origin: 0 0;
  opacity: 0.63;
  pointer-events: none;
  user-select: none;
}

.client-hero__inner {
  position: relative;
  z-index: 3;
}

.client-hero__copy {
  max-width: 580px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-4);
}

.client-hero__back {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 8px 14px;
  border-radius: 10px 10px 10px 2px;
  background-color: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.22);
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: 700;
  color: #E8F0FF;
  transition:
    background-color var(--duration-fast) var(--ease-studio),
    border-color var(--duration-fast) var(--ease-studio),
    color var(--duration-fast) var(--ease-studio),
    transform var(--duration-fast) var(--ease-studio);
}

.client-hero__back:hover {
  background-color: rgba(255, 255, 255, 0.16);
  border-color: rgba(255, 255, 255, 0.6);
  color: var(--text-inverse);
  transform: translateX(-3px);
}

.client-hero__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(2.35rem, 4.8vw, 3.85rem);
  font-weight: 900;
  line-height: 0.98;
  letter-spacing: -0.036em;
  color: var(--text-inverse);
}

.client-hero__accent {
  color: #A8D5FF;
}

.client-hero__lead {
  margin: 0;
  font-family: var(--font-body);
  font-size: clamp(1rem, 1.35vw, 1.2rem);
  line-height: 1.5;
  color: #E8F0FF;
  max-width: 48ch;
}

/* 2. ATALHOS RÁPIDOS + CANAIS */
.client-actions-section {
  background-color: var(--surface-ice);
  padding-block: clamp(40px, 4.4vw, 56px);
}

.client-actions-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 15px;
  align-items: stretch;
}

.client-action-card {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  padding: 22px;
  border-radius: 24px 24px 24px 2px;
  background-color: var(--surface-paper);
  border: 1px solid var(--border-line);
  box-shadow: 0 6px 14px rgba(2, 15, 83, 0.04);
  text-align: left;
  transition:
    transform var(--duration-normal) var(--ease-studio),
    box-shadow var(--duration-normal) var(--ease-studio),
    border-color var(--duration-fast) var(--ease-studio);
}

.client-action-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
  border-color: var(--brand-blue);
}

.client-action-card__head {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
}

.client-action-card__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: 12px;
  background-color: #EDF3FF;
  color: var(--brand-link-blue);
  transition:
    background-color var(--duration-fast) var(--ease-studio),
    color var(--duration-fast) var(--ease-studio);
}

.client-action-card:hover .client-action-card__icon {
  background-color: var(--brand-blue);
  color: var(--text-inverse);
}

.client-action-card__title {
  margin: 0;
  min-width: 0;
  font-family: var(--font-display);
  font-size: 17px;
  font-weight: 700;
  line-height: 1.25;
  color: var(--text-navy);
}

.client-action-card__cta {
  margin-top: auto;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 800;
  line-height: 1.2;
  color: var(--brand-link-blue);
  transition: color var(--duration-fast) var(--ease-studio);
}

.client-action-card__cta-arrow {
  transition: transform var(--duration-fast) var(--ease-studio);
}

.client-action-card:hover .client-action-card__cta,
.client-action-card:focus-visible .client-action-card__cta {
  color: var(--text-navy);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.client-action-card:hover .client-action-card__cta-arrow,
.client-action-card:focus-visible .client-action-card__cta-arrow {
  transform: translate(2px, -2px);
}

.client-channels-bar {
  margin-top: 24px;
  padding: 18px 24px;
  border-radius: 20px 20px 20px 0;
  background-color: var(--surface-paper);
  border: 1px solid var(--border-line);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3) var(--space-6);
}

.client-channel-item {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--font-body);
  font-size: 13.5px;
  font-weight: 700;
  color: var(--text-navy);
  font-variant-numeric: tabular-nums;
  transition:
    color var(--duration-fast) var(--ease-studio),
    transform var(--duration-fast) var(--ease-studio);
}

.client-channel-item :deep(svg) {
  color: var(--brand-blue);
  flex-shrink: 0;
}

.client-channel-item:not(.client-channel-item--static):hover {
  color: var(--brand-blue);
  transform: translateY(-1px);
}

.client-channel-item--static {
  color: var(--text-navy);
  font-weight: 700;
}

/* 3. PERGUNTAS FREQUENTES + MASCOTE 3D */
.client-faq-section {
  position: relative;
  overflow: hidden;
  background-color: #041984;
}

.client-faq__grid {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1.32fr) minmax(260px, 0.68fr);
  gap: clamp(28px, 4vw, 56px);
  align-items: center;
}

.client-faq__left {
  position: relative;
  z-index: 3;
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.client-faq__header {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.client-faq__title {
  margin: 0;
  font-size: var(--text-heading);
  line-height: var(--leading-heading);
  letter-spacing: var(--tracking-heading);
  color: var(--text-inverse);
}

.client-faq__lead {
  margin: 0;
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: var(--text-inverse-muted);
  max-width: 52ch;
}

.client-faq__list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.client-faq__item {
  position: relative;
  overflow: hidden;
  border-radius: 18px 18px 18px 2px;
  background-color: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.22);
  padding-inline: clamp(18px, 2.2vw, 24px);
  transition:
    background-color var(--duration-fast) var(--ease-studio),
    border-color var(--duration-fast) var(--ease-studio),
    transform var(--duration-fast) var(--ease-studio);
}

.client-faq__item::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 3px;
  background-color: var(--cta-orange);
  transform: scaleY(0);
  transform-origin: top center;
  transition: transform var(--duration-normal) var(--ease-studio);
  pointer-events: none;
}

.client-faq__item:hover {
  background-color: rgba(255, 255, 255, 0.12);
  border-color: rgba(158, 208, 255, 0.34);
  transform: translateY(-1px);
}

.client-faq__item--open {
  background-color: rgba(255, 255, 255, 0.13);
  border-color: rgba(21, 132, 232, 0.56);
}

.client-faq__item--open::before {
  transform: scaleY(1);
}

.client-faq__heading {
  margin: 0;
  font-size: var(--text-body);
}

.client-faq__trigger {
  width: 100%;
  padding-block: 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  text-align: left;
}

.client-faq__question {
  font-family: var(--font-display);
  font-size: var(--text-body);
  font-weight: 600;
  line-height: var(--leading-body);
  color: var(--text-inverse);
}

.client-faq__item--open .client-faq__question {
  font-weight: 700;
}

.client-faq__indicator {
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  border-radius: var(--radius-pill);
  background-color: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.25);
  color: var(--text-inverse);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition:
    background-color var(--duration-normal) var(--ease-studio),
    border-color var(--duration-normal) var(--ease-studio),
    transform var(--duration-fast) var(--ease-studio);
}

.client-faq__trigger:hover .client-faq__indicator {
  border-color: var(--brand-blue-soft);
  transform: scale(1.06);
}

.client-faq__item--open .client-faq__indicator {
  background-color: var(--brand-blue);
  border-color: var(--brand-blue);
}

.client-faq__plus-icon {
  position: relative;
  width: 13px;
  height: 13px;
  display: block;
}

.client-faq__plus-icon::before,
.client-faq__plus-icon::after {
  content: '';
  position: absolute;
  border-radius: 2px;
  background-color: currentColor;
  transition:
    transform var(--duration-normal) var(--ease-studio),
    opacity var(--duration-fast) var(--ease-studio);
}

.client-faq__plus-icon::before {
  top: 50%;
  left: 0;
  right: 0;
  height: 2px;
  transform: translateY(-50%) rotate(0deg);
}

.client-faq__plus-icon::after {
  left: 50%;
  top: 0;
  bottom: 0;
  width: 2px;
  transform: translateX(-50%) rotate(0deg) scaleY(1);
}

.client-faq__item--open .client-faq__plus-icon::before {
  transform: translateY(-50%) rotate(180deg);
}

.client-faq__item--open .client-faq__plus-icon::after {
  transform: translateX(-50%) rotate(90deg) scaleY(0);
  opacity: 0;
}

.client-faq__collapse {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition:
    grid-template-rows var(--duration-normal) var(--ease-studio),
    opacity var(--duration-fast) var(--ease-studio);
}

.client-faq__collapse--open {
  grid-template-rows: 1fr;
  opacity: 1;
}

.client-faq__collapse-inner {
  overflow: hidden;
}

.client-faq__answer {
  margin: 0;
  padding-bottom: 1rem;
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: var(--text-inverse-muted);
  max-width: 58ch;
  transform: translateY(-4px);
  transition: transform var(--duration-normal) var(--ease-studio);
}

.client-faq__collapse--open .client-faq__answer {
  transform: translateY(0);
}

.client-faq__cta-wrap {
  display: flex;
  align-items: center;
  padding-top: var(--space-1);
}

.client-faq__cta-wrap .btn--mint {
  border-radius: 14px 14px 14px 0;
  padding: 14px 24px;
  font-family: var(--font-display);
  font-size: 15.5px;
  color: var(--brand-navy);
}

.client-faq__right {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.client-faq__scenery {
  position: absolute;
  left: 46%;
  top: 53%;
  width: clamp(650px, 60vw, 884px);
  aspect-ratio: 770 / 506;
  transform: translate(-50%, -50%);
  z-index: 0;
  pointer-events: none;
  user-select: none;
  opacity: calc(var(--spot-active, 0) * 0.54);
  transition: opacity 340ms var(--ease-studio);
  -webkit-mask-image: radial-gradient(
    circle 255px at var(--spot-x, -999px) var(--spot-y, -999px),
    rgba(0, 0, 0, 1) 0%,
    rgba(0, 0, 0, 0.85) 34%,
    rgba(0, 0, 0, 0.34) 68%,
    rgba(0, 0, 0, 0) 100%
  );
  mask-image: radial-gradient(
    circle 255px at var(--spot-x, -999px) var(--spot-y, -999px),
    rgba(0, 0, 0, 1) 0%,
    rgba(0, 0, 0, 0.85) 34%,
    rgba(0, 0, 0, 0.34) 68%,
    rgba(0, 0, 0, 0) 100%
  );
  will-change: opacity;
}

.client-faq__scenery-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.client-faq__mascot-stage {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  width: min(100%, 340px);
}

.client-faq__mascot {
  position: relative;
  z-index: 1;
  width: 100%;
  max-height: 520px;
  object-fit: contain;
  display: block;
  filter: drop-shadow(0 20px 36px rgba(1, 10, 59, 0.42));
  transition: transform 420ms var(--ease-studio);
}

.client-faq__mascot-stage:hover .client-faq__mascot {
  transform: translateY(-6px);
}

@media (max-width: 1024px) {
  .client-actions-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .client-faq__grid {
    grid-template-columns: 1fr;
    gap: var(--space-6);
  }

  .client-faq__mascot-stage {
    width: min(100%, 260px);
  }

  .client-faq__mascot {
    max-height: 390px;
  }
}

@media (max-width: 768px) {
  .client-hero {
    min-height: 380px;
    align-items: flex-end;
    padding-top: 120px;
    padding-bottom: 36px;
  }

  .client-hero__smile-arc {
    left: -54px;
    top: auto;
    bottom: -26px;
    width: 440px;
    height: auto;
    transform-origin: center center;
    opacity: 0.72;
  }

  .client-hero__media {
    top: 0;
    bottom: auto;
    width: 100%;
    height: 68%;
  }

  .client-hero__photo-box {
    top: 0;
    height: 100%;
    transform: none;
    will-change: auto;
  }

  .client-hero__fade {
    background: linear-gradient(
      180deg,
      rgba(2, 15, 83, 0.14) 0%,
      rgba(2, 15, 83, 0.22) 38%,
      rgba(2, 15, 83, 0.88) 74%,
      #020F53 100%
    );
  }
}

@media (max-width: 560px) {
  .client-actions-grid {
    grid-template-columns: 1fr;
  }

  .client-faq__cta-wrap .btn {
    width: 100%;
  }
}

@media (hover: none) {
  .client-faq__scenery {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .client-hero__photo-box {
    top: 0;
    height: 100%;
    transform: none;
    will-change: auto;
  }

  .client-faq__scenery {
    display: none;
  }
}
</style>
