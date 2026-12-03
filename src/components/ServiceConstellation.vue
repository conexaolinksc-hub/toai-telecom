<script setup>
import { computed } from 'vue'
import { ArrowRight } from 'lucide-vue-next'
import { CHANNELS, buildWhatsAppUrl, publicAsset } from '../data/siteData.js'

defineProps({
  channels: {
    type: Object,
    default: () => CHANNELS,
  },
})

defineEmits(['open-assistant', 'open-b2b'])

const movelBannerSrc = computed(() => publicAsset('images/banner-movel-chip.webp'))

const movelWhatsappHref = computed(() =>
  buildWhatsAppUrl('Olá! Quero conhecer os planos e pedir o chip Toaí Móvel.')
)
</script>

<template>
  <section id="movel" class="section section--primary movel-section" aria-labelledby="movel-heading">
    <div class="container">
      <div class="movel-banner">
        <div class="movel-banner__copy">
          <h2 id="movel-heading" class="movel-banner__title">
            Leve a Toaí <span class="movel-banner__accent">no seu celular.</span>
          </h2>

          <p class="movel-banner__lead">
            Chip Toaí Móvel com cobertura nacional, portabilidade descomplicada e atendimento humano pelo mesmo WhatsApp da sua internet.
          </p>

          <a
            class="btn btn--cta"
            :href="movelWhatsappHref"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Quero o chip Toaí Móvel</span>
            <ArrowRight :size="18" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
          </a>
        </div>

        <div class="movel-banner__media">
          <img
            :src="movelBannerSrc"
            alt="Cliente sorrindo e apresentando o chip Toaí Móvel"
            width="1024"
            height="571"
            loading="lazy"
          />
          <span class="movel-banner__fade" aria-hidden="true"></span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.movel-banner {
  position: relative;
  border-radius: 24px;
  overflow: hidden;
  background-color: #03124F;
  color: var(--text-inverse);
  min-height: 420px;
  display: grid;
  grid-template-columns: minmax(0, 0.94fr) minmax(0, 1.06fr);
  align-items: stretch;
  box-shadow: var(--shadow-md);
}

.movel-banner__copy {
  position: relative;
  z-index: 2;
  padding: clamp(32px, 4.2vw, 56px);
  padding-right: clamp(20px, 2.5vw, 32px);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: var(--space-5);
}

.movel-banner__title {
  margin: 0;
  font-size: var(--text-heading);
  line-height: var(--leading-heading);
  letter-spacing: var(--tracking-heading);
  color: var(--text-inverse);
}

.movel-banner__accent {
  color: var(--brand-green-soft, #4ADE80);
}

.movel-banner__lead {
  margin: 0;
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: var(--text-inverse-muted);
  max-width: 44ch;
}

.movel-banner__media {
  position: relative;
  min-height: 420px;
  overflow: hidden;
}

.movel-banner__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 47% 28%;
  display: block;
}

.movel-banner__fade {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    #03124F 0%,
    rgba(3, 18, 79, 0.72) 12%,
    rgba(3, 18, 79, 0) 34%
  );
  pointer-events: none;
}

@media (max-width: 860px) {
  .movel-banner {
    grid-template-columns: 1fr;
    min-height: 0;
  }

  .movel-banner__media {
    order: -1;
    min-height: 0;
    aspect-ratio: 16 / 10;
  }

  .movel-banner__media img {
    object-position: 48% 24%;
  }

  .movel-banner__fade {
    background: linear-gradient(
      180deg,
      rgba(3, 18, 79, 0) 58%,
      #03124F 100%
    );
  }

  .movel-banner__copy {
    padding: var(--space-5) var(--space-5) var(--space-6);
    gap: var(--space-4);
  }

  .movel-banner__copy .btn {
    width: 100%;
  }
}
</style>
