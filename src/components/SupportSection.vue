<script setup>
import { computed, ref } from 'vue'
import { ArrowUpRight } from 'lucide-vue-next'
import { useScrollDepth } from '../composables/useScrollDepth.js'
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

const supportRef = ref(null)
useScrollDepth(supportRef, { mode: 'section' })

const fleetBgSrc = computed(() => publicAsset('images/frota-strada-bg.webp'))
const fleetTruckSrc = computed(() => publicAsset('images/toai-strada-cutout.webp'))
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
  <section
    id="atendimento"
    ref="supportRef"
    class="section section--secondary support-v3"
    aria-labelledby="support-v3-heading"
  >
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
        <div class="strada-depth__stage">
          <div class="strada-depth__card-clip" aria-hidden="true">
            <img
              :src="fleetBgSrc"
              alt=""
              width="952"
              height="717"
              class="strada-depth__bg-img"
              loading="lazy"
              decoding="async"
            />
            <div class="strada-depth__atmo"></div>
          </div>

          <div class="strada-depth__shadow" aria-hidden="true"></div>

          <img
            :src="fleetTruckSrc"
            alt="Veículo oficial da frota técnica Toaí Telecom em deslocamento para atendimento"
            width="460"
            height="254"
            class="strada-depth__truck"
            loading="lazy"
            decoding="async"
          />
        </div>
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

.strada-depth__stage {
  position: relative;
  width: 100%;
  aspect-ratio: 952 / 717;
  overflow: visible;
}

.strada-depth__card-clip {
  position: absolute;
  top: 0.4%;
  bottom: 0.4%;
  left: 0.4%;
  width: 87.8%;
  border-radius: 36px;
  overflow: hidden;
  box-shadow: 0 18px 36px rgba(4, 25, 132, 0.12);
}

.strada-depth__bg-img {
  position: absolute;
  top: 0;
  left: -3%;
  width: 118%;
  max-width: none;
  height: 100%;
  object-fit: cover;
  object-position: left center;
  transform: translate3d(
      calc((var(--sc-p, 0.5) - 0.5) * -28px),
      0,
      0
    )
    scale(1.04);
  will-change: transform;
}

.strada-depth__atmo {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    115deg,
    rgba(26, 151, 243, 0.14) 0%,
    rgba(4, 25, 132, 0.22) 100%
  );
  opacity: calc(0.18 + var(--sc-p, 0.5) * 0.45);
  pointer-events: none;
}

.strada-depth__shadow {
  position: absolute;
  left: 7%;
  right: 2%;
  bottom: 3.5%;
  height: 9%;
  border-radius: 999px;
  background: radial-gradient(
    ellipse at center,
    rgba(2, 15, 83, 0.34) 0%,
    rgba(2, 15, 83, 0.12) 52%,
    transparent 76%
  );
  filter: blur(4px);
  transform: translate3d(
    calc((var(--sc-p, 0.5) - 0.5) * 24px),
    0,
    0
  );
  pointer-events: none;
  will-change: transform;
}

.strada-depth__truck {
  position: absolute;
  right: -1%;
  bottom: 4.5%;
  width: 90%;
  max-width: none;
  height: auto;
  display: block;
  filter: drop-shadow(0 16px 28px rgba(4, 25, 132, 0.18));
  transform: translate3d(
      calc((var(--sc-p, 0.5) - 0.5) * 28px),
      calc((var(--sc-p, 0.5) - 0.5) * -4px),
      0
    )
    scale(calc(1 + (var(--sc-p, 0.5) - 0.5) * 0.045));
  transform-origin: 65% 85%;
  will-change: transform;
  pointer-events: none;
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

  .strada-depth__truck {
    right: 0;
    width: 89%;
  }

  .support-v3__brand-mark {
    width: 240px;
    right: -28px;
    bottom: -28px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .strada-depth__bg-img,
  .strada-depth__shadow,
  .strada-depth__truck {
    transform: none !important;
    will-change: auto;
  }
}
</style>
