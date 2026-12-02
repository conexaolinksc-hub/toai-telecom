<script setup>
import { computed } from 'vue'
import { ArrowUpRight } from 'lucide-vue-next'
import { CONSTELLATION_CARDS, ORIGIN_STORY, publicAsset } from '../data/siteData.js'

const props = defineProps({
  cards: {
    type: Array,
    default: () => CONSTELLATION_CARDS,
  },
  originStory: {
    type: Object,
    default: () => ORIGIN_STORY,
  },
})

const emit = defineEmits(['open-assistant', 'open-b2b'])

const foundersList = computed(() => {
  if (Array.isArray(props.originStory?.founders) && props.originStory.founders.length > 0) {
    return props.originStory.founders
  }
  return ORIGIN_STORY.founders
})

function findCard(id, fallback) {
  return (props.cards || []).find((c) => c.id === id) || fallback
}

const homeCard = computed(() =>
  findCard('home', {
    eyebrow: 'FIBRA RESIDENCIAL',
    description: 'Vídeo, jogos e streaming 4K fluindo juntos em todos os cômodos.',
    imageAlt: 'Família conectada na sala de estar iluminada',
  })
)

const eventsCard = computed(() =>
  findCard('events', {
    eyebrow: 'PROJETOS AO VIVO',
    description: 'Infraestrutura óptica sob medida para feiras, shows e transmissões.',
    imageAlt: 'Equipe técnica operando transmissão ao vivo em evento',
  })
)

function handleImgFallback(event, fallbackSrc) {
  if (fallbackSrc && event?.target && event.target.src !== fallbackSrc) {
    event.target.src = fallbackSrc
  }
}

function openResidential() {
  emit('open-assistant', { planId: '600' })
}

function openB2b(subject) {
  emit('open-b2b', { subject })
}
</script>

