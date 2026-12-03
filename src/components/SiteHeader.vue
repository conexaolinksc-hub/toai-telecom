<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  ArrowRight,
  ArrowUpRight,
  Menu,
  UserRound,
  X,
} from 'lucide-vue-next'
import {
  CHANNELS,
  NAV_LINKS,
  buildWhatsAppUrl,
  publicAsset,
} from '../data/siteData.js'

const logoInverseSrc = publicAsset('brand/logo-completa-white.svg')
const logoPositiveSrc = publicAsset('brand/logo-completa.svg')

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

const isSolidSurface = computed(() => true || isScrolled.value || mobileMenuOpen.value)

const subscriberPortalHref = computed(() => {
  if (props.channels?.subscriberPortalUrl) {
    return props.channels.subscriberPortalUrl
  }
  return buildWhatsAppUrl(
    'Olá! Quero acessar a segunda via ou atendimento do assinante Toaí.'
  )
})

const subscriberLabel = computed(
  () => props.channels?.subscriberPortalLabel || 'Área do cliente'
)

const isExternalPortal = computed(() => /^https?:\/\//i.test(subscriberPortalHref.value))

function updateScrollState() {
  isScrolled.value = window.scrollY > 32
}

function handleViewportResize() {
  if (window.innerWidth > 900 && mobileMenuOpen.value) {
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

function handleConsultCoverage() {
  closeMobileMenu()
  emit('open-assistant', {})
}

function handleResumeOrder() {
  closeMobileMenu()
  emit('open-assistant', { resumeMode: true })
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
      'site-header--solid': isSolidSurface,
      'site-header--menu-open': mobileMenuOpen,
    }"
  >
    <div class="container site-header__inner">
      <a
        href="#inicio"
        class="site-header__brand"
        aria-label="Toaí, voltar ao início"
        @click="closeMobileMenu"
      >
        <img
          :src="logoInverseSrc"
          alt="Toaí Telecom"
          width="124"
          height="42"
          class="site-header__logo site-header__logo--inverse"
          :aria-hidden="isSolidSurface ? 'true' : undefined"
        />
        <img
          :src="logoPositiveSrc"
          alt=""
          width="124"
          height="42"
          class="site-header__logo site-header__logo--positive"
          aria-hidden="true"
        />
      </a>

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

      <div class="site-header__actions">
        <a
          class="site-header__utility"
          :href="subscriberPortalHref"
          :target="isExternalPortal ? '_blank' : undefined"
          :rel="isExternalPortal ? 'noopener noreferrer' : undefined"
        >
          <UserRound :size="16" :stroke-width="2" aria-hidden="true" />
          <span class="site-header__utility-full">{{ subscriberLabel }} · 2ª via</span>
          <span class="site-header__utility-short">2ª via</span>
        </a>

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

          <div class="site-drawer__links">
            <a
              class="site-drawer__text-link"
              :href="subscriberPortalHref"
              :target="isExternalPortal ? '_blank' : undefined"
              :rel="isExternalPortal ? 'noopener noreferrer' : undefined"
              @click="closeMobileMenu"
            >
              <UserRound :size="16" :stroke-width="2" aria-hidden="true" />
              <span>{{ subscriberLabel }} e 2ª via</span>
            </a>

            <button
              type="button"
              class="site-drawer__text-link"
              @click="handleResumeOrder"
            >
              <span>Continuar meu pedido</span>
            </button>
          </div>

          <button
            type="button"
            class="btn btn--navy btn--block"
            @click="handleConsultCoverage"
          >
            <span>Consultar meu CEP</span>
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
  height: var(--header-height);
  background-color: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: none;
  transition:
    background-color var(--duration-normal) var(--ease-studio),
    box-shadow var(--duration-normal) var(--ease-studio);
}

.site-header--solid {
  background-color: rgba(255, 255, 255, 0.98);
  box-shadow: 0 1px 0 rgba(15, 23, 42, 0.06);
}

.site-header__inner {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-6);
}

.site-header__brand {
  display: inline-grid;
  align-items: center;
  flex-shrink: 0;
  padding-block: var(--space-1);
}

.site-header__logo {
  grid-area: 1 / 1;
  height: 42px;
  width: auto;
  display: block;
  transition: opacity var(--duration-normal) var(--ease-studio);
}

.site-header__logo--inverse {
  opacity: 1;
}

.site-header__logo--positive {
  opacity: 0;
}

.site-header--solid .site-header__logo--inverse {
  opacity: 0;
}

.site-header--solid .site-header__logo--positive {
  opacity: 1;
}

.site-header__nav {
  display: flex;
  align-items: center;
  gap: clamp(1.375rem, 2.4vw, 2.375rem);
}

.site-header__link {
  position: relative;
  padding-block: 0.375rem;
  font-family: var(--font-body);
  font-size: var(--text-body);
  font-weight: 500;
  color: rgba(255, 255, 255, 0.92);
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
  background-color: var(--brand-blue-soft);
  transform: scaleX(0);
  transform-origin: left center;
  transition:
    transform var(--duration-normal) var(--ease-studio),
    background-color var(--duration-normal) var(--ease-studio);
}

.site-header__link:hover,
.site-header__link:focus-visible {
  color: var(--text-inverse);
}

.site-header__link:hover::after,
.site-header__link:focus-visible::after {
  transform: scaleX(1);
}

.site-header--solid .site-header__link {
  color: var(--text-primary);
}

.site-header--solid .site-header__link::after {
  background-color: var(--brand-blue);
}

.site-header--solid .site-header__link:hover,
.site-header--solid .site-header__link:focus-visible {
  color: var(--brand-navy);
}

.site-header__actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-shrink: 0;
}

