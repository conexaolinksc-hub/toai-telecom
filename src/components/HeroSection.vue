<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ArrowRight, MapPin, MessageCircle, UserRound } from 'lucide-vue-next'
import { CHANNELS, buildWhatsAppUrl, formatCep } from '../data/siteData.js'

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

const SLIDE_COUNT = 2
const cepInput = ref(formatCep(props.initialCep || ''))
const activeSlide = ref(0)
const isPaused = ref(false)
let slideTimer = null

const salesWhatsappHref = buildWhatsAppUrl(
  'Olá! Vim pelo site da Toaí e quero falar com um vendedor sobre os planos de internet.'
)
const subscriberHref =
  CHANNELS.subscriberPortalUrl ||
  buildWhatsAppUrl('Olá! Quero acessar a 2ª via ou o atendimento do assinante Toaí.')
const supportWhatsappHref = buildWhatsAppUrl(
  'Olá! Sou cliente e preciso de suporte com a minha internet.'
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

function handleCepInput(event) {
  const formatted = formatCep(event.target.value)
  cepInput.value = formatted
  event.target.value = formatted
}

function handleConsultCoverage() {
  emit('open-assistant', {
    cep: cepInput.value,
    planId: String(props.featuredPlan?.id || '600'),
  })
}

function selectSlide(index) {
  activeSlide.value = index
}

function startCarousel() {
  if (typeof window === 'undefined') return
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (reduced) return
  stopCarousel()
  slideTimer = window.setInterval(() => {
    if (!isPaused.value) {
      activeSlide.value = (activeSlide.value + 1) % SLIDE_COUNT
    }
  }, 7000)
}

function stopCarousel() {
  if (slideTimer !== null) {
    window.clearInterval(slideTimer)
    slideTimer = null
  }
}

onMounted(() => {
  startCarousel()
})

onBeforeUnmount(() => {
  stopCarousel()
})
</script>

<template>
  <section id="inicio" class="hero-stage">
    <div class="container">
      <div
        class="hero-banner"
        @mouseenter="isPaused = true"
        @mouseleave="isPaused = false"
        @focusin="isPaused = true"
        @focusout="isPaused = false"
      >
        <div class="hero-banner__atmosphere" aria-hidden="true">
          <span class="hero-banner__glow"></span>
          <img
            src="/brand/smile-arc.svg"
            alt=""
            width="170"
            height="70"
            class="hero-banner__arc hero-banner__arc--outer"
          />
          <img
            src="/brand/smile-arc.svg"
            alt=""
            width="170"
            height="70"
            class="hero-banner__arc hero-banner__arc--inner"
          />
        </div>

        <!-- Os dois slides ocupam a mesma célula do grid: o banner nunca muda de tamanho -->
        <div class="hero-banner__slides">
          <!-- Slide 1: Planos residenciais -->
          <div
            class="hero-slide"
            :class="{ 'is-active': activeSlide === 0 }"
            :aria-hidden="activeSlide !== 0"
            :inert="activeSlide !== 0 || undefined"
          >
            <div class="hero-slide__copy">
              <h1 class="hero-slide__title">
                Internet que chega forte até o quarto dos fundos.
              </h1>
              <p class="hero-slide__lead">
                Wi-Fi incluso, instalação grátis e planos de 100 a 600 Mega a partir de R$ 79,90/mês.
              </p>

              <div class="hero-slide__actions">
                <a href="#planos" class="btn btn--inverse">
                  <span>Ver planos</span>
                  <ArrowRight :size="18" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
                </a>
                <a
                  :href="salesWhatsappHref"
                  class="hero-slide__text-link"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle :size="17" :stroke-width="2" aria-hidden="true" />
                  <span>Falar com um vendedor</span>
                </a>
              </div>
            </div>

            <div class="hero-slide__media">
              <img
                src="/images/embaixadora-hero.webp"
                alt="Cliente Toaí sorrindo"
                width="808"
                height="1260"
                fetchpriority="high"
                decoding="async"
                class="hero-slide__ambassador"
              />
            </div>
          </div>

          <!-- Slide 2: Clientes das marcas antigas (2ª via e suporte) -->
          <div
            class="hero-slide"
            :class="{ 'is-active': activeSlide === 1 }"
            :aria-hidden="activeSlide !== 1"
            :inert="activeSlide !== 1 || undefined"
          >
            <div class="hero-slide__copy">
              <h2 class="hero-slide__title">
                Era cliente NV7, Conect Mais, Conexão Link ou WVN? Agora é aqui.
              </h2>
              <p class="hero-slide__lead">
                Sua internet continua igual. A 2ª via, o Pix e o suporte agora ficam todos na Toaí.
              </p>

              <div class="hero-slide__actions">
                <a
                  :href="subscriberHref"
                  class="btn btn--inverse"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <UserRound :size="18" :stroke-width="2" aria-hidden="true" />
                  <span>Área do cliente · 2ª via</span>
                </a>
                <a
                  :href="supportWhatsappHref"
                  class="hero-slide__text-link"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle :size="17" :stroke-width="2" aria-hidden="true" />
                  <span>Suporte no WhatsApp</span>
                </a>
              </div>
            </div>

            <div class="hero-slide__media">
              <img
                src="/images/embaixadora-b2b.webp"
                alt="Atendente Toaí"
                width="778"
                height="1260"
                loading="lazy"
                decoding="async"
                class="hero-slide__ambassador"
              />
            </div>
          </div>
        </div>

        <div class="hero-banner__dots" role="tablist" aria-label="Destaques do banner">
          <button
            type="button"
            role="tab"
            :aria-selected="activeSlide === 0"
            aria-label="Destaque 1: Planos residenciais"
            class="hero-banner__dot"
            :class="{ 'is-active': activeSlide === 0 }"
            @click="selectSlide(0)"
          ></button>
          <button
            type="button"
            role="tab"
            :aria-selected="activeSlide === 1"
            aria-label="Destaque 2: Para quem já é cliente"
            class="hero-banner__dot"
            :class="{ 'is-active': activeSlide === 1 }"
            @click="selectSlide(1)"
          ></button>
        </div>
      </div>

      <!-- Ponte Flutuante de CEP + alternativa pelo WhatsApp -->
      <div class="hero-bridge">
        <form class="hero__cep-bar" novalidate @submit.prevent="handleConsultCoverage">
          <div class="hero__cep-field">
            <label for="hero-cep-input" class="sr-only">Seu CEP</label>
            <span class="hero__cep-pin" aria-hidden="true">
              <MapPin :size="20" :stroke-width="2" />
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
            <ArrowRight :size="18" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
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
  </section>
</template>

<style scoped>
.hero-stage {
  background-color: var(--surface-primary);
  padding: clamp(6px, 1vw, 12px) 0 clamp(24px, 3vw, 36px);
}

/* Banner com altura FIXA no desktop (não varia entre slides) */
.hero-banner {
  position: relative;
  overflow: hidden;
  border-radius: var(--radius-banner);
  height: 520px;
  background:
    radial-gradient(
      circle at 74% 52%,
      rgba(158, 208, 255, 0.36) 0%,
      rgba(21, 132, 232, 0.24) 36%,
      rgba(4, 25, 132, 0) 68%
    ),
    linear-gradient(122deg, #020F53 0%, #041984 46%, #1584E8 100%);
  color: var(--text-inverse);
}

.hero-banner__atmosphere {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
}

.hero-banner__glow {
  position: absolute;
  right: 8%;
  top: 50%;
  width: clamp(320px, 42vw, 560px);
  height: clamp(320px, 42vw, 560px);
  transform: translateY(-50%);
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(255, 255, 255, 0.24) 0%,
    rgba(158, 208, 255, 0.14) 46%,
    transparent 72%
  );
}

.hero-banner__arc {
  position: absolute;
  height: auto;
  max-width: none;
  filter: brightness(1.85);
}

.hero-banner__arc--outer {
  right: -6%;
  bottom: -24%;
  width: clamp(380px, 44vw, 620px);
  opacity: 0.22;
  transform: rotate(-16deg);
}

.hero-banner__arc--inner {
  right: 4%;
  bottom: -14%;
  width: clamp(280px, 32vw, 460px);
  opacity: 0.28;
  transform: rotate(-8deg);
}

.hero-banner__slides {
  position: relative;
  z-index: 1;
  display: grid;
  height: 100%;
}

.hero-slide {
  grid-area: 1 / 1;
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(280px, 0.85fr);
  align-items: end;
  gap: clamp(20px, 3vw, 44px);
  padding: clamp(36px, 4.5vw, 56px) clamp(28px, 4.5vw, 64px) 0;
  opacity: 0;
  visibility: hidden;
  transition:
    opacity 200ms var(--ease-studio),
    visibility 0s linear 200ms;
}

/* O slide novo só aparece depois que o anterior sumiu: sem textos sobrepostos */
.hero-slide.is-active {
  opacity: 1;
  visibility: visible;
  transition:
    opacity 280ms var(--ease-studio) 200ms,
    visibility 0s linear 0s;
}

.hero-slide__copy {
  align-self: center;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-5);
  max-width: 600px;
  padding-bottom: clamp(48px, 5vw, 64px);
}

