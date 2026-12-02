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
  <section id="empresas" class="section section--primary business-v2" aria-labelledby="empresas-v2-heading">
    <div class="container">
      <div class="b2b-showcase card--popout">
        <!-- Coluna Esquerda: Editorial Enxuto + 3 Linhas Abertas + 1 Pill .btn--navy -->
        <div class="b2b-showcase__editorial">
          <header class="b2b-showcase__header">
            <span class="eyebrow">PARA EMPRESAS &amp; EVENTOS</span>
            <h2 id="empresas-v2-heading" class="heading-editorial">
              Estrutura óptica para <strong>operações sem pausa.</strong>
            </h2>
            <p class="section-lead">
              Engenharia dedicada da análise técnica à ativação no seu CNPJ ou evento.
            </p>
          </header>

          <div class="hairline-list b2b-showcase__list" role="list">
            <button
              v-for="item in solutionRows"
              :key="item.id"
              type="button"
              role="listitem"
              class="hairline-row b2b-showcase__row"
              @click="openB2b(item.subject)"
            >
              <div class="b2b-showcase__row-text">
                <strong>{{ item.title }}</strong>
                <span>{{ item.description }}</span>
              </div>
              <span class="circle-arrow b2b-showcase__row-arrow" aria-hidden="true">
                <ArrowUpRight :size="18" :stroke-width="2" />
              </span>
            </button>
          </div>

          <div class="b2b-showcase__cta-wrap">
            <button
              type="button"
              class="btn btn--navy"
              @click="openB2b('projeto-corporativo')"
            >
              Falar com consultor PJ
              <ArrowUpRight :size="18" :stroke-width="2" class="btn__arrow-diag" aria-hidden="true" />
            </button>
          </div>
        </div>

        <!-- Coluna Direita: Composição em Camadas estilo 3D Telecom (Arco + Embaixadora Pop-Out + Pills) -->
        <div class="b2b-stage">
          <!-- Arco gráfico proprietário da marca ao fundo -->
          <img
            src="/brand/smile-arc.svg"
            alt=""
            aria-hidden="true"
            class="b2b-stage__brand-arc"
          />

          <!-- Janela arquitetônica em arco com operação corporativa -->
          <div class="b2b-stage__arch-window">
            <img
              src="/images/empresas-operacao.webp"
              alt="Ambiente de operação corporativa conectado pela Toaí Telecom"
              width="900"
              height="1202"
              loading="lazy"
            />
            <span class="b2b-stage__arch-tint" aria-hidden="true"></span>
          </div>

          <!-- Embaixadora 4K em alfa emergindo em Pop-Out acima da borda -->
          <img
            src="/images/embaixadora-b2b.webp"
            alt="Consultora corporativa Toaí Telecom"
            width="778"
            height="1260"
            class="b2b-stage__ambassador"
            loading="lazy"
          />

          <!-- Pílulas flutuantes acionáveis -->
          <button
            type="button"
            class="b2b-float-pill b2b-float-pill--one"
            @click="openB2b('link-dedicado')"
          >
            <span class="b2b-float-pill__dot" aria-hidden="true"></span>
            Link Dedicado 1:1
          </button>

          <button
            type="button"
            class="b2b-float-pill b2b-float-pill--two b2b-float-pill--navy"
            @click="openB2b('link-dedicado')"
          >
            IP Fixo &amp; SLA
          </button>

          <button
            type="button"
            class="b2b-float-pill b2b-float-pill--three"
            @click="openB2b('eventos')"
          >
            Eventos ao Vivo
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.business-v2 {
  padding-top: calc(var(--section-space) + 20px);
}

.b2b-showcase {
  background-color: var(--surface-secondary);
  border-radius: var(--radius-banner);
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(320px, 0.92fr);
  align-items: stretch;
  gap: clamp(24px, 4vw, 52px);
}

/* Coluna Editorial Esquerda */
.b2b-showcase__editorial {
  padding: clamp(32px, 4.8vw, 64px);
  padding-right: clamp(16px, 2vw, 24px);
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--space-8);
}

.b2b-showcase__header {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.b2b-showcase__row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  text-align: left;
  padding-block: var(--space-4);
}

