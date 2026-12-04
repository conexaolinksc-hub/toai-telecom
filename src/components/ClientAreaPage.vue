<script setup>
import { computed, ref, watch } from 'vue'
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
import { usePointerGlow } from '../composables/usePointerGlow.js'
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

const emit = defineEmits(['navigate-home', 'open-assistant'])

const { onPointerMove: handleGlowMove, onPointerLeave: handleGlowLeave } = usePointerGlow()

const supportPhotoSrc = computed(() => publicAsset('images/atendimento-toai.webp'))
const mascotSrc = computed(() => publicAsset('images/mascote-tecnico-toai.png'))
const smileArcSrc = computed(() => publicAsset('brand/smile-arc.svg'))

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
    <section id="central-inicio" class="client-hero" aria-labelledby="client-hero-title">
      <div class="client-hero__media" aria-hidden="true">
        <img
          :src="supportPhotoSrc"
          alt=""
          width="1200"
          height="900"
          fetchpriority="high"
          class="client-hero__photo"
        />
        <span class="client-hero__fade"></span>
      </div>

      <div class="container client-hero__inner">
        <div class="client-hero__copy">
          <button
            type="button"
            class="client-hero__back"
            @click="emit('navigate-home', '#inicio')"
          >
            <ArrowLeft :size="16" :stroke-width="2" aria-hidden="true" />
            <span>Voltar para o site</span>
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
    <section class="section section--secondary client-actions-section" aria-label="Atalhos e canais do cliente">
      <div class="container">
        <div class="client-actions-grid">
          <a
            v-reveal="0"
            class="client-action-card"
            :href="secondCopyHref"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span class="icon-box" aria-hidden="true">
              <FileText :size="20" :stroke-width="2" />
            </span>
            <div class="client-action-card__copy">
              <h2 class="client-action-card__title">2ª via e Pix</h2>
              <p class="client-action-card__desc">Receba sua fatura pelo WhatsApp na hora.</p>
            </div>
            <span class="circle-arrow client-action-card__arrow" aria-hidden="true">
              <ArrowUpRight :size="18" :stroke-width="2" />
            </span>
          </a>

          <a
            v-reveal="60"
            class="client-action-card"
            :href="supportWhatsappHref"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span class="icon-box" aria-hidden="true">
              <Headphones :size="20" :stroke-width="2" />
            </span>
            <div class="client-action-card__copy">
              <h2 class="client-action-card__title">Suporte técnico</h2>
              <p class="client-action-card__desc">Fale direto com nossa equipe técnica.</p>
            </div>
            <span class="circle-arrow client-action-card__arrow" aria-hidden="true">
              <ArrowUpRight :size="18" :stroke-width="2" />
            </span>
          </a>

          <button
            v-reveal="120"
            type="button"
            class="client-action-card"
            @click="emit('open-assistant', { resumeMode: true })"
          >
            <span class="icon-box" aria-hidden="true">
              <Search :size="20" :stroke-width="2" />
            </span>
            <div class="client-action-card__copy">
              <h2 class="client-action-card__title">Continuar meu pedido</h2>
              <p class="client-action-card__desc">Consulte pelo código para seguir de onde parou.</p>
            </div>
            <span class="circle-arrow client-action-card__arrow" aria-hidden="true">
              <ArrowUpRight :size="18" :stroke-width="2" />
            </span>
          </button>

          <button
            v-reveal="180"
            type="button"
            class="client-action-card"
            @click="emit('navigate-home', '#planos')"
          >
            <span class="icon-box" aria-hidden="true">
              <Wifi :size="20" :stroke-width="2" />
            </span>
            <div class="client-action-card__copy">
              <h2 class="client-action-card__title">Mudar ou contratar plano</h2>
              <p class="client-action-card__desc">Veja planos de 100, 300 e 600 Mega.</p>
            </div>
            <span class="circle-arrow client-action-card__arrow" aria-hidden="true">
              <ArrowUpRight :size="18" :stroke-width="2" />
            </span>
          </button>
        </div>

        <div v-reveal="80" class="client-channels-bar hairline-list" role="list" aria-label="Canais de atendimento">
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
      @pointermove="handleGlowMove"
      @pointerleave="handleGlowLeave"
    >
      <span class="client-faq__pointer-glow" aria-hidden="true"></span>
      <img
        :src="smileArcSrc"
        alt=""
        aria-hidden="true"
        width="160"
        height="58"
        class="client-faq__smile"
        loading="lazy"
      />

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
              class="btn btn--cta"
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
          <div class="client-faq__mascot-stage">
            <span class="client-faq__mascot-aura" aria-hidden="true"></span>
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
    <BlogTechTipsSection :posts="props.blogPosts" />
  </div>
</template>

<style scoped>
/* 1. HERO DA ÁREA DO CLIENTE */
.client-hero {
  position: relative;
  overflow: hidden;
  background-color: var(--brand-navy-deep);
  color: var(--text-inverse);
  min-height: 360px;
  padding-top: calc(var(--header-height) + 42px);
  padding-bottom: clamp(44px, 5vw, 68px);
  display: flex;
  align-items: center;
}

