<script setup>
import { computed, ref, watch } from 'vue'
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

defineEmits(['open-assistant', 'open-b2b'])

function pickDefaultId(list = []) {
  const found = list.find((item) => item.defaultOpen) || list[0]
  return found ? found.id : null
}

const openId = ref(pickDefaultId(props.items))

watch(
  () => props.items,
  (nextItems) => {
    if (!Array.isArray(nextItems) || !nextItems.length) return
    if (!nextItems.some((item) => item.id === openId.value)) {
      openId.value = pickDefaultId(nextItems)
    }
  }
)

const whatsappDoubtHref = computed(() =>
  buildWhatsAppUrl('Olá! Tenho uma dúvida sobre os planos e cobertura da Toaí Telecom.')
)

function toggleItem(id) {
  openId.value = openId.value === id ? null : id
}
</script>

<template>
  <section id="duvidas" class="section section--primary faq-v3" aria-labelledby="faq-v3-heading">
    <div class="container faq-v3__grid">
      <div class="faq-v3__intro">
        <h2 id="faq-v3-heading">Perguntas frequentes</h2>
        <p class="faq-v3__lead">
          Não encontrou sua dúvida? Fale com nossa equipe pelo WhatsApp.
        </p>

        <a
          class="faq-v3__contact-link"
          :href="whatsappDoubtHref"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>Chamar no WhatsApp</span>
          <span class="circle-arrow" aria-hidden="true">
            <ArrowUpRight :size="18" :stroke-width="2" />
          </span>
        </a>
      </div>

      <div class="hairline-list faq-v3__list">
        <article
          v-for="item in props.items"
          :key="item.id"
          class="hairline-row faq-v3__item"
          :class="{ 'faq-v3__item--open': openId === item.id }"
        >
          <h3 class="faq-v3__heading">
            <button
              :id="`faq-trigger-${item.id}`"
              type="button"
              class="faq-v3__trigger"
              :aria-expanded="openId === item.id"
              :aria-controls="`faq-panel-${item.id}`"
              @click="toggleItem(item.id)"
            >
              <span class="faq-v3__question">{{ item.question }}</span>
              <span class="faq-v3__indicator" aria-hidden="true">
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
            class="faq-v3__collapse"
            :class="{ 'faq-v3__collapse--open': openId === item.id }"
          >
            <div class="faq-v3__collapse-inner">
              <p class="faq-v3__answer">{{ item.answer }}</p>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.faq-v3__grid {
  display: grid;
  grid-template-columns: minmax(280px, 0.38fr) minmax(0, 0.62fr);
  gap: clamp(24px, 4vw, 52px);
  align-items: start;
}

.faq-v3__intro {
  position: sticky;
  top: calc(var(--header-height) + 20px);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-3);
}

.faq-v3__lead {
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: var(--text-secondary);
  max-width: 42ch;
}

.faq-v3__contact-link {
  margin-top: var(--space-2);
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  font-family: var(--font-display);
  font-size: var(--text-body);
  font-weight: 700;
  color: var(--brand-navy);
  transition: color var(--duration-fast) var(--ease-studio);
}

.faq-v3__contact-link:hover {
  color: var(--brand-blue);
}

.faq-v3__item {
  padding-block: 0;
}

.faq-v3__heading {
  margin: 0;
  font-size: var(--text-body);
}

.faq-v3__trigger {
  width: 100%;
  padding-block: 0.875rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  text-align: left;
}

.faq-v3__question {
  font-family: var(--font-display);
  font-size: var(--text-body);
  font-weight: 600;
  line-height: var(--leading-body);
  color: var(--text-primary);
  max-width: 60ch;
  transition: color var(--duration-fast) var(--ease-studio);
}

.faq-v3__trigger:hover .faq-v3__question,
.faq-v3__item--open .faq-v3__question {
  color: var(--brand-navy);
}

.faq-v3__item--open .faq-v3__question {
  font-weight: 700;
}

.faq-v3__indicator {
  width: 36px;
  height: 36px;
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
    color var(--duration-normal) var(--ease-studio);
}

.faq-v3__trigger:hover .faq-v3__indicator {
  border-color: var(--brand-blue);
  color: var(--brand-blue);
}

.faq-v3__item--open .faq-v3__indicator {
  background-color: var(--brand-blue);
  border-color: var(--brand-blue);
  color: var(--text-inverse);
}

.faq-v3__collapse {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition:
    grid-template-rows var(--duration-normal) var(--ease-studio),
    opacity var(--duration-fast) var(--ease-studio);
}

.faq-v3__collapse--open {
  grid-template-rows: 1fr;
  opacity: 1;
}

.faq-v3__collapse-inner {
  overflow: hidden;
}

.faq-v3__answer {
  padding-bottom: var(--space-4);
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: var(--text-secondary);
  max-width: 62ch;
}

@media (max-width: 920px) {
  .faq-v3__grid {
    grid-template-columns: 1fr;
    gap: var(--space-5);
  }

  .faq-v3__intro {
    position: static;
  }
}
</style>