.hero-slide__title {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: clamp(2rem, 3.6vw, 3.25rem);
  line-height: 1.05;
  letter-spacing: -0.03em;
  color: var(--text-inverse);
}

.hero-slide__lead {
  margin: 0;
  max-width: 46ch;
  font-size: var(--text-body);
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.9);
}

.hero-slide__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3) var(--space-5);
  margin-top: var(--space-1);
}

.hero-slide__text-link {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 44px;
  font-size: var(--text-body);
  font-weight: 600;
  color: var(--text-inverse);
  text-decoration: underline;
  text-decoration-color: rgba(255, 255, 255, 0.45);
  text-underline-offset: 4px;
  transition: text-decoration-color var(--duration-fast) var(--ease-studio);
}

.hero-slide__text-link:hover {
  text-decoration-color: var(--text-inverse);
}

.hero-slide__media {
  align-self: end;
  display: flex;
  justify-content: center;
  align-items: flex-end;
  height: 100%;
  pointer-events: none;
}

.hero-slide__ambassador {
  display: block;
  width: auto;
  max-width: 100%;
  height: 470px;
  object-fit: contain;
  object-position: center bottom;
  filter: drop-shadow(0 18px 36px rgba(2, 15, 83, 0.34));
}

.hero-banner__dots {
  position: absolute;
  left: clamp(28px, 4.5vw, 64px);
  bottom: 44px;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.hero-banner__dot {
  width: 10px;
  height: 10px;
  padding: 0;
  border-radius: var(--radius-pill);
  background-color: rgba(255, 255, 255, 0.36);
  transition:
    width var(--duration-fast) var(--ease-studio),
    background-color var(--duration-fast) var(--ease-studio);
}

.hero-banner__dot.is-active {
  width: 28px;
  background-color: var(--surface-primary);
}

/* Ponte Flutuante de CEP */
.hero-bridge {
  position: relative;
  z-index: 5;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  margin-top: -34px;
  padding-inline: var(--space-4);
}

.hero__cep-bar {
  width: 100%;
  max-width: 740px;
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: 8px;
  border-radius: var(--radius-pill);
  background-color: var(--surface-primary);
  box-shadow: 0 20px 44px rgba(2, 15, 83, 0.14);
  border: 1px solid rgba(4, 25, 132, 0.08);
}

.hero__cep-field {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding-left: var(--space-4);
}

.hero__cep-pin {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: var(--surface-tint);
  color: var(--brand-blue);
  flex-shrink: 0;
}

.hero__cep-input {
  width: 100%;
  min-width: 0;
  min-height: 48px;
  border: 0;
  background: transparent;
  font-family: var(--font-body);
  font-size: var(--text-body);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--text-primary);
  outline: none;
}