.client-hero__media {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 68%;
  z-index: 0;
  pointer-events: none;
}

.client-hero__photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 62% 24%;
  display: block;
}

.client-hero__fade {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(
      180deg,
      rgba(2, 15, 83, 0.28) 0%,
      rgba(2, 15, 83, 0) 24%,
      rgba(2, 15, 83, 0.56) 100%
    ),
    linear-gradient(
      90deg,
      #020F53 0%,
      #020F53 26%,
      rgba(3, 18, 92, 0.94) 40%,
      rgba(4, 25, 132, 0.54) 58%,
      rgba(4, 25, 132, 0.14) 82%,
      rgba(4, 25, 132, 0.08) 100%
    );
}

.client-hero__inner {
  position: relative;
  z-index: 1;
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
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--brand-blue-soft);
  transition:
    color var(--duration-fast) var(--ease-studio),
    transform var(--duration-fast) var(--ease-studio);
}

.client-hero__back:hover {
  color: var(--text-inverse);
  transform: translateX(-3px);
}

.client-hero__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(2.35rem, 4.8vw, 3.85rem);
  font-weight: 800;
  line-height: 1.02;
  letter-spacing: -0.035em;
  color: var(--text-inverse);
}

.client-hero__accent {
  color: #8DC9FF;
}

.client-hero__lead {
  margin: 0;
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: var(--text-inverse-muted);
  max-width: 48ch;
}

/* 2. ATALHOS RÁPIDOS + CANAIS */
.client-actions-section {
  padding-block: clamp(32px, 3.8vw, 48px);
}

.client-actions-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: clamp(14px, 1.8vw, 20px);
}

.client-action-card {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-3);
  padding: clamp(18px, 2vw, 22px);
  border-radius: 18px;
  background-color: var(--surface-primary);
  border: 1px solid rgba(4, 25, 132, 0.08);
  box-shadow: var(--shadow-xs);
  text-align: left;
  transition:
    transform var(--duration-normal) var(--ease-studio),
    box-shadow var(--duration-normal) var(--ease-studio),
    border-color var(--duration-normal) var(--ease-studio);
}

.client-action-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
  border-color: rgba(21, 132, 232, 0.34);
}

.client-action-card__copy {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.client-action-card__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: var(--text-body);
  font-weight: 700;
  line-height: var(--leading-tight);
  color: var(--brand-navy);
}

.client-action-card__desc {
  margin: 0;
  font-size: var(--text-sm);
  line-height: var(--leading-sm);
  color: var(--text-secondary);
}

.client-action-card__arrow {
  margin-top: auto;
  width: 38px;
  height: 38px;
}

.client-channels-bar {
  margin-top: clamp(20px, 2.5vw, 28px);
  padding-top: clamp(16px, 2vw, 22px);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3) var(--space-6);
  border-bottom: 1px solid var(--hairline);
  padding-bottom: clamp(16px, 2vw, 22px);
}

.client-channel-item {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--brand-navy);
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
  color: var(--text-secondary);
  font-weight: 500;
}

/* 3. PERGUNTAS FREQUENTES + MASCOTE 3D */
.client-faq-section {
  position: relative;
  overflow: hidden;
  background: linear-gradient(158deg, #041984 0%, #020F53 100%);
}

.client-faq__pointer-glow {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    circle 360px at var(--mx, 28%) var(--my, 42%),
    rgba(21, 132, 232, 0.22),
    transparent 72%
  );
  opacity: calc(var(--glow-active, 0) * 1);
  transition: opacity 280ms var(--ease-studio);
  pointer-events: none;
}

.client-faq__smile {
  position: absolute;
  right: -28px;
  bottom: -24px;
  width: clamp(180px, 22vw, 280px);
  height: auto;
  opacity: 0.14;
  pointer-events: none;
  user-select: none;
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
  border-radius: 16px;
  background-color: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(158, 208, 255, 0.16);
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
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border-radius: var(--radius-pill);
  border: 1.5px solid rgba(158, 208, 255, 0.36);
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

.client-faq__right {
  display: flex;
  align-items: center;
  justify-content: center;
}

.client-faq__mascot-stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: min(100%, 340px);
}

.client-faq__mascot-aura {
  position: absolute;
  inset: 8% 4% 4%;
  border-radius: 50%;
  background: radial-gradient(
    circle at 50% 42%,
    rgba(21, 132, 232, 0.34) 0%,
    rgba(21, 132, 232, 0.08) 54%,
    transparent 74%
  );
  pointer-events: none;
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
    min-height: 310px;
    align-items: flex-end;
    padding-top: calc(var(--header-height) + 72px);
    padding-bottom: 36px;
  }

  .client-hero__media {
    width: 100%;
  }

  .client-hero__fade {
    background: linear-gradient(
      180deg,
      rgba(2, 15, 83, 0.25) 0%,
      rgba(2, 15, 83, 0.48) 38%,
      rgba(2, 15, 83, 0.94) 70%,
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
</style>