<template>
  <section id="solucoes" class="section section--primary constellation-v2" aria-labelledby="sinergia-heading">
    <div class="container constellation-v2__stack">
      <!-- 1. Bloco Âncora Monumental: SINERGIA 04 -> 01 com as 4 Logos Oficiais -->
      <div class="sinergia-stage">
        <!-- Arcos sutis da marca ao fundo -->
        <img
          src="/brand/smile-arc.svg"
          alt=""
          aria-hidden="true"
          class="sinergia-stage__arc sinergia-stage__arc--one"
        />
        <img
          src="/brand/smile-arc.svg"
          alt=""
          aria-hidden="true"
          class="sinergia-stage__arc sinergia-stage__arc--two"
        />

        <div class="sinergia-stage__header">
          <div class="sinergia-stage__titles">
            <span class="eyebrow eyebrow--inverse">
              {{ props.originStory?.eyebrow || 'SINERGIA: 04 → 01' }}
            </span>
            <h2 id="sinergia-heading" class="heading-editorial sinergia-stage__heading">
              Quatro histórias locais. <strong>Uma só rede ainda mais forte.</strong>
            </h2>
          </div>
          <p class="sinergia-stage__lead">
            {{
              props.originStory?.description ||
              'NV7, Conect Mais, Conexão Link e WVN Fibra uniram rede própria e equipes para criar a Toaí.'
            }}
          </p>
        </div>

        <!-- Vitrine Óptica de Convergência: 4 Marcas Reais -> Toaí -->
        <div class="sinergia-convergence" aria-label="Convergência das quatro operadoras formadoras na Toaí">
          <div class="sinergia-founders">
            <div
              v-for="founder in foundersList"
              :key="founder.id"
              class="founder-pill"
              :class="`founder-pill--${founder.aspect || 'wide'}`"
            >
              <img
                :src="founder.logo || publicAsset(`brand/founders/${founder.id}.webp`)"
                :alt="founder.name"
                loading="lazy"
                @error="(e) => handleImgFallback(e, founder.logoFallback)"
              />
            </div>
          </div>

          <!-- Feixe Óptico Vetorial de Convergência (Desktop) -->
          <div class="sinergia-bridge" aria-hidden="true">
            <svg
              class="sinergia-bridge__svg"
              viewBox="0 0 180 280"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="none"
            >
              <path d="M 4 32 C 88 32, 92 140, 174 140" stroke="url(#opticGrad)" stroke-width="2" />
              <path d="M 4 104 C 82 104, 96 140, 174 140" stroke="url(#opticGrad)" stroke-width="2" />
              <path d="M 4 176 C 82 176, 96 140, 174 140" stroke="url(#opticGrad)" stroke-width="2" />
              <path d="M 4 248 C 88 248, 92 140, 174 140" stroke="url(#opticGrad)" stroke-width="2" />
              <circle cx="6" cy="32" r="4" fill="#8DC9FF" />
              <circle cx="6" cy="104" r="4" fill="#8DC9FF" />
              <circle cx="6" cy="176" r="4" fill="#8DC9FF" />
              <circle cx="6" cy="248" r="4" fill="#8DC9FF" />
              <circle cx="174" cy="140" r="6" fill="#1584E8" />
              <defs>
                <linearGradient id="opticGrad" x1="0" y1="140" x2="180" y2="140" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stop-color="#8DC9FF" stop-opacity="0.28" />
                  <stop offset="60%" stop-color="#1584E8" stop-opacity="0.65" />
                  <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.95" />
                </linearGradient>
              </defs>
            </svg>

            <span class="sinergia-bridge__mobile-pill">04 → 01</span>
          </div>

          <!-- Destino Convergente: Marca Toaí Oficial -->
          <div class="sinergia-destination">
            <span class="sinergia-destination__badge">04 → 01 · REDE UNIFICADA</span>
            <div class="sinergia-destination__brand">
              <img
                src="/brand/symbol-smile-white.svg"
                alt=""
                aria-hidden="true"
                width="44"
                height="50"
                class="sinergia-destination__symbol"
                loading="lazy"
              />
              <img
                src="/brand/logo-wordmark-white.svg"
                alt="Toaí"
                width="148"
                height="57"
                class="sinergia-destination__wordmark"
                loading="lazy"
              />
            </div>
            <p class="sinergia-destination__caption">
              Mais cobertura própria no Espírito Santo com o atendimento próximo de sempre.
            </p>
          </div>
        </div>
      </div>

      <!-- 2. Ecossistema Editorial Assimétrico (Zero caixinhas espremidas, zero borda cinza) -->
      <div class="ecosystem-showcase">
        <div class="ecosystem-showcase__intro">
          <span class="eyebrow">ECOSSISTEMA COMPLETO</span>
          <h3 class="heading-editorial ecosystem-showcase__title">
            Conexão sob medida para <strong>cada momento.</strong>
          </h3>
        </div>

        <div class="ecosystem-grid">
          <!-- Frente 1: Casa Conectada (Foto ampla com recorte sorriso assimétrico) -->
          <button
            type="button"
            class="eco-feature eco-feature--photo eco-feature--home"
            aria-label="Casa conectada: consultar cobertura residencial"
            @click="openResidential"
          >
            <img
              src="/images/casa-conectada.webp"
              :alt="homeCard.imageAlt"
              width="1280"
              height="960"
              class="eco-feature__img"
              loading="lazy"
            />
            <span class="eco-feature__scrim" aria-hidden="true"></span>

            <div class="eco-feature__top">
              <span class="badge badge--inverse">{{ homeCard.eyebrow || 'FIBRA RESIDENCIAL' }}</span>
              <span class="circle-arrow eco-feature__arrow eco-feature__arrow--inverse" aria-hidden="true">
                <ArrowUpRight :size="19" :stroke-width="2" />
              </span>
            </div>

            <div class="eco-feature__bottom">
              <h4 class="heading-editorial eco-feature__heading eco-feature__heading--inverse">
                Casa conectada <strong>o tempo todo</strong>
              </h4>
              <p class="eco-feature__desc eco-feature__desc--inverse">
                {{ homeCard.description }}
              </p>
            </div>
          </button>

          <!-- Coluna Direita Assimétrica: Planos CNPJ/Link Dedicado + Eventos -->
          <div class="ecosystem-side">
            <!-- Frente 2: Planos CNPJ & Link Dedicado (Superfície Tonal Pura, zero borda) -->
            <button
              type="button"
              class="eco-feature eco-feature--tonal"
              aria-label="Planos CNPJ e Link Dedicado: falar com consultor corporativo"
              @click="openB2b('link-dedicado')"
            >
              <img
                src="/brand/smile-arc.svg"
                alt=""
                aria-hidden="true"
                class="eco-feature__watermark-arc"
              />

              <div class="eco-feature__top">
                <span class="eyebrow">EMPRESAS &amp; SLA</span>
                <span class="circle-arrow" aria-hidden="true">
                  <ArrowUpRight :size="19" :stroke-width="2" />
                </span>
              </div>

              <div class="eco-feature__bottom">
                <h4 class="heading-editorial eco-feature__heading">
                  Planos CNPJ &amp; <strong>Link Dedicado</strong>
                </h4>
                <p class="eco-feature__desc">
                  Banda simétrica 1:1 garantida, bloco de IP fixo e atendimento prioritário para sua operação.
                </p>
                <div class="eco-feature__tags">
                  <span>Fibra CNPJ</span>
                  <span>Simétrico 1:1</span>
                  <span>IP Fixo</span>
                </div>
              </div>
            </button>

            <!-- Frente 3: Conectividade para Eventos (Foto panorâmica em curva) -->
            <button
              type="button"
              class="eco-feature eco-feature--photo eco-feature--events"
              aria-label="Conectividade para eventos: planejar projeto temporário"
              @click="openB2b('eventos')"
            >
              <img
                src="/images/eventos-conexao.webp"
                :alt="eventsCard.imageAlt"
                width="1440"
                height="636"
                class="eco-feature__img"
                loading="lazy"
              />
              <span class="eco-feature__scrim eco-feature__scrim--events" aria-hidden="true"></span>

              <div class="eco-feature__top">
                <span class="badge badge--inverse">{{ eventsCard.eyebrow || 'PROJETOS AO VIVO' }}</span>
                <span class="circle-arrow eco-feature__arrow eco-feature__arrow--inverse" aria-hidden="true">
                  <ArrowUpRight :size="19" :stroke-width="2" />
                </span>
              </div>

              <div class="eco-feature__bottom">
                <h4 class="heading-editorial eco-feature__heading eco-feature__heading--inverse">
                  Conectividade <strong>para eventos</strong>
                </h4>
                <p class="eco-feature__desc eco-feature__desc--inverse">
                  {{ eventsCard.description }}
                </p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.constellation-v2__stack {
  display: flex;
  flex-direction: column;
  gap: clamp(56px, 6.5vw, 88px);
}

