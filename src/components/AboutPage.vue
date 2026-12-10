<script setup>
import { computed } from 'vue'
import { useSubpageHeroScrub } from '../composables/useSubpageHeroScrub.js'
import ScrollSequenceCanvas from './ScrollSequenceCanvas.vue'
import {
  ArrowLeft,
  ArrowRight,
  Cpu,
  Eye,
  Gauge,
  HeartHandshake,
  Mail,
  ShieldCheck,
  Target,
} from 'lucide-vue-next'
import {
  ABOUT_PAGE_DATA,
  CHANNELS,
  buildWhatsAppUrl,
  publicAsset,
} from '../data/siteData.js'

const props = defineProps({
  aboutData: {
    type: Object,
    default: () => ABOUT_PAGE_DATA,
  },
  channels: {
    type: Object,
    default: () => CHANNELS,
  },
})

const emit = defineEmits(['navigate-home'])

const {
  heroRef: aboutHeroRef,
  progress: heroProgress,
  reducedMotion,
} = useSubpageHeroScrub({ totalFrames: 64 })

const heroSmileArcSrc = publicAsset('icons/v2/hero-smile-arc.svg')
const smileArcSrc = publicAsset('brand/smile-arc.svg')

const MVV_ICONS = {
  Target,
  Eye,
  HeartHandshake,
}

const PILLAR_ICONS = {
  Gauge,
  Cpu,
  ShieldCheck,
}

const careersWhatsappHref = computed(() =>
  buildWhatsAppUrl(
    props.aboutData?.careers?.whatsappMessage ||
      'Olá! Gostaria de enviar meu currículo para a Toaí Telecom.'
  )
)

const careersMailtoHref = computed(() => {
  const email = props.channels?.email || 'atendimento@toaitelecom.com.br'
  const subject = encodeURIComponent(
    props.aboutData?.careers?.emailSubject || 'Currículo - Trabalhe Conosco Toaí Telecom'
  )
  return `mailto:${email}?subject=${subject}`
})
</script>

