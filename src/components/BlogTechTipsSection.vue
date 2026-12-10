<script setup>
import { BLOG_TECH_TIPS, publicAsset } from '../data/siteData.js'

const props = defineProps({
  posts: {
    type: Array,
    default: () => BLOG_TECH_TIPS,
  },
})

const emit = defineEmits(['open-blog-post'])

const symbolSrc = publicAsset('brand/symbol-smile.svg')

function handleCardClick(item) {
  if (!item?.id) return
  emit('open-blog-post', item.id)
}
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
            width="24"
            height="27"
            class="blog-tips__symbol"
          />
          <h2 id="blog-tips-heading" class="blog-tips__title">
            <span class="blog-tips__brand">Blog</span>
            <span class="blog-tips__sep" aria-hidden="true"></span>
            <span class="blog-tips__sub">Dicas do Técnico</span>
          </h2>
        </div>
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
            </div>
            <p class="blog-card__summary">{{ item.summary }}</p>
          </div>
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.blog-tips {
  background-color: #EBF3FF;
  border-top: 1px solid rgba(4, 25, 132, 0.06);
  padding-block: clamp(44px, 3.62vw, 52px);
}

.blog-tips__header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  margin-bottom: 32px;
}

.blog-tips__pill {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 9px 23px 9px 16px;
  border-radius: 20px 20px 20px 0;
  background-color: var(--surface-primary);
  border: 1px solid rgba(4, 25, 132, 0.08);
  box-shadow: 0 4px 12px rgba(2, 15, 83, 0.06);
  max-width: 100%;
}

.blog-tips__symbol {
  height: 27px;
  width: 24px;
  flex-shrink: 0;
  display: block;
}

.blog-tips__title {
  margin: 0;
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  font-family: var(--font-display);
  font-size: clamp(1.55rem, 2.22vw, 2rem);
  font-weight: 800;
  line-height: 1.08;
  letter-spacing: var(--tracking-heading);
  color: #041984;
}

.blog-tips__brand {
  font-family: var(--font-display);
  font-size: clamp(1.55rem, 2.22vw, 2rem);
  font-weight: 800;
  line-height: 1.15;
  color: #1584E8;
}

.blog-tips__sub {
  font-family: var(--font-display);
  font-size: clamp(1.15rem, 1.55vw, 1.375rem);
  font-weight: 900;
  line-height: 1.2;
  letter-spacing: -0.01em;
  color: #041984;
}

.blog-tips__sep {
  width: 1.5px;
  height: 26px;
  background-color: #C4D3EA;
  display: inline-block;
  flex-shrink: 0;
}

.blog-tips__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px;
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
  border-radius: 24px 24px 24px 0;
  overflow: hidden;
  background-color: transparent;
  box-shadow: none;
  border: none;
  transition: box-shadow var(--duration-normal) var(--ease-studio);
}

.blog-card:hover .blog-card__media {
  box-shadow: var(--shadow-md);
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
  line-height: 1.2;
  color: #0052B1;
  transition: color var(--duration-fast) var(--ease-studio);
}

.blog-card:hover .blog-card__title,
.blog-card:focus-visible .blog-card__title {
  color: var(--brand-blue);
}

.blog-card__summary {
  margin: 0;
  font-size: 14px;
  line-height: 1.45;
  color: var(--text-muted);
}

@media (max-width: 1024px) {
  .blog-tips__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .blog-tips__pill {
    padding: 10px 18px 10px 14px;
    border-radius: 16px 16px 16px 0;
    gap: 10px;
  }

  .blog-tips__symbol {
    height: 22px;
  }

  .blog-tips__title {
    gap: 8px;
  }

  .blog-tips__grid {
    grid-template-columns: 1fr;
    gap: var(--space-5);
  }
}
</style>
