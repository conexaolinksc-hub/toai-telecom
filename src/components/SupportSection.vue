<script setup>
import { computed } from 'vue'
import { ArrowUpRight } from 'lucide-vue-next'
import { CHANNELS, ORIGIN_STORY, SUPPORT_CENTER, buildWhatsAppUrl } from '../data/siteData.js'

const props = defineProps({
  support: {
    type: Object,
    default: () => SUPPORT_CENTER,
  },
  channels: {
    type: Object,
    default: () => CHANNELS,
  },
})

const emit = defineEmits(['open-assistant'])

const openMetrics = computed(() => [
  {
    value: props.support?.kpis?.[0]?.value || '96%',
    label: props.support?.kpis?.[0]?.label || 'Satisfação dos clientes',
    accent: false,
  },
  {
    value: props.support?.kpis?.[1]?.value || '02:18',
    label: props.support?.kpis?.[1]?.label || 'Tempo médio de atendimento',
    accent: true,
  },
])

const secondCopyHref = computed(() =>
  buildWhatsAppUrl('Olá! Gostaria de solicitar a 2ª via da minha fatura Toaí Telecom.')
)

const supportWhatsappHref = computed(() =>
  buildWhatsAppUrl('Olá! Preciso de suporte técnico para minha internet Toaí Telecom.')
)

function openResumeProtocol() {
  emit('open-assistant', { resumeMode: true })
}
</script>

<template>
  <section id="atendimento" class="section section--secondary support-v2" aria-labelledby="support-v2-heading">
    <div class="container support-v2__grid">
      <!-- Coluna Visual: Foto Real da Central Toaí em Moldura Curva Autoral -->
      <figure class="support-v2__visual">
        <div class="support-v2__photo-wrap">
          <img
            src="/images/atendimento-toai.webp"
            :alt="props.support.imageAlt || 'Equipe de atendimento da Toaí Telecom na central própria'"
            width="1024"
            height="776"
            class="support-v2__photo"
            loading="lazy"
          />
        </div>

        <!-- Selo Flutuante Limpo com Manifesto Real + Arco do Sorriso -->
        <figcaption class="support-v2__seal">
          <img
            src="/brand/smile-arc.svg"
            alt=""
            aria-hidden="true"
            width="64"
            height="23"
            class="support-v2__seal-arc"
          />
          <div class="support-v2__seal-copy">
            <strong>“{{ props.support.manifesto || 'Pessoas que conectam pessoas.' }}”</strong>
            <span>Central própria · {{ ORIGIN_STORY.brandsInline }}</span>
          </div>
        </figcaption>
      </figure>

      <!-- Coluna Editorial: Tipografia Monumental Aberta + Hairline List -->
      <div class="support-v2__editorial">
        <header class="support-v2__header">
          <span class="eyebrow">{{ props.support.eyebrow || 'ATENDIMENTO DE VERDADE' }}</span>
          <h2 id="support-v2-heading" class="heading-editorial">
            Pessoas reais prontas para <strong>resolver rápido.</strong>
          </h2>
          <p class="section-lead">
            {{ props.support.description || 'Central própria no Espírito Santo, sem labirintos de robôs.' }}
          </p>
        </header>

        <!-- Métricas Monumentais Abertas em Rubik (Zero caixas ao redor) -->
        <dl class="support-v2__metrics" aria-label="Indicadores reais da central Toaí">
          <div
            v-for="metric in openMetrics"
            :key="metric.label"
            class="support-v2__metric"
          >
            <dd
              class="support-v2__metric-val"
              :class="{ 'support-v2__metric-val--blue': metric.accent }"
            >
              {{ metric.value }}
            </dd>
            <dt class="support-v2__metric-label">{{ metric.label }}</dt>
          </div>
        </dl>

        <!-- 3 Ações Rápidas em Hairline List Aberta com Seta Circular ↗ -->
        <div class="hairline-list support-v2__actions" role="list">
          <a
            role="listitem"
            class="hairline-row support-v2__row"
            :href="secondCopyHref"
            target="_blank"
            rel="noopener noreferrer"
          >
            <div class="support-v2__row-copy">
              <strong class="support-v2__row-title">2ª via e PIX rápido</strong>
              <span class="support-v2__row-sub">Receba seu boleto ou código PIX em segundos</span>
            </div>
            <span class="circle-arrow" aria-hidden="true">
              <ArrowUpRight :size="19" :stroke-width="2" />
            </span>
          </a>

          <button
            type="button"
            role="listitem"
            class="hairline-row support-v2__row"
            @click="openResumeProtocol"
          >
            <div class="support-v2__row-copy">
              <strong class="support-v2__row-title">Retomar pedido</strong>
              <span class="support-v2__row-sub">Continue sua assinatura com o Protocolo TOAI</span>
            </div>
            <span class="circle-arrow" aria-hidden="true">
              <ArrowUpRight :size="19" :stroke-width="2" />
            </span>
          </button>

          <a
            role="listitem"
            class="hairline-row support-v2__row"
            :href="supportWhatsappHref"
            target="_blank"
            rel="noopener noreferrer"
          >
            <div class="support-v2__row-copy">
              <strong class="support-v2__row-title">Suporte técnico</strong>
              <span class="support-v2__row-sub">
                Fale direto com especialistas locais · {{ props.channels.whatsappDisplay }}
              </span>
            </div>
            <span class="circle-arrow" aria-hidden="true">
              <ArrowUpRight :size="19" :stroke-width="2" />
            </span>
          </a>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.support-v2__grid {
  display: grid;
  grid-template-columns: minmax(0, 0.96fr) minmax(0, 1.04fr);
  gap: clamp(36px, 5.5vw, 80px);
  align-items: center;
}