<template>
  <div class="about-page">
    <!-- 1. Hero institucional -->
    <section
      id="sobre-inicio"
      ref="aboutHeroRef"
      class="about-hero"
      aria-labelledby="about-hero-title"
    >
      <div class="about-hero__media" aria-hidden="true">
        <div class="about-hero__photo-box">
          <ScrollSequenceCanvas
            frame-prefix="videos/sobre-fachada/frame-"
            :total-frames="64"
            :progress="heroProgress"
            :active="true"
            :reduced-motion="reducedMotion"
            :focal-x="0.58"
            :focal-y="0.22"
            :mobile-focal-x="0.5"
            :mobile-focal-y="0.22"
            :width="1120"
            :height="630"
            fetchpriority="high"
            :preload-delay-ms="120"
          />
        </div>
        <span class="about-hero__fade"></span>
      </div>

      <img
        :src="heroSmileArcSrc"
        alt=""
        width="680"
        height="274"
        aria-hidden="true"
        class="about-hero__smile-arc"
      />

      <div class="container about-hero__inner">
        <div class="about-hero__copy">
          <button
            type="button"
            class="about-hero__back"
            aria-label="Voltar para o site"
            @click="emit('navigate-home', '#inicio')"
          >
            <ArrowLeft :size="16" :stroke-width="2" aria-hidden="true" />
            <span>Voltar</span>
          </button>

          <h1 id="about-hero-title" class="about-hero__title">
            {{ props.aboutData.hero.titlePrefix
            }}<span class="about-hero__accent">{{ props.aboutData.hero.titleAccent }}</span>
          </h1>

          <p class="about-hero__lead">
            {{ props.aboutData.hero.lead }}
          </p>
        </div>
      </div>
    </section>

    <!-- 2. Quem somos / Sobre a Toaí Telecom -->
    <section id="quem-somos" class="about-story" aria-labelledby="about-story-title">
      <div class="container about-story__grid">
        <div v-reveal class="about-story__copy">
          <h2 id="about-story-title" class="about-story__title">
            <template v-if="props.aboutData.story.heading === 'Sobre a Toaí Telecom'">
              <span class="about-story__title-accent">Sobre a</span> Toaí Telecom
            </template>
            <template v-else>
              {{ props.aboutData.story.heading }}
            </template>
          </h2>

          <div class="about-story__quote-block">
            <p
              v-for="(paragraph, idx) in props.aboutData.story.paragraphs"
              :key="idx"
              class="about-story__paragraph"
            >
              {{ paragraph.prefix
              }}<strong>{{ paragraph.strong }}</strong>{{ paragraph.suffix }}
            </p>
          </div>
        </div>

        <div v-reveal="80" class="about-story__media">
          <div class="about-story__frame">
            <img
              :src="props.aboutData.story.photo"
              :alt="props.aboutData.story.photoAlt"
              width="821"
              height="548"
              loading="lazy"
              class="about-story__img"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- 3. Missão, Visão e Valores -->
    <section id="missao-visao-valores" class="about-mvv" aria-labelledby="about-mvv-title">
      <div class="container">
        <header v-reveal class="about-section-header about-section-header--center">
          <h2 id="about-mvv-title" class="about-section-header__title">Nosso propósito</h2>
          <p class="about-section-header__lead">
            Missão, visão e valores que orientam cada conexão.
          </p>
        </header>

        <div class="about-mvv__grid">
          <article
            v-for="(item, idx) in props.aboutData.missionVisionValues"
            :key="item.id"
            v-reveal="idx * 70"
            class="about-mvv-card"
          >
            <div class="about-mvv-card__head">
              <span
                class="about-mvv-card__icon"
                :class="`about-mvv-card__icon--${item.tone}`"
                aria-hidden="true"
              >
                <component :is="MVV_ICONS[item.icon] || Target" :size="28" :stroke-width="2" />
              </span>

              <h3 class="about-mvv-card__title">{{ item.title }}</h3>
            </div>

            <p class="about-mvv-card__desc">{{ item.description }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- 4. Nossos Pilares -->
    <section id="pilares" class="about-pillars" aria-labelledby="about-pillars-title">
      <div class="container">
        <header v-reveal class="about-section-header">
          <h2 id="about-pillars-title" class="about-section-header__title">
            {{ props.aboutData.pillars.heading }}
          </h2>
          <p class="about-section-header__lead">
            {{ props.aboutData.pillars.subtitle }}
          </p>
        </header>

        <div class="about-pillars__grid">
          <article
            v-for="(pillar, idx) in props.aboutData.pillars.items"
            :key="pillar.id"
            v-reveal="idx * 70"
            class="about-pillar-card"
          >
            <div class="about-pillar-card__head">
              <span class="about-pillar-card__icon" aria-hidden="true">
                <component :is="PILLAR_ICONS[pillar.icon] || Gauge" :size="24" :stroke-width="2" />
              </span>

              <h3 class="about-pillar-card__title">{{ pillar.title }}</h3>
            </div>

            <p class="about-pillar-card__desc">{{ pillar.description }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- 5. Trabalhe Conosco -->
    <section id="trabalhe-conosco" class="about-careers" aria-labelledby="about-careers-title">
      <div class="container">
        <div v-reveal class="about-careers__banner">
          <img
            :src="smileArcSrc"
            alt=""
            aria-hidden="true"
            width="240"
            height="86"
            class="about-careers__smile"
            loading="lazy"
          />

          <div class="about-careers__copy">
            <h2 id="about-careers-title" class="about-careers__title">
              {{ props.aboutData.careers.heading }}
            </h2>
            <p class="about-careers__desc">
              {{ props.aboutData.careers.description }}
            </p>
          </div>

          <div class="about-careers__actions">
            <a
              :href="careersWhatsappHref"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn--mint about-careers__cta"
            >
              <span>{{ props.aboutData.careers.ctaLabel }}</span>
              <ArrowRight :size="18" :stroke-width="2.2" class="btn__arrow" aria-hidden="true" />
            </a>

            <a :href="careersMailtoHref" class="about-careers__email-link">
              <Mail :size="15" :stroke-width="2" aria-hidden="true" />
              <span>{{ props.channels.email }}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* 1. HERO INSTITUCIONAL */
.about-hero {
  position: relative;
  overflow: hidden;
  background-color: var(--brand-navy-deep);
  color: var(--text-inverse);
  min-height: 390px;
  padding-block: clamp(52px, 5.5vw, 80px);
  display: flex;
  align-items: center;
}

.about-hero__media {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 68%;
  overflow: hidden;
  opacity: 1;
  z-index: 0;
  pointer-events: none;
}

.about-hero__photo-box {
  position: absolute;
  top: -44px;
  right: 0;
  width: 100%;
  height: calc(100% + 44px);
  transform: translate3d(0, calc(var(--hero-p, 0) * 44px), 0);
  will-change: transform;
}

.about-hero__fade {
  position: absolute;
  inset: 0;
  z-index: 2;
  background:
    linear-gradient(180deg, rgba(2, 15, 83, 0) 70%, rgba(2, 15, 83, 0.84) 100%),
    linear-gradient(
      90deg,
      #020F53 0%,
      #020F53 26%,
      rgba(2, 15, 83, 0.88) 38%,
      rgba(2, 15, 83, 0.44) 54%,
      rgba(2, 15, 83, 0) 68%
    );
}

.about-hero__smile-arc {
  position: absolute;
  left: -46px;
  top: 98px;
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

.about-hero__inner {
  position: relative;
  z-index: 3;
}

.about-hero__copy {
  max-width: 640px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-4);
}

.about-hero__back {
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

.about-hero__back:hover {
  background-color: rgba(255, 255, 255, 0.16);
  border-color: rgba(255, 255, 255, 0.6);
  color: var(--text-inverse);
  transform: translateX(-3px);
}

.about-hero__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(2.15rem, 4.3vw, 3.55rem);
  font-weight: 900;
  line-height: 1.02;
  letter-spacing: -0.036em;
  color: var(--text-inverse);
}

.about-hero__accent {
  color: #A8D5FF;
}

.about-hero__lead {
  margin: 0;
  font-family: var(--font-body);
  font-size: clamp(1rem, 1.3vw, 1.15rem);
  line-height: 1.55;
  color: #E8F0FF;
  max-width: 50ch;
}

/* 2. QUEM SOMOS / SOBRE A TOAÍ TELECOM */
.about-story {
  background-color: var(--surface-paper);
  padding-block: clamp(48px, 5vw, 72px);
}

.about-story__grid {
  display: grid;
  grid-template-columns: minmax(0, 1.12fr) minmax(0, 0.88fr);
  align-items: center;
  gap: clamp(28px, 4vw, 56px);
}

.about-story__copy {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.about-story__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: var(--text-heading);
  font-weight: 900;
  line-height: 1.08;
  letter-spacing: var(--tracking-heading);
  color: var(--brand-navy);
}

.about-story__title-accent {
  color: var(--brand-blue);
}

.about-story__quote-block {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding-left: clamp(16px, 2vw, 24px);
  border-left: 3px solid var(--brand-accent-blue);
}

.about-story__paragraph {
  margin: 0;
  font-family: var(--font-body);
  font-size: var(--text-body);
  line-height: 1.65;
  color: var(--text-secondary);
}

.about-story__paragraph strong {
  color: var(--brand-navy);
  font-weight: 700;
}

.about-story__media {
  width: 100%;
}

.about-story__frame {
  width: 100%;
  aspect-ratio: 4 / 3;
  border-radius: 24px 24px 24px 0;
  overflow: hidden;
  box-shadow: var(--shadow-md);
  background-color: var(--surface-ice);
}

.about-story__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* CABEÇALHO DE SEÇÃO PADRÃO */
.about-section-header {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin-bottom: clamp(28px, 3vw, 40px);
}

.about-section-header--center {
  align-items: center;
  text-align: center;
}

.about-section-header__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: var(--text-heading);
  font-weight: 900;
  line-height: 1.08;
  letter-spacing: var(--tracking-heading);
  color: var(--brand-navy);
}

.about-section-header__lead {
  margin: 0;
  font-family: var(--font-body);
  font-size: var(--text-body);
  line-height: 1.55;
  color: var(--text-muted);
  max-width: 56ch;
}

/* 3. MISSÃO, VISÃO E VALORES */
.about-mvv {
  background-color: var(--surface-ice);
  padding-block: clamp(48px, 5vw, 72px);
}

.about-mvv__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  align-items: stretch;
}

