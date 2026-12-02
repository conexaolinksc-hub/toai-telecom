<script setup>
import { computed, ref } from 'vue'
import { ArrowUpRight, Minus, Plus } from 'lucide-vue-next'
import { CHANNELS, FAQ_ITEMS, buildWhatsAppUrl } from '../data/siteData.js'

const props = defineProps({
  items: {
    type: Array,
    default: () => FAQ_ITEMS,
  },
  channels: {
    type: Object,
    default: () => CHANNELS,
  },
})

const emit = defineEmits(['open-assistant', 'open-b2b'])

const defaultOpenItem = props.items.find((item) => item.defaultOpen) || props.items[0]
const openId = ref(defaultOpenItem ? defaultOpenItem.id : null)

const whatsappDoubtHref = computed(() =>
  buildWhatsAppUrl('Olá! Tenho uma dúvida sobre os planos e cobertura da Toaí Telecom.')
)

function toggleItem(id) {
  openId.value = openId.value === id ? null : id
}
</script>

<template>
  <section id="duvidas" class="section section--primary faq-v2" aria-labelledby="faq-v2-heading">
    <div class="container faq-v2__grid">
      <!-- Coluna Esquerda Editorial (Zero caixas) -->
      <div class="faq-v2__intro">
        <span class="eyebrow">TIRE SUAS DÚVIDAS</span>
        <h2 id="faq-v2-heading" class="heading-editorial">
          Ainda ficou com alguma <strong>dúvida?</strong>
        </h2>
        <p class="section-lead">
          Respostas diretas sobre cobertura, Wi-Fi incluso e união das marcas.
        </p>

        <div class="faq-v2__contact">
          <a
            class="btn btn--outline"
            :href="whatsappDoubtHref"
            target="_blank"
            rel="noopener noreferrer"
          >
            Falar no WhatsApp
            <ArrowUpRight :size="18" :stroke-width="2" class="btn__arrow-diag" aria-hidden="true" />
          </a>

          <button
            type="button"
            class="faq-v2__b2b-link"
            @click="emit('open-b2b', { subject: 'projeto-corporativo' })"
          >
            Precisa de atendimento para empresa ou evento?
            <ArrowUpRight :size="15" :stroke-width="2" aria-hidden="true" />
          </button>
        </div>
      </div>

      <!-- Coluna Direita: Acordeão Aberto com Hairlines Suaves (Zero retângulos/bordas) -->
      <div class="hairline-list faq-v2__list">
        <article
          v-for="item in props.items"
          :key="item.id"
          class="hairline-row faq-v2__item"
          :class="{ 'faq-v2__item--open': openId === item.id }"
        >
          <h3 class="faq-v2__heading">
            <button
              :id="`faq-trigger-${item.id}`"
              type="button"
              class="faq-v2__trigger"
              :aria-expanded="openId === item.id"
              :aria-controls="`faq-panel-${item.id}`"
              @click="toggleItem(item.id)"
            >
              <span class="faq-v2__question">{{ item.question }}</span>
              <span class="faq-v2__indicator" aria-hidden="true">
                <Minus v-if="openId === item.id" :size="18" :stroke-width="2.2" />
                <Plus v-else :size="18" :stroke-width="2.2" />
              </span>
            </button>
          </h3>

          <div
            :id="`faq-panel-${item.id}`"
            role="region"
            :aria-labelledby="`faq-trigger-${item.id}`"
            :aria-hidden="openId !== item.id"
            class="faq-v2__collapse"
            :class="{ 'faq-v2__collapse--open': openId === item.id }"
          >
            <div class="faq-v2__collapse-inner">
              <p class="faq-v2__answer">{{ item.answer }}</p>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.faq-v2__grid {
  display: grid;
  grid-template-columns: minmax(280px, 0.38fr) minmax(0, 0.62fr);
  gap: clamp(36px, 5.5vw, 80px);
  align-items: start;
}

.faq-v2__intro {
  position: sticky;
  top: calc(var(--header-height) + 28px);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-4);
}

.faq-v2__contact {
  margin-top: var(--space-3);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-4);
}

.faq-v2__b2b-link {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--text-muted);
  text-align: left;
  transition: color var(--duration-fast) ease;
}

.faq-v2__b2b-link:hover {
  color: var(--brand-navy);
}

/* Acordeão Aberto sem Caixas */
.faq-v2__item {
  padding-block: 0;
}

.faq-v2__heading {
  margin: 0;
  font-size: var(--text-lg);
}

.faq-v2__trigger {
  width: 100%;
  padding-block: var(--space-6);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-5);
  text-align: left;
}

.faq-v2__question {
  font-family: var(--font-display);
  font-size: clamp(1.05rem, 1.45vw, 1.25rem);
  font-weight: 500;
  line-height: 1.35;
  color: var(--text-primary);
  transition: color var(--duration-fast) ease;
}

.faq-v2__trigger:hover .faq-v2__question,
.faq-v2__item--open .faq-v2__question {
  color: var(--brand-navy);
}

.faq-v2__item--open .faq-v2__question {
  font-weight: 600;
}

.faq-v2__indicator {
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  border-radius: var(--radius-pill);
  border: 1.5px solid var(--border-strong);
  color: var(--brand-navy);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition:
    background-color var(--duration-normal) var(--ease-studio),
    border-color var(--duration-normal) var(--ease-studio),
    color var(--duration-normal) var(--ease-studio),
    transform var(--duration-normal) var(--ease-studio);
}

.faq-v2__trigger:hover .faq-v2__indicator {
  border-color: var(--brand-blue);
  color: var(--brand-blue);
}

.faq-v2__item--open .faq-v2__indicator {
  background-color: var(--brand-blue);
  border-color: var(--brand-blue);
  color: var(--text-inverse);
}

/* Transição fluida sem saltos */
.faq-v2__collapse {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition:
    grid-template-rows var(--duration-normal) var(--ease-studio),
    opacity var(--duration-fast) ease;
}

.faq-v2__collapse--open {
  grid-template-rows: 1fr;
  opacity: 1;
}

.faq-v2__collapse-inner {
  overflow: hidden;
}

.faq-v2__answer {
  padding-bottom: var(--space-6);
  padding-right: clamp(0px, 4vw, 56px);
  font-size: var(--text-base);
  line-height: var(--leading-relaxed);
  color: var(--text-secondary);
}

@media (max-width: 920px) {
  .faq-v2__grid {
    grid-template-columns: 1fr;
    gap: var(--space-8);
  }

  .faq-v2__intro {
    position: static;
  }
}

@media (max-width: 560px) {
  .faq-v2__trigger {
    padding-block: var(--space-5);
  }

  .faq-v2__contact,
  .faq-v2__contact .btn {
    width: 100%;
  }
}
</style>
