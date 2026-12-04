<script setup>
import { onBeforeUnmount, ref } from 'vue'
import { ArrowUpRight, BookOpen, X } from 'lucide-vue-next'
import { BLOG_TECH_TIPS, publicAsset } from '../data/siteData.js'

const props = defineProps({
  posts: {
    type: Array,
    default: () => BLOG_TECH_TIPS,
  },
})

const symbolSrc = publicAsset('brand/symbol-smile.svg')
const toastMessage = ref('')
let toastTimer = null

function clearToast() {
  toastMessage.value = ''
  if (toastTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(toastTimer)
    toastTimer = null
  }
}

function handleCardClick(item) {
  clearToast()
  toastMessage.value = `Em breve: "${item.title}" estará disponível no Blog Dicas do Técnico.`
  if (typeof window !== 'undefined') {
    toastTimer = window.setTimeout(() => {
      toastMessage.value = ''
      toastTimer = null
    }, 3800)
  }
}

onBeforeUnmount(() => {
  if (toastTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(toastTimer)
    toastTimer = null
  }
})
</script>

<template>
  <section id="blog" class="section section--tint blog-tips" aria-labelledby="blog-tips-heading">
    <div class="container">
      <header class="blog-tips__header">
        <div class="blog-tips__pill">
          <img
            :src="symbolSrc"
            alt=""
            aria-hidden="true"
            width="28"
            height="31"
            class="blog-tips__symbol"
          />
          <h2 id="blog-tips-heading" class="blog-tips__title">
            <span class="blog-tips__brand">Blog</span>
            <span class="blog-tips__sep" aria-hidden="true"></span>
            <span>Dicas do Técnico</span>
          </h2>
        </div>

        <p class="blog-tips__lead">
          Guias rápidos da nossa equipe para você aproveitar melhor sua conexão.
        </p>
      </header>

      <div class="blog-tips__grid">
        <button
          v-for="(item, idx) in props.posts"
          :key="item.id"
          v-reveal="idx * 70"
          type="button"
          class="blog-card"
          @click="handleCardClick(item)"
        >
          <div class="blog-card__media">
            <img
              :src="item.image"
              :alt="item.alt || item.title"
              width="640"
              height="360"
              loading="lazy"
              class="blog-card__img"
            />
          </div>

          <div class="blog-card__body">
            <div class="blog-card__title-row">
              <h3 class="blog-card__title">{{ item.title }}</h3>
              <ArrowUpRight :size="16" :stroke-width="2" class="blog-card__arrow" aria-hidden="true" />
            </div>
            <p class="blog-card__summary">{{ item.summary }}</p>
          </div>
        </button>
      </div>
    </div>

    <Teleport to="body">
      <Transition name="blog-toast">
        <div
          v-if="toastMessage"
          class="blog-toast"
          role="status"
          aria-live="polite"
        >
          <span class="blog-toast__icon" aria-hidden="true">
            <BookOpen :size="17" :stroke-width="2" />
          </span>
          <span class="blog-toast__text">{{ toastMessage }}</span>
          <button
            type="button"
            class="blog-toast__close"
            aria-label="Fechar aviso"
            @click="clearToast"
          >
            <X :size="16" :stroke-width="2" aria-hidden="true" />
          </button>
        </div>
      </Transition>
    </Teleport>
  </section>
</template>

<style scoped>
.blog-tips__header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  margin-bottom: clamp(24px, 3vw, 36px);
}

.blog-tips__pill {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  padding: 10px 26px 10px 18px;
  border-radius: var(--radius-pill);
  background-color: var(--surface-primary);
  border: 1px solid rgba(4, 25, 132, 0.08);
  box-shadow: var(--shadow-xs);
  max-width: 100%;
}

.blog-tips__symbol {
  height: 30px;
  width: auto;
  flex-shrink: 0;
  display: block;
}

.blog-tips__title {
  margin: 0;
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  font-family: var(--font-display);
  font-size: var(--text-heading);
  font-weight: 700;
  line-height: 1.08;
  letter-spacing: var(--tracking-heading);
  color: var(--brand-navy);
}

