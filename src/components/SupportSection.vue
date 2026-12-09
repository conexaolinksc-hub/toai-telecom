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
const brandSymbolSrc = computed(() => publicAsset('brand/symbol-smile.svg'))

const secondCopyHref = computed(() =>
  buildWhatsAppUrl('Olá! Gostaria de solicitar a 2ª via da minha fatura Toaí Telecom.')
)

const supportWhatsappHref = computed(() =>
  buildWhatsAppUrl('Olá! Preciso de ajuda com minha internet Toaí Telecom.')
)

function openResumeProtocol() {
  emit('open-assistant', { resumeMode: true })
}
</script>

<template>
  <section id="atendimento" class="section section--secondary support-v3" aria-labelledby="support-v3-heading">
    <img
      :src="brandSymbolSrc"
      alt=""
      aria-hidden="true"
      width="205"
      height="230"
      class="support-v3__brand-mark"
      loading="lazy"
    />

    <div class="container support-v3__grid">
      <div v-reveal.left class="support-v3__frame">
        <img
          :src="fleetBannerSrc"
          alt="Veículo oficial da frota técnica Toaí Telecom em deslocamento para atendimento"
          width="952"
          height="717"
          class="support-v3__photo"
          loading="lazy"
        />
      </div>

      <div v-reveal="80" class="support-v3__editorial">
        <header class="support-v3__header">
          <h2 id="support-v3-heading">Estamos aqui para te atender</h2>
          <p class="support-v3__lead">
            Nossa central e nossa equipe ficam no Espírito Santo, perto de você.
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
              <p class="support-v3__row-desc">Peça no WhatsApp e receba na hora.</p>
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
              <p class="support-v3__row-desc">Digite o número do pedido para seguir de onde parou.</p>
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
              <h3 class="support-v3__row-title">Precisa de ajuda?</h3>
              <p class="support-v3__row-desc">
                WhatsApp {{ props.channels.whatsappDisplay }} ou {{ props.channels.phone0800 }}.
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
.support-v3 {
  position: relative;
  overflow: hidden;
}

.support-v3__brand-mark {
  position: absolute;
  right: -24px;
  bottom: -36px;
  width: 340px;
  height: auto;
  opacity: 0.035;
  pointer-events: none;
  user-select: none;
  z-index: 0;
}

.support-v3__grid {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: clamp(24px, 3.8vw, 48px);
  align-items: center;
}

.support-v3__frame {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.support-v3__photo {
  width: 100%;
  height: auto;
  display: block;
  filter: drop-shadow(0 16px 32px rgba(4, 25, 132, 0.10));
  transition:
    transform 420ms var(--ease-studio),
    filter 420ms var(--ease-studio);
}

.support-v3__frame:hover .support-v3__photo {
  transform: translateY(-4px) scale(1.015);
  filter: drop-shadow(0 22px 38px rgba(4, 25, 132, 0.15));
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
  max-width: 52ch;
}

.support-v3__row {
  width: 100%;
  padding-block: 0.75rem;
  padding-inline: 10px;
  margin-inline: -10px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  text-align: left;
  transition: background-color var(--duration-fast) var(--ease-studio);
}

.support-v3__row:hover,
.support-v3__row:focus-visible {
  background-color: rgba(255, 255, 255, 0.72);
}

.support-v3__row-copy {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  max-width: 52ch;
  transition: transform var(--duration-normal) var(--ease-studio);
}

.support-v3__row:hover .support-v3__row-copy,
.support-v3__row:focus-visible .support-v3__row-copy {
  transform: translateX(6px);
}

.support-v3__row-title {
  font-family: var(--font-display);
  font-size: var(--text-body);
  font-weight: 700;
  line-height: var(--leading-tight);
  color: var(--brand-navy);
  transition: color var(--duration-fast) var(--ease-studio);
}

.support-v3__row:hover .support-v3__row-title,
.support-v3__row:focus-visible .support-v3__row-title {
  color: var(--brand-blue);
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

  .support-v3__brand-mark {
    width: 240px;
    right: -28px;
    bottom: -28px;
  }
}
</style>