.b2b-showcase__row-text {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.b2b-showcase__row-text strong {
  font-family: var(--font-display);
  font-size: var(--text-lg);
  font-weight: 600;
  color: var(--text-primary);
  transition: color var(--duration-fast) ease;
}

.b2b-showcase__row:hover .b2b-showcase__row-text strong {
  color: var(--brand-navy);
}

.b2b-showcase__row-text span {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  line-height: 1.45;
}

.b2b-showcase__row-arrow {
  width: 40px;
  height: 40px;
}

.b2b-showcase__cta-wrap {
  display: flex;
  align-items: center;
}

/* Coluna Direita: Palco em Camadas com Pop-Out */
.b2b-stage {
  position: relative;
  min-height: 540px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-inline: var(--space-6);
}

.b2b-stage__brand-arc {
  position: absolute;
  width: 340px;
  top: 46px;
  right: 18px;
  opacity: 0.22;
  transform: rotate(-14deg);
  pointer-events: none;
}

/* Janela em arco inspirada na 3D Telecom */
.b2b-stage__arch-window {
  position: absolute;
  bottom: 28px;
  right: clamp(24px, 3.5vw, 48px);
  width: min(76%, 360px);
  height: 420px;
  border-radius: 200px 200px 28px 28px;
  overflow: hidden;
  box-shadow: var(--shadow-md);
  background-color: var(--brand-navy-deep);
}

.b2b-stage__arch-window img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.72;
}

.b2b-stage__arch-tint {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(4, 25, 132, 0.28) 0%,
    rgba(2, 15, 83, 0.72) 100%
  );
}

/* Embaixadora 4K em alfa rompendo o topo do bloco (Pop-Out) */
.b2b-stage__ambassador {
  position: relative;
  z-index: 2;
  width: min(88%, 380px);
  max-height: 596px;
  height: auto;
  margin-top: -52px;
  margin-right: 36px;
  object-fit: contain;
  object-position: bottom center;
  filter: drop-shadow(0 20px 32px rgba(2, 15, 83, 0.2));
  pointer-events: none;
}

/* Pílulas Flutuantes */
.b2b-float-pill {
  position: absolute;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.55rem 1.05rem;
  border-radius: var(--radius-pill);
  background-color: var(--surface-primary);
  color: var(--brand-navy);
  font-family: var(--font-display);
  font-size: var(--text-xs);
  font-weight: 700;
  box-shadow: var(--shadow-md);
  transition:
    transform var(--duration-normal) var(--ease-studio),
    background-color var(--duration-normal) var(--ease-studio),
    color var(--duration-normal) var(--ease-studio);
}

.b2b-float-pill:hover {
  transform: translateY(-3px);
  background-color: var(--brand-blue);
  color: var(--text-inverse);
}

.b2b-float-pill__dot {
  width: 8px;
  height: 8px;
  border-radius: var(--radius-pill);
  background-color: var(--brand-blue);
}

.b2b-float-pill:hover .b2b-float-pill__dot {
  background-color: var(--surface-primary);
}

.b2b-float-pill--navy {
  background-color: var(--brand-navy);
  color: var(--text-inverse);
}

.b2b-float-pill--one {
  left: 6px;
  top: 38%;
}

.b2b-float-pill--two {
  right: 22px;
  top: 16%;
}

.b2b-float-pill--three {
  right: 20px;
  bottom: 48px;
}

@media (max-width: 980px) {
  .business-v2 {
    padding-top: var(--section-space);
  }

  .b2b-showcase {
    grid-template-columns: 1fr;
    gap: var(--space-4);
  }

  .b2b-showcase__editorial {
    padding: var(--space-8) var(--space-6) var(--space-4);
  }

  .b2b-stage {
    min-height: 420px;
    padding-top: var(--space-4);
    overflow: hidden;
    border-radius: 0 0 var(--radius-banner) var(--radius-banner);
  }

  .b2b-stage__arch-window {
    right: 50%;
    transform: translateX(58%);
    width: min(74%, 300px);
    height: 350px;
    bottom: 0;
    border-radius: 170px 170px 0 0;
  }

  .b2b-stage__ambassador {
    margin-top: 0;
    margin-right: 24px;
    width: min(76%, 300px);
    max-height: 410px;
  }

  .b2b-float-pill--one {
    left: 16px;
    top: 34%;
  }

  .b2b-float-pill--two {
    right: 16px;
    top: 12%;
  }

  .b2b-float-pill--three {
    right: 16px;
    bottom: 24px;
  }
}

@media (max-width: 560px) {
  .b2b-showcase__editorial {
    padding: var(--space-6) var(--space-5) var(--space-2);
  }

  .b2b-showcase__cta-wrap .btn {
    width: 100%;
  }

  .b2b-stage {
    min-height: 360px;
  }

  .b2b-stage__arch-window {
    height: 295px;
  }

  .b2b-stage__ambassador {
    max-height: 345px;
    margin-right: 14px;
  }
}
</style>
