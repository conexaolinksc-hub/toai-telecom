<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import {
  ArrowRight,
  Check,
  Link2,
  MessageCircle,
  Share2,
} from 'lucide-vue-next'
import {
  BLOG_TECH_TIPS,
  CHANNELS,
  buildWhatsAppUrl,
  publicAsset,
} from '../data/siteData.js'

const props = defineProps({
  slug: {
    type: String,
    default: 'dicas-wifi',
  },
  posts: {
    type: Array,
    default: () => BLOG_TECH_TIPS,
  },
  channels: {
    type: Object,
    default: () => CHANNELS,
  },
})

const emit = defineEmits(['navigate-home', 'open-blog-post'])

const symbolSrc = publicAsset('brand/symbol-smile.svg')
const linkCopied = ref(false)
let copyTimer = null

const post = computed(() => {
  const list = Array.isArray(props.posts) ? props.posts : BLOG_TECH_TIPS
  return list.find((item) => item.id === props.slug) || list[0]
})

const relatedPosts = computed(() => {
  const list = Array.isArray(props.posts) ? props.posts : BLOG_TECH_TIPS
  const activeId = post.value?.id
  return list.filter((item) => item.id !== activeId).slice(0, 3)
})

const whatsappCtaHref = computed(() => {
  if (!post.value || post.value.ctaType !== 'whatsapp') return ''
  return buildWhatsAppUrl(
    post.value.whatsappMessage ||
      'Olá! Li uma dica no Blog da Toaí Telecom e gostaria de falar com o suporte técnico.'
  )
})

const shareUrl = computed(() => {
  const activeId = post.value?.id || 'dicas-wifi'
  if (typeof window === 'undefined') {
    return `#/blog/${activeId}`
  }
  return `${window.location.origin}${window.location.pathname}#/blog/${activeId}`
})

const shareTitle = computed(
  () => post.value?.fullTitle || post.value?.title || 'Dicas do Técnico | Toaí Telecom'
)

const shareText = computed(() => `${shareTitle.value} — Blog Dicas do Técnico | Toaí Telecom`)

const whatsappShareHref = computed(() => {
  const text = encodeURIComponent(`${shareText.value} ${shareUrl.value}`)
  return `https://wa.me/?text=${text}`
})

const facebookShareHref = computed(
  () => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl.value)}`
)

const linkedinShareHref = computed(
  () => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl.value)}`
)

const canNativeShare = computed(
  () => typeof navigator !== 'undefined' && typeof navigator.share === 'function'
)

function clearCopyFeedback() {
  linkCopied.value = false
  if (copyTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(copyTimer)
    copyTimer = null
  }
}

async function copyArticleLink() {
  const urlToCopy = shareUrl.value
  let copied = false

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(urlToCopy)
      copied = true
    } catch {
      copied = false
    }
  }

  if (!copied && typeof document !== 'undefined') {
    const textarea = document.createElement('textarea')
    textarea.value = urlToCopy
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    try {
      copied = document.execCommand('copy')
    } catch {
      copied = false
    }
    document.body.removeChild(textarea)
  }

  if (copied || typeof navigator !== 'undefined') {
    clearCopyFeedback()
    linkCopied.value = true
    if (typeof window !== 'undefined') {
      copyTimer = window.setTimeout(() => {
        linkCopied.value = false
        copyTimer = null
      }, 2500)
    }
  }
}

async function handleNativeShare() {
  if (!canNativeShare.value) return
  try {
    await navigator.share({
      title: shareTitle.value,
      text: post.value?.summary || shareText.value,
      url: shareUrl.value,
    })
  } catch {
    // Usuário cancelou ou navegador bloqueou compartilhamento nativo
  }
}

watch(
  () => props.slug,
  () => {
    clearCopyFeedback()
  }
)

onBeforeUnmount(() => {
  clearCopyFeedback()
})
</script>

