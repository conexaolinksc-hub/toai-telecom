<script setup>
import { computed } from 'vue'
import { ORIGIN_STORY, publicAsset } from '../data/siteData.js'

const props = defineProps({
  originStory: {
    type: Object,
    default: () => ORIGIN_STORY,
  },
})

const founders = computed(() =>
  Array.isArray(props.originStory?.founders) && props.originStory.founders.length
    ? props.originStory.founders
    : ORIGIN_STORY.founders
)

function handleImgFallback(event, fallbackSrc) {
  const img = event.target
  if (!fallbackSrc || img.dataset.fallbackApplied) return
  img.dataset.fallbackApplied = '1'
  img.src = fallbackSrc
}
</script>

<template>
  <section id="quem-somos" class="founders-strip brand-arc-bg" aria-labelledby="founders-strip-title">
    <div class="container founders-strip__inner">
      <div class="founders-strip__copy">
        <h2 id="founders-strip-title" class="founders-strip__title">
          Quatro provedores daqui viraram um só.
        </h2>
        <p class="founders-strip__lead">
          Se você era cliente de uma dessas marcas, está no lugar certo: agora somos todos Toaí.
        </p>
      </div>

      <ul class="founders-strip__logos" aria-label="Marcas que formaram a Toaí">
        <li v-for="founder in founders" :key="founder.id" class="founders-strip__logo">
          <img
            :src="founder.logo || publicAsset(`brand/founders/${founder.id}.webp`)"
            :alt="founder.name"
            loading="lazy"
            @error="(e) => handleImgFallback(e, founder.logoFallback)"
          />
        </li>
        <li class="founders-strip__arrow" aria-hidden="true">→</li>
        <li class="founders-strip__logo founders-strip__logo--toai">
          <img src="/brand/logo-completa.svg" alt="Toaí Telecom" loading="lazy" />
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.founders-strip {
  background-color: var(--surface-secondary);
  padding-block: clamp(32px, 4vw, 48px);
  margin-top: clamp(8px, 1.5vw, 16px);
}

.founders-strip__inner {
  display: grid;
  grid-template-columns: minmax(240px, 0.8fr) minmax(0, 1.6fr);
  align-items: center;
  gap: clamp(24px, 4vw, 56px);
}

.founders-strip__title {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: var(--text-body);
  line-height: 1.3;
  color: var(--brand-navy);
}

.founders-strip__lead {
  margin: 0.4rem 0 0;
  font-size: var(--text-sm);
  line-height: 1.5;
  color: var(--text-secondary);
  max-width: 40ch;
}

.founders-strip__logos {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: clamp(10px, 1.5vw, 18px);
}

.founders-strip__logo {
  flex: 1 1 0;
  min-width: 0;
  height: 72px;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-lg);
  background-color: var(--surface-primary);
  box-shadow: 0 6px 18px rgba(2, 15, 83, 0.06);
}

.founders-strip__logo img {
  max-width: 100%;
  max-height: 44px;
  width: auto;
  height: auto;
  object-fit: contain;
}

.founders-strip__logo--toai {
  background-color: var(--surface-primary);
  outline: 2px solid var(--brand-blue);
  outline-offset: -2px;
}

.founders-strip__arrow {
  flex: 0 0 auto;
  font-family: var(--font-display);
  font-size: var(--text-heading);
  font-weight: 700;
  line-height: 1;
  color: var(--brand-blue);
}

@media (max-width: 980px) {
  .founders-strip__inner {
    grid-template-columns: 1fr;
    text-align: center;
  }

  .founders-strip__lead {
    margin-inline: auto;
  }

  .founders-strip__logos {
    flex-wrap: wrap;
    justify-content: center;
  }

  .founders-strip__logo {
    flex: 0 0 calc(50% - 9px);
    height: 64px;
  }

  .founders-strip__arrow {
    flex-basis: 100%;
    transform: rotate(90deg);
    font-size: var(--text-body);
  }

  .founders-strip__logo--toai {
    flex-basis: 60%;
  }
}
</style>