/* --------------------------------------------------------------------------
   1. BLOCO ÂNCORA MONUMENTAL: SINERGIA 04 -> 01
   -------------------------------------------------------------------------- */
.sinergia-stage {
  position: relative;
  overflow: hidden;
  border-radius: var(--radius-asymmetric);
  background: radial-gradient(circle at 88% 22%, rgba(21, 132, 232, 0.24) 0%, transparent 52%),
    linear-gradient(135deg, var(--brand-navy-deep) 0%, #041984 100%);
  color: var(--text-inverse);
  padding: clamp(32px, 4.5vw, 60px);
  display: flex;
  flex-direction: column;
  gap: clamp(32px, 4vw, 48px);
}

.sinergia-stage__arc {
  position: absolute;
  pointer-events: none;
  user-select: none;
}

.sinergia-stage__arc--one {
  width: 420px;
  right: -70px;
  bottom: -48px;
  opacity: 0.14;
  transform: rotate(-8deg);
}

.sinergia-stage__arc--two {
  width: 280px;
  right: 80px;
  top: -36px;
  opacity: 0.08;
  transform: rotate(172deg);
}

.sinergia-stage__header {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  align-items: end;
  gap: var(--space-8);
}

.sinergia-stage__titles {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.sinergia-stage__heading {
  color: var(--text-inverse);
  max-width: 18ch;
}

.sinergia-stage__lead {
  color: var(--text-inverse-muted);
  font-size: var(--text-lg);
  line-height: var(--leading-normal);
  max-width: 42ch;
}

/* Vitrine de Convergência das 4 Logos Oficiais */
.sinergia-convergence {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) 150px minmax(260px, 0.85fr);
  align-items: center;
  gap: 0;
}

.sinergia-founders {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
}

.sinergia-founders .founder-pill {
  min-width: 0;
  overflow: hidden;
}

.sinergia-founders .founder-pill img {
  min-width: 0;
  flex-shrink: 1;
  width: auto;
  height: auto;
}

.founder-pill--stacked img {
  max-height: 50px;
  max-width: min(100%, 128px);
}

.founder-pill--wide img {
  max-height: 44px;
  max-width: min(100%, 164px);
}

.founder-pill--ultra-wide img {
  width: 100%;
  max-height: 36px;
  max-width: min(100%, 186px);
}

.sinergia-bridge {
  height: 100%;
  min-height: 184px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sinergia-bridge__svg {
  width: 100%;
  height: 188px;
}

.sinergia-bridge__mobile-pill {
  display: none;
}

.sinergia-destination {
  background-color: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(10px);
  border-radius: 28px 16px 28px 16px;
  padding: clamp(24px, 3vw, 34px);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-4);
}

.sinergia-destination__badge {
  display: inline-flex;
  align-items: center;
  padding: 0.35rem 0.85rem;
  border-radius: var(--radius-pill);
  background-color: rgba(21, 132, 232, 0.28);
  color: var(--brand-blue-soft);
  font-family: var(--font-body);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: var(--tracking-eyebrow);
}

.sinergia-destination__brand {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.sinergia-destination__symbol {
  height: 46px;
  width: auto;
}

.sinergia-destination__wordmark {
  height: 42px;
  width: auto;
}

.sinergia-destination__caption {
  font-size: var(--text-sm);
  line-height: var(--leading-normal);
  color: var(--text-inverse-muted);
}

/* --------------------------------------------------------------------------
   2. ECOSSISTEMA EDITORIAL ASSIMÉTRICO
   -------------------------------------------------------------------------- */
.ecosystem-showcase {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.ecosystem-showcase__intro {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.ecosystem-showcase__title {
  font-size: var(--text-3xl);
  line-height: 1.15;
  color: var(--text-primary);
}

.ecosystem-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: var(--space-6);
  align-items: stretch;
}

.ecosystem-side {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.eco-feature {
  position: relative;
  overflow: hidden;
  width: 100%;
  text-align: left;
  padding: clamp(24px, 3vw, 36px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: var(--space-6);
  border: 0;
  transition:
    transform var(--duration-normal) var(--ease-studio),
    box-shadow var(--duration-normal) var(--ease-studio);
}

.eco-feature:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
}

.eco-feature--home {
  min-height: 510px;
  border-radius: var(--radius-smile-card);
  background-color: var(--brand-navy-deep);
}

.eco-feature--tonal {
  flex: 1;
  min-height: 242px;
  border-radius: var(--radius-lg);
  background-color: var(--surface-secondary);
}

.eco-feature--events {
  flex: 1;
  min-height: 242px;
  border-radius: 28px 14px 28px 14px;
  background-color: var(--brand-navy-deep);
}

.eco-feature__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 480ms var(--ease-studio);
}

.eco-feature--photo:hover .eco-feature__img {
  transform: scale(1.04);
}

.eco-feature__scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(2, 15, 83, 0.18) 0%,
    rgba(2, 15, 83, 0.45) 48%,
    rgba(2, 15, 83, 0.9) 100%
  );
}

.eco-feature__scrim--events {
  background: linear-gradient(
    190deg,
    rgba(2, 15, 83, 0.25) 0%,
    rgba(2, 15, 83, 0.88) 100%
  );
}

.eco-feature__watermark-arc {
  position: absolute;
  right: -24px;
  bottom: -18px;
  width: 180px;
  opacity: 0.08;
  pointer-events: none;
}

.eco-feature__top,
.eco-feature__bottom {
  position: relative;
  z-index: 1;
}

.eco-feature__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  width: 100%;
}

