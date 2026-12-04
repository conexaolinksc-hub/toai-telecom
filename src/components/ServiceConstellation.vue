<script setup>
import { computed } from 'vue'
import { ArrowRight } from 'lucide-vue-next'
import { usePointerGlow } from '../composables/usePointerGlow.js'
import { CHANNELS, buildWhatsAppUrl, publicAsset } from '../data/siteData.js'

const { onPointerMove: handleGlowMove, onPointerLeave: handleGlowLeave } = usePointerGlow()

defineProps({
  channels: {
    type: Object,
    default: () => CHANNELS,
  },
})

defineEmits(['open-assistant', 'open-b2b'])

const movelLogoSrc = computed(() => publicAsset('brand/logo-toai-movel-white.png'))
const movelBannerSrc = computed(() => publicAsset('images/banner-movel-chip.webp'))

const movelWhatsappHref = computed(() =>
  buildWhatsAppUrl('Olá! Quero conhecer os planos e pedir o chip Toaí Móvel.')
)
</script>

<template>
  <section id="movel" class="section section--primary movel-section" aria-labelledby="movel-heading">
    <div class="container">
      <div
        v-reveal
        class="movel-banner"
        @pointermove="handleGlowMove"
        @pointerleave="handleGlowLeave"
      >
        <span class="movel-banner__glow" aria-hidden="true"></span>
        <span class="movel-banner__pointer-glow" aria-hidden="true"></span>
        <span class="movel-banner__mesh" aria-hidden="true"></span>

        <svg
          class="movel-banner__arc movel-banner__arc--blue"
          viewBox="43 136 160 58"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M192.81,138.35c-2.74-2.29-6.88-1.74-8.87,1.23-14.42,21.5-36.98,35.34-62.35,35.34s-46.71-13.11-61.17-33.62c-2.03-2.88-6.1-3.38-8.79-1.12l-5.74,4.81c-2.29,1.91-2.84,5.21-1.29,7.76,15.96,26.3,44.85,43.87,77.86,43.87s62.65-18.03,78.47-44.89c1.5-2.55.93-5.81-1.33-7.7l-6.79-5.69Z"
            fill="#1584E8"
          />
        </svg>

        <svg
          class="movel-banner__arc movel-banner__arc--green"
          viewBox="43 136 160 58"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M192.81,138.35c-2.74-2.29-6.88-1.74-8.87,1.23-14.42,21.5-36.98,35.34-62.35,35.34s-46.71-13.11-61.17-33.62c-2.03-2.88-6.1-3.38-8.79-1.12l-5.74,4.81c-2.29,1.91-2.84,5.21-1.29,7.76,15.96,26.3,44.85,43.87,77.86,43.87s62.65-18.03,78.47-44.89c1.5-2.55.93-5.81-1.33-7.7l-6.79-5.69Z"
            fill="#22C55E"
          />
        </svg>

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

        <div class="movel-banner__copy">
          <img
            :src="movelLogoSrc"
            alt="Toaí Móvel"
            width="224"
            height="118"
            class="movel-banner__logo"
            loading="lazy"
          />

          <h2 id="movel-heading" class="movel-banner__title">
            Toaí em <span class="movel-banner__accent">todos os momentos</span>
          </h2>

          <p class="movel-banner__lead">
            Chip com cobertura nacional, portabilidade simples e atendimento no mesmo WhatsApp.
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
  min-height: 430px;
  display: grid;
  grid-template-columns: minmax(0, 0.96fr) minmax(0, 1.04fr);
  align-items: center;
  box-shadow: var(--shadow-md);
}

.movel-banner__glow {
  position: absolute;
  inset: 0;
  z-index: 1;
  background:
    radial-gradient(circle at 12% 20%, rgba(21, 132, 232, 0.24) 0%, rgba(21, 132, 232, 0) 46%),
    radial-gradient(circle at 30% 88%, rgba(34, 197, 94, 0.16) 0%, rgba(34, 197, 94, 0) 42%);
  pointer-events: none;
}