.blog-tips__brand {
  font-weight: 800;
  color: var(--brand-blue);
}

.blog-tips__sep {
  width: 1.5px;
  height: 0.9em;
  background-color: var(--border-strong);
  display: inline-block;
  flex-shrink: 0;
}

.blog-tips__lead {
  margin: 0;
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: var(--text-secondary);
  max-width: 44ch;
}

.blog-tips__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: clamp(16px, 2vw, 24px);
  align-items: start;
}

.blog-card {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
  text-align: left;
  transition: transform var(--duration-normal) var(--ease-studio);
}

.blog-card:hover {
  transform: translateY(-3px);
}

.blog-card__media {
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 16px;
  overflow: hidden;
  background-color: var(--brand-navy-deep);
  box-shadow: var(--shadow-xs);
  border: 1px solid rgba(4, 25, 132, 0.08);
  transition:
    box-shadow var(--duration-normal) var(--ease-studio),
    border-color var(--duration-normal) var(--ease-studio);
}

.blog-card:hover .blog-card__media {
  box-shadow: var(--shadow-md);
  border-color: rgba(21, 132, 232, 0.34);
}

.blog-card__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 420ms var(--ease-studio);
}

.blog-card:hover .blog-card__img {
  transform: scale(1.045);
}

.blog-card__body {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding-inline: 2px;
}

.blog-card__title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
}

.blog-card__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: var(--text-body);
  font-weight: 700;
  line-height: var(--leading-tight);
  color: var(--brand-navy);
  transition: color var(--duration-fast) var(--ease-studio);
}

.blog-card:hover .blog-card__title,
.blog-card:focus-visible .blog-card__title {
  color: var(--brand-blue);
}

.blog-card__arrow {
  flex-shrink: 0;
  margin-top: 2px;
  color: var(--brand-blue);
  opacity: 0.72;
  transition:
    transform var(--duration-fast) var(--ease-studio),
    opacity var(--duration-fast) var(--ease-studio);
}

.blog-card:hover .blog-card__arrow {
  opacity: 1;
  transform: translate(2px, -2px);
}

.blog-card__summary {
  margin: 0;
  font-size: var(--text-sm);
  line-height: var(--leading-sm);
  color: var(--text-secondary);
}

.blog-toast {
  position: fixed;
  left: 20px;
  bottom: 20px;
  z-index: 60;
  max-width: min(440px, calc(100vw - 104px));
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 12px 14px;
  border-radius: 16px;
  background-color: var(--brand-navy-deep);
  color: var(--text-inverse);
  border: 1px solid rgba(158, 208, 255, 0.28);
  box-shadow: var(--shadow-lg);
}

.blog-toast__icon {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-pill);
  background-color: rgba(21, 132, 232, 0.24);
  color: var(--brand-blue-soft);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.blog-toast__text {
  font-size: var(--text-sm);
  line-height: var(--leading-sm);
  color: var(--text-inverse);
}

.blog-toast__close {
  width: 28px;
  height: 28px;
  border-radius: var(--radius-pill);
  color: var(--text-inverse-muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition:
    background-color var(--duration-fast) var(--ease-studio),
    color var(--duration-fast) var(--ease-studio);
}

.blog-toast__close:hover {
  background-color: rgba(255, 255, 255, 0.14);
  color: var(--text-inverse);
}

.blog-toast-enter-active,
.blog-toast-leave-active {
  transition:
    opacity var(--duration-normal) var(--ease-studio),
    transform var(--duration-normal) var(--ease-studio);
}

.blog-toast-enter-from,
.blog-toast-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

@media (max-width: 1024px) {
  .blog-tips__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .blog-tips__pill {
    padding: 10px 18px 10px 14px;
    border-radius: 20px;
    gap: 10px;
  }

  .blog-tips__symbol {
    height: 24px;
  }

  .blog-tips__title {
    gap: 8px;
  }

  .blog-tips__grid {
    grid-template-columns: 1fr;
    gap: var(--space-5);
  }

  .blog-toast {
    left: 16px;
    bottom: 16px;
    max-width: calc(100vw - 96px);
  }
}
</style>
