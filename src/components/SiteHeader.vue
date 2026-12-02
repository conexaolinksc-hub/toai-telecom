<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  ArrowRight,
  ArrowUpRight,
  Menu,
  UserRound,
  X,
} from 'lucide-vue-next'
import { CHANNELS, NAV_LINKS, buildWhatsAppUrl } from '../data/siteData.js'

const props = defineProps({
  navLinks: {
    type: Array,
    default: () => NAV_LINKS,
  },
  channels: {
    type: Object,
    default: () => CHANNELS,
  },
})

const emit = defineEmits(['open-assistant', 'open-b2b'])

const isScrolled = ref(false)
const mobileMenuOpen = ref(false)

const subscriberPortalHref = computed(() => {
  if (props.channels?.subscriberPortalUrl) {
    return props.channels.subscriberPortalUrl
  }
  return buildWhatsAppUrl(
    'Olá! Quero acessar a 2ª via ou atendimento do assinante Toaí.'
  )
})

const subscriberLabel = computed(
  () => props.channels?.subscriberPortalLabel || 'Área do Cliente'
)

const isExternalPortal = computed(() => /^https?:\/\//i.test(subscriberPortalHref.value))

function updateScrollState() {
  isScrolled.value = window.scrollY > 12
}

function handleViewportResize() {
  if (window.innerWidth > 940 && mobileMenuOpen.value) {
    mobileMenuOpen.value = false
  }
}

function handleKeydown(event) {
  if (event.key === 'Escape' && mobileMenuOpen.value) {
    mobileMenuOpen.value = false
  }
}

function toggleMobileMenu() {
  mobileMenuOpen.value = !mobileMenuOpen.value
}

function closeMobileMenu() {
  mobileMenuOpen.value = false
}

function handleSubscribeNow() {
  closeMobileMenu()
  emit('open-assistant', {})
}

function handleResumeOrder() {
  closeMobileMenu()
  emit('open-assistant', { resumeMode: true })
}

function handleOpenB2b() {
  closeMobileMenu()
  emit('open-b2b', { subject: 'internet-empresarial' })
}

watch(mobileMenuOpen, (open) => {
  if (typeof document === 'undefined') return
  document.body.style.overflow = open ? 'hidden' : ''
})

onMounted(() => {
  updateScrollState()
  window.addEventListener('scroll', updateScrollState, { passive: true })
  window.addEventListener('resize', handleViewportResize, { passive: true })
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
  window.removeEventListener('scroll', updateScrollState)
  window.removeEventListener('resize', handleViewportResize)
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <header
    class="site-header"
    :class="{
      'site-header--scrolled': isScrolled,
      'site-header--menu-open': mobileMenuOpen,
    }"
  >
    <div class="container site-header__inner">
      <!-- Wordmark pura 'toaí' (sem caixa e sem subtítulo Telecom) -->
      <a
        href="#inicio"
        class="site-header__brand"
        aria-label="Toaí — Ir para o início"
        @click="closeMobileMenu"
      >
        <img
          src="/brand/logo-wordmark.svg"
          alt="toaí"
          width="96"
          height="37"
          class="site-header__logo"
        />
      </a>

      <!-- Navegação central limpa (Desktop) -->
      <nav class="site-header__nav" aria-label="Navegação principal">
        <a
          v-for="item in props.navLinks"
          :key="item.id"
          :href="item.href"
          class="site-header__link"
        >
          {{ item.label }}
        </a>
      </nav>

      <!-- Apenas 1 pill discreta Área do Cliente + 1 pill institucional Assinar agora -->
      <div class="site-header__actions">
        <a
          class="site-header__client-link"
          :href="subscriberPortalHref"
          :target="isExternalPortal ? '_blank' : undefined"
          :rel="isExternalPortal ? 'noopener noreferrer' : undefined"
        >
          <UserRound :size="15" :stroke-width="2" aria-hidden="true" />
          <span>{{ subscriberLabel }}</span>
        </a>

        <button
          type="button"
          class="btn btn--navy btn--sm site-header__subscribe"
          @click="handleSubscribeNow"
        >
          <span>Assinar agora</span>
          <ArrowRight :size="16" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
        </button>

        <!-- Botão de menu mobile ergonômico (48x48px) -->
        <button
          type="button"
          class="site-header__menu-btn"
          :aria-expanded="mobileMenuOpen ? 'true' : 'false'"
          aria-controls="site-mobile-drawer"
          :aria-label="mobileMenuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'"
          @click="toggleMobileMenu"
        >
          <X v-if="mobileMenuOpen" :size="22" :stroke-width="2" aria-hidden="true" />
          <Menu v-else :size="22" :stroke-width="2" aria-hidden="true" />
        </button>
      </div>
    </div>

    <!-- Backdrop e Gaveta Mobile Editorial -->
    <Transition name="drawer-fade">
      <div
        v-if="mobileMenuOpen"
        class="site-header__backdrop"
        aria-hidden="true"
        @click="closeMobileMenu"
      ></div>
    </Transition>

    <Transition name="drawer-slide">
      <div
        v-if="mobileMenuOpen"
        id="site-mobile-drawer"
        class="site-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Menu de navegação"
      >
        <div class="container site-drawer__inner">
          <nav class="site-drawer__nav hairline-list" aria-label="Menu móvel">
            <a
              v-for="item in props.navLinks"
              :key="item.id"
              :href="item.href"
              class="site-drawer__link hairline-row"
              @click="closeMobileMenu"
            >
              <span>{{ item.label }}</span>
              <span class="circle-arrow site-drawer__arrow" aria-hidden="true">
                <ArrowUpRight :size="18" :stroke-width="2" />
              </span>
            </a>
          </nav>

          <div class="site-drawer__utilities">
            <a
              class="site-drawer__utility-pill"
              :href="subscriberPortalHref"
              :target="isExternalPortal ? '_blank' : undefined"
              :rel="isExternalPortal ? 'noopener noreferrer' : undefined"
              @click="closeMobileMenu"
            >
              <UserRound :size="16" :stroke-width="2" aria-hidden="true" />
              <span>{{ subscriberLabel }} · 2ª via</span>
            </a>

            <button
              type="button"
              class="site-drawer__utility-pill"
              @click="handleResumeOrder"
            >
              <span>Retomar com protocolo</span>
            </button>

            <button
              type="button"
              class="site-drawer__utility-pill"
              @click="handleOpenB2b"
            >
              <span>Atendimento CNPJ</span>
            </button>
          </div>

          <button
            type="button"
            class="btn btn--navy btn--block"
            @click="handleSubscribeNow"
          >
            <span>Assinar agora</span>
            <ArrowRight :size="18" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
          </button>
        </div>
      </div>
    </Transition>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: var(--z-header);
  width: 100%;
  background-color: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  transition:
    background-color var(--duration-normal) var(--ease-studio),
    box-shadow var(--duration-normal) var(--ease-studio);
}

.site-header--scrolled,
.site-header--menu-open {
  background-color: var(--surface-primary);
  box-shadow: var(--shadow-xs);
}

.site-header__inner {
  min-height: var(--header-height);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-6);
}

