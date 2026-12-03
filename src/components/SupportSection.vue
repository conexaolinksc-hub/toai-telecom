<script setup>
import { computed } from 'vue'
import { ArrowUpRight } from 'lucide-vue-next'
import { CHANNELS, SUPPORT_CENTER, buildWhatsAppUrl } from '../data/siteData.js'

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

const openMetrics = computed(() => {
  if (Array.isArray(props.support?.kpis) && props.support.kpis.length > 0) {
    return props.support.kpis
  }
  return [
    {
      value: '96%',
      label: 'Aprovação no atendimento',
    },
  ]
})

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
  <section id="atendimento" class="section section--secondary support-v3 brand-arc-bg brand-arc-bg--left" aria-labelledby="support-v3-heading">
    <div class="container support-v3__grid">
      <!-- Coluna da Foto: Limpa em moldura assimétrica, legenda abaixo em --text-sm -->
      <figure class="support-v3__figure">
        <div class="support-v3__frame">
          <img
            src="/images/atendimento-toai.webp"
            :alt="props.support.imageAlt || 'Equipe de atendimento da Toaí Telecom na central de relacionamento'"
            width="1024"
            height="776"
            class="support-v3__photo"
            loading="lazy"
          />
        </div>
        <figcaption class="support-v3__caption">
          Nossa central fica no Espírito Santo. Quem aparece aqui é quem atende você.
        </figcaption>
      </figure>

      <!-- Coluna Editorial: Direto no H2, métricas abertas e hairline-list -->
      <div class="support-v3__editorial">
        <header class="support-v3__header">
          <h2 id="support-v3-heading" class="brand-smile">Chamou, quem responde é gente. E gente daqui.</h2>
          <p class="support-v3__lead">
            {{ props.support.description || 'Nossa central fica no Espírito Santo. Quem atende conhece a rede e sabe onde fica sua rua.' }}
          </p>
        </header>

        <dl v-if="openMetrics.length" class="support-v3__metrics" aria-label="Indicadores de atendimento da central Toaí">
          <div
            v-for="metric in openMetrics"
            :key="metric.label"
            class="support-v3__metric"
          >
            <dd class="support-v3__metric-val">{{ metric.value }}</dd>
            <dt class="support-v3__metric-label">{{ metric.label }}</dt>
          </div>
        </dl>

        <div class="hairline-list support-v3__actions" role="list">
          <a
            role="listitem"
            class="hairline-row support-v3__row"
            :href="secondCopyHref"
            target="_blank"
            rel="noopener noreferrer"
          >
            <div class="support-v3__row-copy">
              <h3 class="support-v3__row-title">2ª via e Pix</h3>
              <p class="support-v3__row-desc">Peça no WhatsApp e o boleto ou o código Pix chega na hora.</p>
            </div>
            <span class="circle-arrow" aria-hidden="true">
              <ArrowUpRight :size="19" :stroke-width="2" />
            </span>
          </a>

          <button
            type="button"
            role="listitem"
            class="hairline-row support-v3__row"
            @click="openResumeProtocol"
          >
            <div class="support-v3__row-copy">
              <h3 class="support-v3__row-title">Continuar meu pedido</h3>
              <p class="support-v3__row-desc">Começou a contratar e parou? Digite o número do pedido e siga de onde estava.</p>
            </div>
            <span class="circle-arrow" aria-hidden="true">
              <ArrowUpRight :size="19" :stroke-width="2" />
            </span>
          </button>

          <a
            role="listitem"
            class="hairline-row support-v3__row"
            :href="supportWhatsappHref"
            target="_blank"
            rel="noopener noreferrer"
          >
            <div class="support-v3__row-copy">
              <h3 class="support-v3__row-title">Internet com problema?</h3>
              <p class="support-v3__row-desc">
                Chame no WhatsApp {{ props.channels.whatsappDisplay }} ou ligue {{ props.channels.phone0800 }}.
              </p>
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
.support-v3__grid {
  display: grid;
  grid-template-columns: minmax(0, 0.96fr) minmax(0, 1.04fr);
  gap: clamp(36px, 5.5vw, 80px);
  align-items: center;
}

.support-v3__figure {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.support-v3__frame {
  border-radius: 40px 12px 40px 12px;
  overflow: hidden;
  background-color: var(--brand-navy-deep);
}

.support-v3__photo {
  width: 100%;
  height: auto;
  aspect-ratio: 1024 / 776;
  object-fit: cover;
}

.support-v3__caption {
  font-size: var(--text-sm);
  line-height: var(--leading-sm);
  color: var(--text-muted);
}

.support-v3__editorial {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.support-v3__header {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.support-v3__lead {
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: var(--text-secondary);
  max-width: 56ch;
}

/* Métricas Abertas em --text-heading separadas por 1px hairline */
.support-v3__metrics {
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: clamp(28px, 4.5vw, 52px);
}

.support-v3__metric {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.support-v3__metric + .support-v3__metric {
  padding-left: clamp(28px, 4.5vw, 52px);
  border-left: 1px solid var(--hairline);
}

.support-v3__metric-val {
  margin: 0;
  font-family: var(--font-display);
  font-size: var(--text-heading);
  font-weight: 800;
  line-height: 1;
  letter-spacing: var(--tracking-heading);
  color: var(--brand-navy);
  font-variant-numeric: tabular-nums lining-nums;
}

.support-v3__metric + .support-v3__metric .support-v3__metric-val {
  color: var(--brand-blue);
}

.support-v3__metric-label {
  font-size: var(--text-sm);
  line-height: var(--leading-sm);
  font-weight: 600;
  color: var(--text-secondary);
}

/* Hairline List com H3 em --text-body (Rubik 700) */
.support-v3__row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  text-align: left;
}

.support-v3__row-copy {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  max-width: 54ch;
}

.support-v3__row-title {
  font-family: var(--font-display);
  font-size: var(--text-body);
  font-weight: 700;
  line-height: var(--leading-tight);
  color: var(--brand-navy);
}

.support-v3__row-desc {
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: var(--text-secondary);
}

@media (max-width: 960px) {
  .support-v3__grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .support-v3__frame {
    border-radius: 28px 10px 28px 10px;
  }

  .support-v3__metrics {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-4);
  }

  .support-v3__metric {
    min-width: 0;
  }

  .support-v3__metric + .support-v3__metric {
    padding-left: var(--space-4);
  }
}
</style>
