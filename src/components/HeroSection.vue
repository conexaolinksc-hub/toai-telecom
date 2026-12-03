<script setup>
import { ref, watch } from 'vue'
import { ArrowRight, MapPin } from 'lucide-vue-next'
import { buildWhatsAppUrl, formatCep, publicAsset } from '../data/siteData.js'

const heroPhotoSrc = publicAsset('images/hero-casal.webp')

const props = defineProps({
  featuredPlan: {
    type: Object,
    default: () => ({
      id: '600',
      speedNumber: '600',
      speedUnit: 'Mega',
      priceFormatted: 'R$ 99,90',
    }),
  },
  initialCep: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['open-assistant'])

const cepInput = ref(formatCep(props.initialCep || ''))

const salesWhatsappHref = buildWhatsAppUrl(
  'Olá! Vim pelo site da Toaí e quero falar com um vendedor sobre os planos de internet.'
)

watch(
  () => props.initialCep,
  (nextCep) => {
    const formatted = formatCep(nextCep || '')
    if (formatted !== cepInput.value) {
      cepInput.value = formatted
    }
  }
)

function handleCepInput(event) {
  const formatted = formatCep(event.target.value)
  cepInput.value = formatted
  event.target.value = formatted
}

function handleConsultCoverage() {
  const formatted = formatCep(cepInput.value)
  cepInput.value = formatted
  emit('open-assistant', {
    cep: formatted,
    planId: String(props.featuredPlan?.id || '600'),
  })
}
</script>

<template>
  <section id="inicio" class="hero">
    <div class="hero__media" aria-hidden="true">
      <img
        :src="heroPhotoSrc"
        alt=""
        width="940"
        height="571"
        fetchpriority="high"
        decoding="async"
        class="hero__photo"
      />
      <div class="hero__scrim"></div>
    </div>

    <div class="container hero__inner">
      <div class="hero__content">
        <h1 class="hero__title">
          Internet que aproxima tudo <span class="hero__accent">o que importa.</span>
        </h1>

        <div class="hero__conversion">
          <form class="hero__cep-bar" novalidate @submit.prevent="handleConsultCoverage">
            <div class="hero__cep-field">
              <label for="hero-cep-input" class="sr-only">Seu CEP</label>
              <span class="hero__cep-pin" aria-hidden="true">
                <MapPin :size="18" :stroke-width="2" />
              </span>
              <input
                id="hero-cep-input"
                :value="cepInput"
                type="text"
                inputmode="numeric"
                autocomplete="postal-code"
                maxlength="9"
                placeholder="Seu CEP"
                class="hero__cep-input"
                @input="handleCepInput"
              />
            </div>

            <button type="submit" class="btn btn--cta hero__cep-submit">
              <span>Ver se chega aqui</span>
              <ArrowRight :size="17" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
            </button>
          </form>

          <p class="hero__alt">
            Não sabe o CEP?
            <a :href="salesWhatsappHref" target="_blank" rel="noopener noreferrer">
              Chame um vendedor no WhatsApp
            </a>
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  width: 100%;
  height: clamp(540px, 68vh, 620px);
  min-height: 540px;
  overflow: hidden;
  background-color: var(--brand-navy-deep);
  color: var(--text-inverse);
}

.hero__media {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}

.hero__photo {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 78%;
  height: 100%;
  max-width: none;
  object-fit: cover;
  object-position: 62% 24%;
}

.hero__scrim {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(
      180deg,
      rgba(2, 15, 83, 0.16) 0%,
      rgba(2, 15, 83, 0) 22%
    ),
    linear-gradient(
      90deg,
      #020F53 0%,
      #020F53 27%,
      rgba(3, 18, 92, 0.92) 37%,
      rgba(4, 25, 132, 0.5) 50%,
      rgba(4, 25, 132, 0.16) 68%,
      rgba(4, 25, 132, 0.08) 100%
    );
}