<template>
  <article id="blog-post-inicio" class="blog-post-page">
    <!-- 1. Cabeçalho editorial e imagem de capa -->
    <header class="blog-post-hero">
      <div class="container blog-post-container">
        <div class="blog-post-topbar">
          <button
            type="button"
            class="blog-post-pill blog-post-pill--clickable"
            title="Voltar para o blog"
            aria-label="Voltar para o blog"
            @click="emit('navigate-home', '#blog')"
          >
            <img
              :src="symbolSrc"
              alt=""
              aria-hidden="true"
              width="20"
              height="23"
              class="blog-post-pill__symbol"
            />
            <span class="blog-post-pill__text">
              <strong class="blog-post-pill__brand">Blog</strong>
              <span class="blog-post-pill__sep" aria-hidden="true"></span>
              <span class="blog-post-pill__sub">Dicas do Técnico</span>
            </span>
          </button>
        </div>

        <h1 class="blog-post-title">{{ post.fullTitle || post.title }}</h1>

        <div class="blog-post-meta">
          <span class="blog-post-meta__author">{{ post.author || 'Equipe Técnica Toaí Telecom' }}</span>
          <span class="blog-post-meta__dot" aria-hidden="true">·</span>
          <span class="blog-post-meta__time">{{ post.readTime || '3 min' }} de leitura</span>
        </div>

        <div class="blog-post-cover">
          <img
            :src="post.image"
            :alt="post.alt || post.fullTitle || post.title"
            width="960"
            height="536"
            fetchpriority="high"
            class="blog-post-cover__img"
          />
        </div>
      </div>
    </header>

    <!-- 2. Corpo do artigo -->
    <section class="blog-post-body-wrap" aria-label="Conteúdo do artigo">
      <div class="container blog-post-container">
        <div class="blog-post-content">
          <p
            v-for="(paragraph, idx) in post.intro"
            :key="`intro-${idx}`"
            class="blog-post-paragraph blog-post-paragraph--lead"
          >
            {{ paragraph }}
          </p>

          <div
            v-for="(section, sIdx) in post.sections"
            :key="`section-${sIdx}`"
            class="blog-post-section"
          >
            <h2 class="blog-post-section__heading">{{ section.heading }}</h2>

            <p
              v-for="(paragraph, pIdx) in section.paragraphs"
              :key="`p-${sIdx}-${pIdx}`"
              class="blog-post-paragraph"
            >
              {{ paragraph }}
            </p>

            <ul v-if="section.bullets && section.bullets.length" class="blog-post-bullets">
              <li
                v-for="(bullet, bIdx) in section.bullets"
                :key="`b-${sIdx}-${bIdx}`"
                class="blog-post-bullets__item"
              >
                {{ bullet }}
              </li>
            </ul>
          </div>

          <div class="blog-post-share" role="region" aria-label="Compartilhar este conteúdo">
            <span class="blog-post-share__label">Compartilhar</span>

            <div class="blog-post-share__actions">
              <a
                :href="whatsappShareHref"
                target="_blank"
                rel="noopener noreferrer"
                class="blog-share-btn"
                title="Compartilhar no WhatsApp"
                aria-label="Compartilhar no WhatsApp"
              >
                <MessageCircle :size="16" :stroke-width="1.9" aria-hidden="true" />
              </a>

              <a
                :href="facebookShareHref"
                target="_blank"
                rel="noopener noreferrer"
                class="blog-share-btn"
                title="Compartilhar no Facebook"
                aria-label="Compartilhar no Facebook"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z"
                  />
                </svg>
              </a>

              <a
                :href="linkedinShareHref"
                target="_blank"
                rel="noopener noreferrer"
                class="blog-share-btn"
                title="Compartilhar no LinkedIn"
                aria-label="Compartilhar no LinkedIn"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.21 16.16 8.21C14.37 8.21 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z"
                  />
                </svg>
              </a>

              <button
                type="button"
                class="blog-share-btn"
                :class="{ 'is-copied': linkCopied }"
                :title="linkCopied ? 'Link copiado!' : 'Copiar link'"
                :aria-label="linkCopied ? 'Link copiado' : 'Copiar link da matéria'"
                @click="copyArticleLink"
              >
                <Check v-if="linkCopied" :size="15" :stroke-width="2.2" aria-hidden="true" />
                <Link2 v-else :size="16" :stroke-width="1.9" aria-hidden="true" />
                <span v-if="linkCopied" class="blog-share-btn__copied">Copiado</span>
              </button>

              <button
                v-if="canNativeShare"
                type="button"
                class="blog-share-btn"
                title="Mais opções de compartilhamento"
                aria-label="Mais opções de compartilhamento"
                @click="handleNativeShare"
              >
                <Share2 :size="15" :stroke-width="1.9" aria-hidden="true" />
              </button>
            </div>
          </div>

          <aside class="blog-post-cta-card">
            <div class="blog-post-cta-card__copy">
              <h2 class="blog-post-cta-card__title">{{ post.closingHeading }}</h2>
              <p class="blog-post-cta-card__text">{{ post.closingText }}</p>
            </div>

            <div class="blog-post-cta-card__action">
              <a
                v-if="post.ctaType === 'whatsapp'"
                :href="whatsappCtaHref"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn--mint"
              >
                <MessageCircle :size="17" :stroke-width="2" aria-hidden="true" />
                <span>{{ post.ctaLabel }}</span>
              </a>

              <button
                v-else
                type="button"
                class="btn btn--mint"
                @click="emit('navigate-home', '#planos')"
              >
                <span>{{ post.ctaLabel || 'Conhecer nossos planos' }}</span>
                <ArrowRight :size="17" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <!-- 3. Posts relacionados -->
    <section
      v-if="relatedPosts.length"
      class="blog-related"
      aria-labelledby="blog-related-heading"
    >
      <div class="container">
        <header class="blog-related__header">
          <div class="blog-post-pill">
            <img
              :src="symbolSrc"
              alt=""
              aria-hidden="true"
              width="20"
              height="23"
              class="blog-post-pill__symbol"
            />
            <h2 id="blog-related-heading" class="blog-related__title">Posts relacionados</h2>
          </div>
        </header>

        <div class="blog-related__grid">
          <button
            v-for="item in relatedPosts"
            :key="item.id"
            type="button"
            class="related-card"
            @click="emit('open-blog-post', item.id)"
          >
            <div class="related-card__media">
              <img
                :src="item.image"
                :alt="item.alt || item.title"
                width="640"
                height="360"
                loading="lazy"
                class="related-card__img"
              />
            </div>

            <div class="related-card__body">
              <h3 class="related-card__title">{{ item.title }}</h3>
              <p class="related-card__summary">{{ item.summary }}</p>
            </div>
          </button>
        </div>
      </div>
    </section>
  </article>
