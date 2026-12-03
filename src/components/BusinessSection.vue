<script setup>
import { computed } from 'vue'
import { ArrowUpRight } from 'lucide-vue-next'
import { BUSINESS_SOLUTIONS, CHANNELS } from '../data/siteData.js'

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

const solutionRows = computed(() => {
  if (Array.isArray(props.solutions) && props.solutions.length >= 3) {
    return props.solutions.slice(0, 3)
  }
  return BUSINESS_SOLUTIONS
})

function openB2b(subject = 'projeto-corporativo') {
  emit('open-b2b', { subject })
}
</script>

<template>
  <section id="empresas" class="section section--primary business-v3" aria-labelledby="empresas-v3-heading">
    <div class="container">
      <div class="b2b-stage-card card--popout">
        <!-- Coluna Editorial: Direto no H2, 3 soluções em hairline-list e 1 CTA .btn--navy -->
        <div class="b2b-stage-card__editorial">
          <h2 id="empresas-v3-heading" class="brand-smile">Internet para empresa, com atendimento de empresa</h2>
          <p class="b2b-stage-card__lead">
            Do comércio de bairro à operação com servidor próprio, a gente monta a conexão certa e acompanha a instalação.
          </p>

          <div class="hairline-list b2b-stage-card__list" role="list">
            <button
              v-for="item in solutionRows"
              :key="item.id"
              type="button"
              role="listitem"
              class="hairline-row b2b-stage-card__row"
              @click="openB2b(item.subject)"
            >
              <div class="b2b-stage-card__row-copy">
                <h3 class="b2b-stage-card__row-title">{{ item.title }}</h3>
                <p class="b2b-stage-card__row-desc">{{ item.description }}</p>
              </div>
              <span class="circle-arrow" aria-hidden="true">
                <ArrowUpRight :size="18" :stroke-width="2" />
              </span>
            </button>
          </div>

          <div class="b2b-stage-card__cta">
            <button
              type="button"
              class="btn btn--navy"
              @click="openB2b('projeto-corporativo')"
            >
              Falar com um consultor
              <ArrowUpRight :size="18" :stroke-width="2" class="btn__arrow-diag" aria-hidden="true" />
            </button>
          </div>
        </div>

        <!-- Coluna Visual: Embaixadora 4K em primeiro plano sobre janela em arco e curva suave -->
        <div class="b2b-stage-card__visual">
          <img
            src="/brand/smile-arc.svg"
            alt=""
            aria-hidden="true"
            class="b2b-stage-card__arc"
          />

          <div class="b2b-stage-card__arch" aria-hidden="true"></div>

          <img
            src="/images/embaixadora-b2b.webp"
            alt="Consultora corporativa Toaí Telecom"
            width="778"
            height="1260"
            class="b2b-stage-card__ambassador"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.business-v3 {
  padding-top: var(--section-space);
}

.b2b-stage-card {
  background-color: var(--surface-secondary);
  border-radius: var(--radius-banner);
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(320px, 0.92fr);
  align-items: stretch;
  gap: clamp(24px, 4vw, 52px);
}

.b2b-stage-card__editorial {
  padding: clamp(36px, 4.8vw, 64px);
  padding-right: clamp(16px, 2vw, 24px);
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--space-8);
}

.b2b-stage-card__lead {
  margin: calc(var(--space-8) * -0.5) 0 0;
  font-size: var(--text-body);
  line-height: 1.55;
  color: var(--text-secondary);
  max-width: 54ch;
}

.b2b-stage-card__row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  text-align: left;
  padding-block: var(--space-5);
}

.b2b-stage-card__row-copy {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  max-width: 54ch;
}

.b2b-stage-card__row-title {
  font-family: var(--font-display);
  font-size: var(--text-body);
  font-weight: 700;
  line-height: var(--leading-tight);
  color: var(--brand-navy);
}

.b2b-stage-card__row-desc {
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: var(--text-secondary);
}

.b2b-stage-card__cta {
  display: flex;
  align-items: center;
}

/* Composição Visual Limpa (Zero chips flutuantes) */
.b2b-stage-card__visual {
  position: relative;
  min-height: 520px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-inline: var(--space-6);
}

.b2b-stage-card__arc {
  position: absolute;
  width: 280px;
  right: 12px;
  bottom: 24px;
  opacity: 0.16;
  pointer-events: none;
}

.b2b-stage-card__arch {
  position: absolute;
  bottom: 0;
  right: clamp(28px, 4vw, 56px);
  width: min(76%, 356px);
  height: 432px;
  border-radius: 190px 190px 0 0;
  overflow: hidden;
  background:
    radial-gradient(circle at 50% 30%, rgba(158, 208, 255, 0.45) 0%, rgba(21, 132, 232, 0) 62%),
    linear-gradient(170deg, #1584E8 0%, #041984 70%, #020F53 100%);
}

.b2b-stage-card__arch img {
  display: none;
}

.b2b-stage-card__arch-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(4, 25, 132, 0.24) 0%,
    rgba(2, 15, 83, 0.68) 100%
  );
}

.b2b-stage-card__ambassador {
  position: relative;
  z-index: 2;
  width: min(86%, 368px);
  max-height: 576px;
  height: auto;
  margin-top: -40px;
  margin-right: 28px;
  object-fit: contain;
  object-position: bottom center;
  filter: drop-shadow(0 18px 30px rgba(2, 15, 83, 0.18));
  pointer-events: none;
}

@media (max-width: 980px) {
  .business-v3 {
    padding-top: var(--section-space);
  }

  .b2b-stage-card {
    grid-template-columns: 1fr;
    gap: var(--space-4);
  }

  .b2b-stage-card__editorial {
    padding: var(--space-8) var(--space-6) var(--space-4);
  }

  .b2b-stage-card__visual {
    min-height: 400px;
    padding-top: var(--space-4);
    overflow: hidden;
    border-radius: 0 0 var(--radius-banner) var(--radius-banner);
  }

  .b2b-stage-card__arch {
    right: 50%;
    transform: translateX(56%);
    width: min(74%, 296px);
    height: 344px;
  }

  .b2b-stage-card__ambassador {
    margin-top: 0;
    margin-right: 20px;
    width: min(76%, 296px);
    max-height: 396px;
  }
}

@media (max-width: 560px) {
  .b2b-stage-card__editorial {
    padding: var(--space-6) var(--space-5) var(--space-2);
  }

  .b2b-stage-card__cta .btn {
    width: 100%;
  }

  .b2b-stage-card__visual {
    min-height: 344px;
  }

  .b2b-stage-card__arch {
    height: 290px;
  }

  .b2b-stage-card__ambassador {
    max-height: 336px;
    margin-right: 12px;
  }
}
</style>