.site-header__brand {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  padding-block: var(--space-1);
}

.site-header__logo {
  height: 36px;
  width: auto;
  display: block;
}

/* Navegação Central de Estúdio */
.site-header__nav {
  display: flex;
  align-items: center;
  gap: clamp(1.25rem, 2.2vw, 2.25rem);
}

.site-header__link {
  position: relative;
  padding-block: 0.375rem;
  font-family: var(--font-body);
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  transition: color var(--duration-fast) var(--ease-studio);
}

.site-header__link::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  border-radius: var(--radius-pill);
  background-color: var(--brand-blue);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform var(--duration-normal) var(--ease-studio);
}

.site-header__link:hover,
.site-header__link:focus-visible {
  color: var(--brand-blue);
}

.site-header__link:hover::after,
.site-header__link:focus-visible::after {
  transform: scaleX(1);
}

/* Ações Direita Enxutas */
.site-header__actions {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  flex-shrink: 0;
}

.site-header__client-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4375rem;
  min-height: 44px;
  padding: 0.5rem 1rem;
  border-radius: var(--radius-pill);
  background-color: var(--surface-secondary);
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--brand-navy);
  white-space: nowrap;
  transition:
    background-color var(--duration-fast) var(--ease-studio),
    color var(--duration-fast) var(--ease-studio);
}

.site-header__client-link :deep(svg) {
  color: var(--brand-blue);
  flex-shrink: 0;
}

.site-header__client-link:hover {
  background-color: var(--surface-tint);
}

.site-header__subscribe {
  padding-inline: 1.375rem;
}

.site-header__menu-btn {
  display: none;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  min-width: 48px;
  min-height: 48px;
  border-radius: var(--radius-pill);
  background-color: var(--surface-secondary);
  color: var(--brand-navy);
  transition: background-color var(--duration-fast) var(--ease-studio);
}

.site-header__menu-btn:hover {
  background-color: var(--surface-tint);
}

/* Gaveta Mobile Limpa (Zero caixinhas cinzas) */
.site-header__backdrop {
  position: fixed;
  inset: 72px 0 0 0;
  z-index: calc(var(--z-header) - 1);
  background-color: rgba(2, 15, 83, 0.34);
}

.site-drawer {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  z-index: var(--z-header);
  max-height: calc(100dvh - 72px);
  overflow-y: auto;
  background-color: var(--surface-primary);
  border-radius: 0 0 32px 32px;
  box-shadow: var(--shadow-lg);
}

.site-drawer__inner {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding-block: var(--space-4) var(--space-6);
}

.site-drawer__link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-block: 0.875rem;
  font-family: var(--font-display);
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--text-primary);
}

.site-drawer__arrow {
  width: 38px;
  height: 38px;
}

.site-drawer__utilities {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.site-drawer__utility-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  min-height: 42px;
  padding: 0.5rem 1rem;
  border-radius: var(--radius-pill);
  background-color: var(--surface-secondary);
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--brand-navy);
  transition: background-color var(--duration-fast) ease;
}

.site-drawer__utility-pill :deep(svg) {
  color: var(--brand-blue);
}

.site-drawer__utility-pill:hover {
  background-color: var(--surface-tint);
}

/* Transições da gaveta */
.drawer-fade-enter-active,
.drawer-fade-leave-active {
  transition: opacity 200ms ease;
}

.drawer-fade-enter-from,
.drawer-fade-leave-to {
  opacity: 0;
}

.drawer-slide-enter-active,
.drawer-slide-leave-active {
  transition:
    opacity 240ms var(--ease-studio),
    transform 240ms var(--ease-studio);
}

.drawer-slide-enter-from,
.drawer-slide-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

@media (max-width: 1120px) and (min-width: 941px) {
  .site-header__nav {
    gap: 1rem;
  }

  .site-header__link {
    font-size: var(--text-sm);
  }
}

@media (max-width: 940px) {
  .site-header__inner {
    min-height: 72px;
  }

  .site-header__logo {
    height: 34px;
  }

  .site-header__nav,
  .site-header__client-link {
    display: none;
  }

  .site-header__menu-btn {
    display: inline-flex;
  }
}

@media (max-width: 520px) {
  .site-header__subscribe {
    display: none;
  }
}
</style>
