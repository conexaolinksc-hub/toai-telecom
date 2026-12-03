<script setup>
import { ArrowRight } from 'lucide-vue-next'
import { CONSTELLATION_CARDS, ORIGIN_STORY } from '../data/siteData.js'

defineProps({
  cards: {
    type: Array,
    default: () => CONSTELLATION_CARDS,
  },
  originStory: {
    type: Object,
    default: () => ORIGIN_STORY,
  },
})

const emit = defineEmits(['open-assistant', 'open-b2b'])

function openResidential() {
  emit('open-assistant', { planId: '600' })
}
</script>

<template>
  <section id="solucoes" class="section section--primary home-feature" aria-labelledby="home-feature-title">
    <div class="container home-feature__grid">
      <figure class="home-feature__media">
        <img
          src="/images/casa-conectada.webp"
          alt="Família fazendo chamada de vídeo na sala, com o roteador Wi-Fi na estante"
          width="1376"
          height="768"
          loading="lazy"
        />
      </figure>

      <div class="home-feature__copy">
        <h2 id="home-feature-title" class="home-feature__title brand-smile">
          Wi-Fi que chega no quarto também.
        </h2>
        <p class="home-feature__lead">
          Nosso técnico instala o roteador no ponto certo da casa para o sinal chegar bem na sala, nos quartos e no escritório.
        </p>

        <button type="button" class="btn btn--navy" @click="openResidential">
          <span>Consultar meu CEP</span>
          <ArrowRight :size="18" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.home-feature__grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  align-items: center;
  gap: clamp(24px, 3.6vw, 48px);
}

.home-feature__media {
  margin: 0;
  overflow: hidden;
  border-radius: 40px 12px 40px 12px;
  aspect-ratio: 16 / 9;
  background-color: var(--surface-secondary);
}

.home-feature__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.home-feature__copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-4);
}

.home-feature__title {
  margin: 0;
  font-size: var(--text-heading);
  line-height: var(--leading-heading, 1.08);
  letter-spacing: var(--tracking-heading, -0.03em);
  color: var(--text-primary);
}

.home-feature__lead {
  margin: 0;
  max-width: 44ch;
  font-size: var(--text-body);
  line-height: 1.55;
  color: var(--text-secondary);
}

@media (max-width: 860px) {
  .home-feature__grid {
    grid-template-columns: 1fr;
  }
}
</style>
