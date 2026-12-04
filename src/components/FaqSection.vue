<script setup>
import { computed, ref, watch } from 'vue'
import { ArrowRight } from 'lucide-vue-next'
import { usePointerGlow } from '../composables/usePointerGlow.js'
import { CHANNELS, FAQ_ITEMS, buildWhatsAppUrl, publicAsset } from '../data/siteData.js'

const { onPointerMove: handleCardGlowMove, onPointerLeave: handleCardGlowLeave } = usePointerGlow()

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

const smileArcSrc = computed(() => publicAsset('brand/smile-arc.svg'))

const whatsappDoubtHref = computed(() =>
  buildWhatsAppUrl('Olá! Tenho uma dúvida sobre os planos e cobertura da Toaí Telecom.')
)

function toggleItem(id) {
  openId.value = openId.value === id ? null : id
}
</script>

<template>
  <section id="duvidas" class="section section--secondary faq-v3" aria-labelledby="faq-v3-heading">
    <div class="container faq-v3__grid">
      <aside
        v-reveal
        class="faq-v3__card"
        @pointermove="handleCardGlowMove"
        @pointerleave="handleCardGlowLeave"
      >
        <span class="faq-v3__card-glow" aria-hidden="true"></span>
        <span class="faq-v3__card-pointer-glow" aria-hidden="true"></span>
        <img
          :src="smileArcSrc"
          alt=""
          aria-hidden="true"
          width="160"
          height="58"
          class="faq-v3__card-smile"
          loading="lazy"
        />

        <div class="faq-v3__card-content">
          <h2 id="faq-v3-heading" class="faq-v3__card-title">Perguntas frequentes</h2>
          <p class="faq-v3__lead">
            Não achou sua dúvida? Fale com a nossa equipe pelo WhatsApp.
          </p>

          <a
            class="btn btn--cta faq-v3__cta"
            :href="whatsappDoubtHref"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Chamar no WhatsApp</span>
            <ArrowRight :size="18" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
          </a>
        </div>
      </aside>

      <div v-reveal="80" class="faq-v3__list">
        <article
          v-for="item in props.items"
          :key="item.id"
          class="faq-v3__item"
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
                <span class="faq-v3__plus-icon"></span>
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
  grid-template-columns: minmax(290px, 0.38fr) minmax(0, 0.62fr);
  gap: clamp(24px, 3.8vw, 48px);
  align-items: start;
}

.faq-v3__card {
  position: sticky;
  top: calc(var(--header-height) + 20px);
  background: linear-gradient(155deg, #041984 0%, #020F53 100%);
  border-radius: 24px;
  padding: clamp(24px, 3vw, 34px);
  color: var(--text-inverse);
  overflow: hidden;
  box-shadow: var(--shadow-md);
}

.faq-v3__card-glow {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    circle at 86% 18%,
    rgba(21, 132, 232, 0.28) 0%,
    rgba(21, 132, 232, 0) 56%
  );
  pointer-events: none;
}

.faq-v3__card-pointer-glow {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    circle 260px at var(--mx, 50%) var(--my, 20%),
    rgba(21, 132, 232, 0.24),
    transparent 72%
  );
  opacity: calc(var(--glow-active, 0) * 1);
  transition: opacity 260ms var(--ease-studio);
  pointer-events: none;
}

.faq-v3__card-smile {
  position: absolute;
  right: -22px;
  bottom: -16px;
  width: 176px;
  height: auto;
  opacity: 0.24;
  pointer-events: none;
  user-select: none;
  transition:
    transform 360ms var(--ease-studio),
    opacity 240ms var(--ease-studio);
}

.faq-v3__card:hover .faq-v3__card-smile {
  transform: translate(-3px, -3px) rotate(4deg);
  opacity: 0.32;
}

.faq-v3__card-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-4);
}

.faq-v3__card-title {
  margin: 0;
  font-size: var(--text-heading);
  line-height: var(--leading-heading);
  letter-spacing: var(--tracking-heading);
  color: var(--text-inverse);
}

.faq-v3__lead {
  margin: 0;
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: var(--text-inverse-muted);
  max-width: 36ch;
}

.faq-v3__cta {
  margin-top: var(--space-1);
}

.faq-v3__list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.faq-v3__item {
  position: relative;
  overflow: hidden;
  background-color: var(--surface-primary);
  border-radius: 16px;
  border: 1px solid rgba(4, 25, 132, 0.08);
  padding-inline: clamp(18px, 2.2vw, 24px);
  transition:
    transform var(--duration-fast) var(--ease-studio),
    border-color var(--duration-fast) var(--ease-studio),
    box-shadow var(--duration-fast) var(--ease-studio);
}

.faq-v3__item::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 3px;
  background-color: var(--brand-blue);
  transform: scaleY(0);
  transform-origin: top center;
  transition: transform var(--duration-normal) var(--ease-studio);
  pointer-events: none;
}

.faq-v3__item:hover {
  border-color: rgba(21, 132, 232, 0.24);
  transform: translateY(-1px);
}

.faq-v3__item--open {
  border-color: rgba(21, 132, 232, 0.38);
  box-shadow: var(--shadow-xs);
}

.faq-v3__item--open::before {
  transform: scaleY(1);
}

.faq-v3__heading {
  margin: 0;
  font-size: var(--text-body);
}

.faq-v3__trigger {
  width: 100%;
  padding-block: 1rem;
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
    color var(--duration-normal) var(--ease-studio),
    transform var(--duration-fast) var(--ease-studio);
}

.faq-v3__plus-icon {
  position: relative;
  width: 14px;
  height: 14px;
  display: block;
}

.faq-v3__plus-icon::before,
.faq-v3__plus-icon::after {
  content: '';
  position: absolute;
  border-radius: 2px;
  background-color: currentColor;
  transition:
    transform var(--duration-normal) var(--ease-studio),
    opacity var(--duration-fast) var(--ease-studio);
}

.faq-v3__plus-icon::before {
  top: 50%;
  left: 0;
  right: 0;
  height: 2px;
  transform: translateY(-50%) rotate(0deg);
}

.faq-v3__plus-icon::after {
  left: 50%;
  top: 0;
  bottom: 0;
  width: 2px;
  transform: translateX(-50%) rotate(0deg) scaleY(1);
}

.faq-v3__trigger:hover .faq-v3__indicator {
  border-color: var(--brand-blue);
  color: var(--brand-blue);
  transform: scale(1.06);
}

.faq-v3__item--open .faq-v3__indicator {
  background-color: var(--brand-blue);
  border-color: var(--brand-blue);
  color: var(--text-inverse);
}

.faq-v3__item--open .faq-v3__plus-icon::before {
  transform: translateY(-50%) rotate(180deg);
}

.faq-v3__item--open .faq-v3__plus-icon::after {
  transform: translateX(-50%) rotate(90deg) scaleY(0);
  opacity: 0;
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
  margin: 0;
  padding-bottom: 1.1rem;
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: var(--text-secondary);
  max-width: 60ch;
  transform: translateY(-4px);
  transition: transform var(--duration-normal) var(--ease-studio);
}

.faq-v3__collapse--open .faq-v3__answer {
  transform: translateY(0);
}

@media (max-width: 920px) {
  .faq-v3__grid {
    grid-template-columns: 1fr;
    gap: var(--space-5);
  }

  .faq-v3__card {
    position: relative;
    top: auto;
  }
}

@media (max-width: 560px) {
  .faq-v3__cta {
    width: 100%;
  }
}
</style>