.hero__cep-input::placeholder {
  color: var(--text-muted);
}

.hero__cep-submit {
  flex-shrink: 0;
}

.hero__alt {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--text-secondary);
  text-align: center;
}

.hero__alt a {
  font-weight: 700;
  color: var(--brand-navy);
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* Tablet: empilhado, altura fixa e idêntica entre slides */
@media (max-width: 980px) {
  .hero-banner {
    height: 660px;
  }

  .hero-slide {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
    justify-items: center;
    text-align: center;
    padding-bottom: 0;
  }

  .hero-slide__copy {
    align-items: center;
    align-self: start;
    max-width: 100%;
    padding-bottom: 0;
  }

  .hero-slide__actions {
    justify-content: center;
  }

  .hero-slide__ambassador {
    height: 300px;
  }

  .hero-banner__dots {
    left: 50%;
    top: 18px;
    bottom: auto;
    transform: translateX(-50%);
  }

  .hero-bridge {
    margin-top: 16px;
    padding-inline: 0;
  }
}

@media (max-width: 600px) {
  .hero-stage {
    padding: 4px 0 var(--space-6);
  }

  .hero-banner {
    height: 620px;
    border-radius: 28px;
  }

  .hero-slide {
    padding: 40px 20px 0;
    gap: var(--space-4);
  }

  .hero-slide__title {
    font-size: 1.85rem;
  }

  .hero-slide__ambassador {
    height: 250px;
  }

  .hero__cep-bar {
    flex-direction: column;
    align-items: stretch;
    border-radius: 24px;
    padding: 10px;
    gap: 8px;
  }

  .hero__cep-field {
    padding-left: var(--space-2);
  }

  .hero__cep-submit {
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-slide,
  .hero-slide.is-active,
  .hero-banner__dot,
  .hero-slide__text-link {
    transition: none;
  }
}
</style>