.about-mvv-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: var(--space-4);
  padding: clamp(28px, 3vw, 36px) 24px;
  border-radius: 24px 24px 24px 2px;
  background-color: var(--surface-paper);
  border: 1px solid var(--border-line);
  box-shadow: 0 8px 20px rgba(2, 15, 83, 0.04);
  transition:
    transform var(--duration-normal) var(--ease-studio),
    box-shadow var(--duration-normal) var(--ease-studio),
    border-color var(--duration-fast) var(--ease-studio);
}

.about-mvv-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
  border-color: var(--brand-blue-soft);
}

.about-mvv-card__head {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.about-mvv-card__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  border-radius: 20px 20px 20px 0;
  flex-shrink: 0;
}

.about-mvv-card__icon--blue {
  background-color: #E2EEFF;
  color: var(--brand-navy);
}

.about-mvv-card__icon--orange {
  background-color: #FFE4CB;
  color: #C24E00;
}

.about-mvv-card__icon--mint {
  background-color: #D6FFF4;
  color: var(--brand-navy);
}

.about-mvv-card__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 800;
  line-height: 1.15;
  color: var(--brand-navy);
}

.about-mvv-card__desc {
  margin: 0;
  font-family: var(--font-body);
  font-size: 15.5px;
  line-height: 1.58;
  color: var(--text-muted);
}