</template>

<style scoped>
.blog-post-container {
  max-width: 900px;
}

/* 1. TOPO + CAPA */
.blog-post-hero {
  background-color: var(--surface-ice);
  padding-block: clamp(32px, 3vw, 40px);
}

.blog-post-topbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-start;
  gap: var(--space-3);
  margin-bottom: 18px;
}

.blog-post-pill {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 7px 18px 7px 14px;
  border-radius: 18px 18px 18px 0;
  background-color: var(--surface-paper);
  border: 1px solid rgba(4, 25, 132, 0.06);
  box-shadow: 0 4px 12px rgba(2, 15, 83, 0.04);
}

.blog-post-pill--clickable {
  cursor: pointer;
  transition:
    background-color var(--duration-fast) var(--ease-studio),
    border-color var(--duration-fast) var(--ease-studio),
    box-shadow var(--duration-fast) var(--ease-studio),
    transform var(--duration-fast) var(--ease-studio);
}

.blog-post-pill--clickable:hover,
.blog-post-pill--clickable:focus-visible {
  background-color: #FFFFFF;
  border-color: rgba(21, 132, 232, 0.35);
  box-shadow: 0 6px 16px rgba(2, 15, 83, 0.08);
  transform: translateY(-1px);
}

.blog-post-pill__symbol {
  height: 23px;
  width: 20px;
  flex-shrink: 0;
  display: block;
}

.blog-post-pill__text {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 1rem;
  line-height: 1.1;
}

.blog-post-pill__brand {
  font-family: var(--font-display);
  font-size: 16px;
  font-weight: 800;
  color: #1584E8;
}

.blog-post-pill__sep {
  width: 1.5px;
  height: 18px;
  background-color: #C4D3EA;
  display: inline-block;
}

.blog-post-pill__sub {
  font-family: var(--font-display);
  font-size: 15px;
  font-weight: 800;
  color: #041A84;
}

.blog-post-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.85rem, 2.95vw, 2.625rem);
  font-weight: 900;
  line-height: 1.08;
  letter-spacing: -0.03em;
  color: #041A84;
}

.blog-post-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 18px;
  margin-bottom: 18px;
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 400;
  line-height: 1.25;
  color: #0052B1;
}

.blog-post-meta__author {
  color: inherit;
}

.blog-post-cover {
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 24px 24px 24px 0;
  overflow: hidden;
  background-color: transparent;
  border: none;
  box-shadow: none;
}

.blog-post-cover__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* 2. CORPO EDITORIAL */
.blog-post-body-wrap {
  background-color: var(--surface-paper);
  padding-block: clamp(36px, 4.5vw, 56px);
}

.blog-post-content {
  max-width: 760px;
  margin-inline: auto;
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.blog-post-paragraph {
  margin: 0;
  max-width: none;
  font-family: var(--font-body);
  font-size: 17px;
  line-height: 1.72;
  color: var(--text-secondary);
}

.blog-post-paragraph--lead {
  font-size: 18px;
  color: var(--text-primary);
}

.blog-post-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: var(--space-2);
}

.blog-post-section__heading {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.25rem, 1.55vw, 1.375rem);
  font-weight: 800;
  line-height: 1.25;
  letter-spacing: -0.02em;
  color: #041A84;
}