.site-header__utility {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 42px;
  padding: 0.375rem 0.875rem;
  border-radius: var(--radius-pill);
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--text-inverse);
  background-color: rgba(255, 255, 255, 0.12);
  white-space: nowrap;
  transition:
    background-color var(--duration-fast) var(--ease-studio),
    color var(--duration-fast) var(--ease-studio);
}

.site-header__utility:hover {
  background-color: rgba(255, 255, 255, 0.22);
}

.site-header--solid .site-header__utility {
  color: var(--text-inverse);
  background-color: var(--brand-navy);
}

.site-header--solid .site-header__utility :deep(svg) {
  color: var(--brand-blue-soft);
}

.site-header--solid .site-header__utility:hover {
  background-color: var(--brand-navy-hover);
}

.site-header__utility-short {
  display: none;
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
  background-color: rgba(255, 255, 255, 0.14);
  color: var(--text-inverse);
  transition:
    background-color var(--duration-fast) var(--ease-studio),
    color var(--duration-fast) var(--ease-studio);
}

.site-header--solid .site-header__menu-btn {
  background-color: var(--surface-secondary);
  color: var(--brand-navy);
}

.site-header__backdrop {
  position: fixed;
  inset: 72px 0 0 0;
  z-index: calc(var(--z-header) - 1);
  background-color: rgba(2, 15, 83, 0.36);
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
  border-radius: 0 0 28px 28px;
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
  font-size: var(--text-body);
  font-weight: 700;
  color: var(--text-primary);
}

.site-drawer__arrow {
  width: 40px;
  height: 40px;
}

.site-drawer__links {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-3);
}

.site-drawer__text-link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--brand-navy);
  transition: color var(--duration-fast) var(--ease-studio);
}

.site-drawer__text-link :deep(svg) {
  color: var(--brand-blue);
}

.site-drawer__text-link:hover {
  color: var(--brand-blue);
}

.drawer-fade-enter-active,
.drawer-fade-leave-active {
  transition: opacity var(--duration-fast) var(--ease-studio);
}

.drawer-fade-enter-from,
.drawer-fade-leave-to {
  opacity: 0;
}

.drawer-slide-enter-active,
.drawer-slide-leave-active {
  transition:
    opacity var(--duration-normal) var(--ease-studio),
    transform var(--duration-normal) var(--ease-studio);
}

.drawer-slide-enter-from,
.drawer-slide-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

@media (max-width: 900px) {
  .site-header {
    height: 72px;
  }

  .site-header__logo {
    height: 36px;
  }

  .site-header__nav {
    display: none;
  }

  .site-header__utility {
    min-height: 40px;
    padding: 0.375rem 0.75rem;
  }

  .site-header__utility-full {
    display: none;
  }

  .site-header__utility-short {
    display: inline;
  }

  .site-header__menu-btn {
    display: inline-flex;
  }
}
</style>