.hero__inner {
  position: relative;
  z-index: 1;
  height: 100%;
  display: flex;
  align-items: stretch;
}

.hero__content {
  width: 100%;
  max-width: 560px;
  padding-top: calc(76px + clamp(28px, 3.8vw, 48px));
  padding-bottom: clamp(28px, 3.5vw, 44px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: flex-start;
}

.hero__title {
  margin: 0;
  max-width: 11.5ch;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: clamp(2.25rem, 4.3vw, 3.75rem);
  line-height: 1.02;
  letter-spacing: -0.035em;
  color: var(--text-inverse);
}

.hero__accent {
  display: block;
  color: #8DC9FF;
}

.hero__conversion {
  width: 100%;
  max-width: 520px;
  margin-top: clamp(22px, 3vw, 34px);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.hero__cep-bar {
  width: 100%;
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: 6px;
  border-radius: var(--radius-pill);
  background-color: var(--surface-primary);
  box-shadow: 0 16px 36px rgba(2, 15, 83, 0.28);
  transition: box-shadow var(--duration-fast) var(--ease-studio);
}

.hero__cep-bar:focus-within {
  box-shadow:
    0 16px 36px rgba(2, 15, 83, 0.34),
    0 0 0 3px rgba(158, 208, 255, 0.44);
}

.hero__cep-field {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding-left: 0.5rem;
}

.hero__cep-pin {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border-radius: var(--radius-pill);
  background-color: var(--surface-tint);
  color: var(--brand-blue);
}

.hero__cep-input {
  width: 100%;
  min-width: 0;
  min-height: 44px;
  border: 0;
  outline: none;
  background: transparent;
  font-family: var(--font-body);
  font-size: var(--text-body);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--text-primary);
}

.hero__cep-input::placeholder {
  color: var(--text-muted);
}

.hero__cep-submit {
  flex-shrink: 0;
  min-height: 46px;
  padding: 0.5rem 1.35rem;
  font-size: var(--text-sm);
}

.hero__alt {
  margin: 12px 0 0 8px;
  font-family: var(--font-body);
  font-size: var(--text-sm);
  line-height: var(--leading-sm);
  color: rgba(255, 255, 255, 0.88);
}

.hero__alt a {
  font-weight: 700;
  color: #9ED0FF;
  text-decoration: underline;
  text-underline-offset: 3px;
  transition: color var(--duration-fast) var(--ease-studio);
}

.hero__alt a:hover {
  color: var(--text-inverse);
}

@media (max-width: 768px) {
  .hero {
    height: auto;
    min-height: 540px;
  }

  .hero__photo {
    width: 100%;
    object-position: 64% 18%;
  }

  .hero__scrim {
    background: linear-gradient(
      180deg,
      rgba(2, 15, 83, 0.22) 0%,
      rgba(2, 15, 83, 0.16) 30%,
      rgba(2, 15, 83, 0.78) 54%,
      rgba(2, 15, 83, 0.96) 74%,
      #020F53 100%
    );
  }

  .hero__inner {
    min-height: 540px;
    align-items: flex-end;
  }

  .hero__content {
    max-width: 100%;
    padding-top: 236px;
    padding-bottom: 26px;
    justify-content: flex-end;
  }

  .hero__title {
    font-size: clamp(2rem, 8.2vw, 2.5rem);
  }

  .hero__conversion {
    max-width: 100%;
    margin-top: 20px;
  }
}

@media (max-width: 520px) {
  .hero__cep-bar {
    flex-direction: column;
    align-items: stretch;
    border-radius: 22px;
    padding: 8px;
    gap: 8px;
  }

  .hero__cep-field {
    padding-inline: 0.375rem;
    border-radius: 14px;
    background-color: var(--surface-secondary);
  }

  .hero__cep-pin {
    background-color: var(--surface-primary);
  }

  .hero__cep-submit {
    width: 100%;
    min-height: 48px;
    font-size: var(--text-body);
  }

  .hero__alt {
    margin-left: 2px;
  }
}
</style>
