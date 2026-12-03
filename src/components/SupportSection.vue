<script setup>
import { computed } from 'vue'
import { ArrowUpRight } from 'lucide-vue-next'
import { CHANNELS, SUPPORT_CENTER, buildWhatsAppUrl, publicAsset } from '../data/siteData.js'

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

const fleetBannerSrc = computed(() => publicAsset('images/banner-frota-strada.webp'))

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
  <section id="atendimento" class="section section--secondary support-v3" aria-labelledby="support-v3-heading">
    <div class="container support-v3__grid">
      <figure class="support-v3__figure">
        <div class="support-v3__frame">
          <img
            :src="fleetBannerSrc"
            alt="Veículo oficial da frota técnica Toaí Telecom em deslocamento para atendimento"
            width="1024"
            height="571"
            class="support-v3__photo"
            loading="lazy"
          />
        </div>
        <figcaption class="support-v3__caption">
          Frota identificada e equipe técnica própria atendendo na Grande Vitória.
        </figcaption>
      </figure>

      <div class="support-v3__editorial">
        <header class="support-v3__header">
          <h2 id="support-v3-heading">Rede própria, frota na rua e atendimento daqui.</h2>
          <p class="support-v3__lead">
            Nossa central e nossas equipes de campo ficam no Espírito Santo, prontas para atender você com agilidade pelo WhatsApp ou telefone.
          </p>
        </header>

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
              <p class="support-v3__row-desc">Solicite no WhatsApp e receba o boleto ou o código Pix na hora.</p>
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
              <p class="support-v3__row-desc">Iniciou uma contratação e parou? Informe o número do pedido e continue de onde estava.</p>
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
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: clamp(24px, 3.8vw, 48px);
  align-items: center;
}

.support-v3__figure {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.support-v3__frame {
  border-radius: 20px;
  overflow: hidden;
  background-color: var(--brand-navy-deep);
  box-shadow: var(--shadow-sm);
}

.support-v3__photo {
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  display: block;
}

.support-v3__caption {
  font-size: var(--text-sm);
  line-height: var(--leading-sm);
  color: var(--text-muted);
}

.support-v3__editorial {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.support-v3__header {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.support-v3__lead {
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: var(--text-secondary);
  max-width: 54ch;
}

.support-v3__row {
  width: 100%;
  padding-block: 0.75rem;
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
</style>