/* Coluna Visual com Moldura Assimétrica + Selo Flutuante */
.support-v2__visual {
  margin: 0;
  position: relative;
  padding-bottom: 28px;
}

.support-v2__photo-wrap {
  border-radius: var(--radius-asymmetric);
  overflow: hidden;
  box-shadow: var(--shadow-lg);
  background-color: var(--brand-navy-deep);
}

.support-v2__photo {
  width: 100%;
  height: auto;
  aspect-ratio: 1024 / 776;
  object-fit: cover;
}

.support-v2__seal {
  position: absolute;
  left: clamp(16px, 3vw, 32px);
  right: clamp(16px, 6vw, 64px);
  bottom: 0;
  background-color: var(--surface-primary);
  border-radius: 24px 16px 24px 16px;
  padding: 18px 24px;
  box-shadow: var(--shadow-md);
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.support-v2__seal-arc {
  width: 52px;
  height: auto;
  flex-shrink: 0;
}

.support-v2__seal-copy {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.support-v2__seal-copy strong {
  font-family: var(--font-display);
  font-size: var(--text-base);
  font-weight: 700;
  color: var(--brand-navy);
  line-height: 1.25;
}

.support-v2__seal-copy span {
  font-size: var(--text-xs);
  font-weight: 500;
  color: var(--text-muted);
}

/* Coluna Editorial */
.support-v2__editorial {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.support-v2__header {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

/* Métricas Monumentais Abertas */
.support-v2__metrics {
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: clamp(28px, 4.5vw, 56px);
}

.support-v2__metric {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  position: relative;
}

.support-v2__metric + .support-v2__metric {
  padding-left: clamp(28px, 4.5vw, 56px);
  border-left: 1px solid var(--hairline);
}

.support-v2__metric-val {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(2.5rem, 4.2vw, 3.5rem);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.03em;
  color: var(--brand-navy);
  font-variant-numeric: tabular-nums lining-nums;
}

.support-v2__metric-val--blue {
  color: var(--brand-blue);
}

.support-v2__metric-label {
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--text-secondary);
}

/* Hairline Rows Interativas */
.support-v2__row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  text-align: left;
}

.support-v2__row-copy {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.support-v2__row-title {
  font-family: var(--font-display);
  font-size: var(--text-lg);
  font-weight: 600;
  color: var(--text-primary);
  transition: color var(--duration-fast) ease;
}

.support-v2__row:hover .support-v2__row-title {
  color: var(--brand-navy);
}

.support-v2__row-sub {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

@media (max-width: 960px) {
  .support-v2__grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .support-v2__photo-wrap {
    border-radius: 32px 14px 32px 14px;
  }

  .support-v2__visual {
    padding-bottom: 0;
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .support-v2__seal {
    position: static;
  }

  .support-v2__metrics {
    gap: var(--space-5);
  }

  .support-v2__metric + .support-v2__metric {
    padding-left: var(--space-5);
  }
}
</style>