/* 4. NOSSOS PILARES */
.about-pillars {
  background-color: var(--surface-paper);
  padding-block: clamp(48px, 5vw, 72px);
}

.about-pillars__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  align-items: stretch;
}

.about-pillar-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-3);
  padding: clamp(24px, 2.6vw, 32px);
  border-radius: 20px 20px 20px 0;
  background-color: var(--surface-service);
  border: 1px solid #D8E6FF;
  transition:
    transform var(--duration-normal) var(--ease-studio),
    box-shadow var(--duration-normal) var(--ease-studio),
    border-color var(--duration-fast) var(--ease-studio);
}

.about-pillar-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-sm);
  border-color: var(--brand-accent-blue);
}

.about-pillar-card__head {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
}

.about-pillar-card__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  border-radius: 12px;
  background-color: #EDF3FF;
  color: var(--brand-navy);
}

.about-pillar-card__title {
  margin: 0;
  min-width: 0;
  font-family: var(--font-display);
  font-size: 19px;
  font-weight: 800;
  line-height: 1.25;
  color: var(--brand-navy);
}

.about-pillar-card__desc {
  margin: 0;
  font-family: var(--font-body);
  font-size: 15px;
  line-height: 1.6;
  color: var(--text-muted);
}

/* 5. TRABALHE CONOSCO */
.about-careers {
  background-color: var(--surface-ice);
  padding-block: clamp(40px, 4.5vw, 64px) clamp(52px, 5.5vw, 80px);
}

.about-careers__banner {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: clamp(24px, 3vw, 40px);
  padding: clamp(32px, 4vw, 48px) clamp(26px, 4vw, 52px);
  border-radius: 30px 30px 30px 2px;
  background: linear-gradient(115deg, #041984 0%, #020F53 100%);
  color: var(--text-inverse);
  box-shadow: var(--shadow-lg);
}

.about-careers__smile {
  position: absolute;
  right: 12px;
  bottom: -18px;
  width: 240px;
  height: auto;
  opacity: 0.1;
  transform: rotate(-11.7deg);
  pointer-events: none;
  user-select: none;
}

.about-careers__copy {
  position: relative;
  z-index: 1;
  max-width: 610px;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.about-careers__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.6rem, 2.8vw, 2.35rem);
  font-weight: 900;
  line-height: 1.1;
  letter-spacing: -0.025em;
  color: var(--text-inverse);
}

.about-careers__desc {
  margin: 0;
  font-family: var(--font-body);
  font-size: clamp(0.95rem, 1.2vw, 1.05rem);
  line-height: 1.55;
  color: #E0ECFF;
  max-width: 50ch;
}

.about-careers__actions {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-3);
  flex-shrink: 0;
}

.about-careers__cta {
  min-width: 200px;
  min-height: 50px;
  padding: 14px 28px;
  border-radius: 14px 14px 14px 0;
  font-family: var(--font-display);
  font-size: 16px;
  font-weight: 800;
  color: var(--brand-navy);
}

.about-careers__email-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--brand-blue-soft);
  transition: color var(--duration-fast) var(--ease-studio);
}

.about-careers__email-link:hover {
  color: var(--text-inverse);
  text-decoration: underline;
}

/* RESPONSIVIDADE */
@media (max-width: 960px) {
  .about-story__grid {
    grid-template-columns: 1fr;
  }

  .about-mvv__grid,
  .about-pillars__grid {
    grid-template-columns: 1fr;
  }

  .about-careers__banner {
    flex-direction: column;
    align-items: flex-start;
  }

  .about-careers__actions {
    align-items: flex-start;
  }
}

@media (max-width: 768px) {
  .about-hero {
    min-height: 390px;
    align-items: flex-end;
    padding-top: 124px;
    padding-bottom: 36px;
  }

  .about-hero__media {
    top: 0;
    bottom: auto;
    width: 100%;
    height: 66%;
    opacity: 1;
  }

  .about-hero__photo-box {
    top: 0;
    height: 100%;
    transform: none;
    will-change: auto;
  }

  .about-hero__fade {
    background: linear-gradient(
      180deg,
      rgba(2, 15, 83, 0.14) 0%,
      rgba(2, 15, 83, 0.24) 38%,
      rgba(2, 15, 83, 0.9) 74%,
      #020F53 100%
    );
  }

  .about-hero__smile-arc {
    left: -48px;
    top: auto;
    bottom: -24px;
    width: 420px;
    height: auto;
    transform-origin: center center;
    opacity: 0.72;
  }
}

@media (max-width: 640px) {
  .about-careers__cta {
    width: 100%;
  }

  .about-careers__actions {
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .about-hero__photo-box {
    top: 0;
    height: 100%;
    transform: none;
    will-change: auto;
  }
}
</style>