.eco-feature__arrow--inverse {
  border-color: rgba(255, 255, 255, 0.34);
  color: var(--text-inverse);
  background-color: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(6px);
}

.eco-feature__bottom {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  max-width: 44ch;
}

.eco-feature__heading {
  font-size: clamp(1.4rem, 2.1vw, 1.8rem);
  line-height: 1.15;
  color: var(--brand-navy);
}

.eco-feature__heading--inverse {
  color: var(--text-inverse);
}

.eco-feature__desc {
  font-size: var(--text-base);
  line-height: var(--leading-normal);
  color: var(--text-secondary);
}

.eco-feature__desc--inverse {
  color: var(--text-inverse-muted);
}

.eco-feature__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: var(--space-2);
}

.eco-feature__tags span {
  padding: 0.3rem 0.75rem;
  border-radius: var(--radius-pill);
  background-color: var(--surface-primary);
  color: var(--brand-navy);
  font-size: var(--text-xs);
  font-weight: 600;
}

/* Responsividade */
@media (max-width: 1040px) {
  .sinergia-stage__header {
    grid-template-columns: 1fr;
    gap: var(--space-3);
  }

  .sinergia-convergence {
    grid-template-columns: 1fr;
    gap: var(--space-5);
  }

  .sinergia-bridge {
    min-height: auto;
  }

  .sinergia-bridge__svg {
    display: none;
  }

  .sinergia-bridge__mobile-pill {
    display: inline-flex;
    align-items: center;
    padding: 0.375rem 1rem;
    border-radius: var(--radius-pill);
    background-color: rgba(21, 132, 232, 0.25);
    color: var(--text-inverse);
    font-family: var(--font-display);
    font-size: var(--text-sm);
    font-weight: 700;
  }

  .ecosystem-grid {
    grid-template-columns: 1fr;
  }

  .eco-feature--home {
    min-height: 380px;
  }
}

@media (max-width: 600px) {
  .sinergia-stage {
    border-radius: 32px 14px 32px 14px;
    padding: var(--space-6);
  }

  .sinergia-founders {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-3);
  }

  .sinergia-founders .founder-pill {
    height: 72px;
    padding: 12px 14px;
  }

  .sinergia-founders .founder-pill--stacked img {
    max-height: 44px;
    max-width: min(100%, 108px);
  }

  .sinergia-founders .founder-pill--wide img {
    max-height: 38px;
    max-width: min(100%, 118px);
  }

  .sinergia-founders .founder-pill--ultra-wide img {
    max-height: 30px;
    max-width: 100%;
  }

  .eco-feature--home {
    min-height: 320px;
    border-radius: 24px 24px 24px 44px;
  }
}
</style>