.movel-banner__pointer-glow {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: radial-gradient(
    circle 340px at var(--mx, 25%) var(--my, 40%),
    rgba(34, 197, 94, 0.2),
    rgba(21, 132, 232, 0.12) 45%,
    transparent 72%
  );
  opacity: calc(var(--glow-active, 0) * 1);
  transition: opacity 280ms var(--ease-studio);
  pointer-events: none;
}

.movel-banner__mesh {
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  width: 56%;
  z-index: 1;
  background-image: radial-gradient(rgba(255, 255, 255, 0.7) 1px, transparent 1px);
  background-size: 18px 18px;
  opacity: 0.06;
  mask-image: radial-gradient(ellipse at 26% 50%, #000 18%, transparent 74%);
  -webkit-mask-image: radial-gradient(ellipse at 26% 50%, #000 18%, transparent 74%);
  pointer-events: none;
}

.movel-banner__arc {
  position: absolute;
  z-index: 1;
  pointer-events: none;
  user-select: none;
  transition:
    transform 480ms var(--ease-studio),
    opacity 320ms var(--ease-studio);
}

.movel-banner__arc--blue {
  top: -18px;
  left: -34px;
  width: 210px;
  height: auto;
  opacity: 0.15;
  transform: rotate(-16deg);
}

.movel-banner:hover .movel-banner__arc--blue {
  transform: translate(4px, -4px) rotate(-13deg);
  opacity: 0.22;
}

.movel-banner__arc--green {
  bottom: -24px;
  left: 24%;
  width: 176px;
  height: auto;
  opacity: 0.14;
  transform: rotate(10deg);
}

.movel-banner:hover .movel-banner__arc--green {
  transform: translate(-4px, -4px) rotate(13deg);
  opacity: 0.2;
}

.movel-banner__media {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 70%;
  z-index: 0;
  overflow: hidden;
}

.movel-banner__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 62% 26%;
  display: block;
  transition: transform 550ms var(--ease-studio);
}

.movel-banner:hover .movel-banner__media img {
  transform: scale(1.035);
}

.movel-banner__fade {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    #03124F 0%,
    #03124F 18%,
    rgba(3, 18, 79, 0.94) 28%,
    rgba(3, 18, 79, 0.72) 38%,
    rgba(3, 18, 79, 0.36) 49%,
    rgba(3, 18, 79, 0.10) 58%,
    rgba(3, 18, 79, 0) 68%
  );
  pointer-events: none;
}

.movel-banner__copy {
  position: relative;
  z-index: 2;
  grid-column: 1;
  padding: clamp(32px, 4.2vw, 52px);
  padding-right: clamp(20px, 2.5vw, 32px);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: var(--space-4);
}

.movel-banner__logo {
  height: 36px;
  width: auto;
  display: block;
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
  max-width: 42ch;
}

@media (max-width: 860px) {
  .movel-banner {
    grid-template-columns: 1fr;
    min-height: 0;
  }

  .movel-banner__media {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 10;
  }

  .movel-banner__media img {
    object-position: 50% 24%;
  }

  .movel-banner__fade {
    background: linear-gradient(
      180deg,
      rgba(3, 18, 79, 0) 52%,
      rgba(3, 18, 79, 0.68) 80%,
      #03124F 100%
    );
  }

  .movel-banner__mesh {
    width: 100%;
    top: auto;
    height: 60%;
  }

  .movel-banner__arc--blue {
    top: auto;
    bottom: 42%;
    left: -40px;
    width: 160px;
  }

  .movel-banner__arc--green {
    right: -24px;
    left: auto;
    bottom: -20px;
    width: 150px;
  }

  .movel-banner__copy {
    padding: var(--space-5) var(--space-5) var(--space-6);
    gap: var(--space-4);
  }

  .movel-banner__logo {
    height: 30px;
  }

  .movel-banner__copy .btn {
    width: 100%;
  }
}
</style>