.blog-post-bullets {
  margin: 0;
  padding-left: 0;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.blog-post-bullets__item {
  position: relative;
  padding-left: 1.35rem;
  font-family: var(--font-body);
  font-size: 16.5px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.blog-post-bullets__item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.62em;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: var(--brand-accent-blue);
}

.blog-post-share {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 15px;
  padding: 14px 0 4px;
  margin-top: var(--space-2);
  border-top: 1px solid #E6EEF9;
}

.blog-post-share__label {
  font-family: var(--font-body);
  font-size: 13.5px;
  font-weight: 600;
  color: #4B5B7D;
}

.blog-post-share__actions {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.blog-share-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-width: 34px;
  height: 34px;
  padding: 0 8px;
  border-radius: 10px 10px 10px 2px;
  background-color: #FFFFFF;
  border: 1px solid transparent;
  color: #5A6A85;
  font-family: var(--font-body);
  font-size: 12.5px;
  font-weight: 700;
  line-height: 1;
  transition:
    background-color var(--duration-fast) var(--ease-studio),
    border-color var(--duration-fast) var(--ease-studio),
    color var(--duration-fast) var(--ease-studio);
}

.blog-share-btn:hover,
.blog-share-btn:focus-visible {
  background-color: #F1F6FD;
  color: var(--brand-navy);
}

.blog-share-btn.is-copied {
  background-color: #E6FBF3;
  border-color: #A7F3D0;
  color: var(--brand-navy);
  padding: 0 10px;
}

.blog-share-btn__copied {
  font-size: 12.5px;
  font-weight: 700;
}

.blog-post-cta-card {
  margin-top: var(--space-3);
  padding: clamp(24px, 2.4vw, 28px) clamp(24px, 2.6vw, 32px);
  border-radius: 24px 24px 24px 2px;
  background: linear-gradient(120deg, #041984 0%, #020F53 100%);
  color: var(--text-inverse);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-5);
  box-shadow: var(--shadow-md);
}

.blog-post-cta-card__copy {
  flex: 1 1 320px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.blog-post-cta-card__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.25rem, 1.55vw, 1.375rem);
  font-weight: 800;
  line-height: 1.25;
  color: var(--text-inverse);
}

.blog-post-cta-card__text {
  margin: 0;
  max-width: 52ch;
  font-family: var(--font-body);
  font-size: 15px;
  line-height: 1.5;
  color: #E0ECFF;
}

.blog-post-cta-card__action {
  flex-shrink: 0;
}

.blog-post-cta-card__action .btn--mint {
  border-radius: 12px 12px 12px 0;
  font-family: var(--font-display);
  font-size: 15px;
  font-weight: 800;
  color: #041A84;
}

/* 3. POSTS RELACIONADOS */
.blog-related {
  background-color: #EBF3FF;
  border-top: 1px solid rgba(4, 25, 132, 0.06);
  padding-block: clamp(44px, 3.4vw, 48px);
}

.blog-related__header {
  margin-bottom: 24px;
}

.blog-related__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.15rem, 1.4vw, 1.25rem);
  font-weight: 800;
  line-height: 1.2;
  color: #041A84;
}

.blog-related__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  align-items: start;
}

.related-card {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
  text-align: left;
  transition: transform var(--duration-normal) var(--ease-studio);
}

.related-card:hover {
  transform: translateY(-3px);
}

.related-card__media {
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 24px 24px 24px 0;
  overflow: hidden;
  background-color: transparent;
  border: none;
  box-shadow: none;
  transition: box-shadow var(--duration-normal) var(--ease-studio);
}

.related-card:hover .related-card__media {
  box-shadow: var(--shadow-md);
}

.related-card__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 420ms var(--ease-studio);
}

.related-card:hover .related-card__img {
  transform: scale(1.04);
}

.related-card__body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-inline: 0;
}

.related-card__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 16px;
  font-weight: 700;
  line-height: 1.25;
  color: #0052B1;
  transition: color var(--duration-fast) var(--ease-studio);
}

.related-card:hover .related-card__title {
  color: var(--brand-blue);
}

.related-card__summary {
  margin: 0;
  font-size: 14px;
  line-height: 1.45;
  color: var(--text-muted);
}

@media (max-width: 900px) {
  .blog-related__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .blog-post-share {
    flex-direction: row;
    align-items: center;
    justify-content: flex-start;
    gap: 15px;
  }

  .blog-related__grid {
    grid-template-columns: 1fr;
    gap: var(--space-5);
  }

  .blog-post-cta-card {
    flex-direction: column;
    align-items: flex-start;
  }

  .blog-post-cta-card__action,
  .blog-post-cta-card__action .btn {
    width: 100%;
  }
}
</style>
