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
  publicAsset,
} from '../data/siteData.js'

const logoPositiveSrc = publicAsset('brand/logo-completa-ajustada.png')

const props = defineProps({
  navLinks: {
    type: Array,
    default: () => NAV_LINKS,
  },
  channels: {
    type: Object,
    default: () => CHANNELS,
  },
  currentPage: {
    type: String,
    default: 'home',
  },
})

const emit = defineEmits(['navigate-home', 'navigate-client-area', 'open-assistant', 'open-b2b'])

const isScrolled = ref(false)
const mobileMenuOpen = ref(false)
const activeSectionId = ref('')
let scrollRafId = null

const subscriberLabel = computed(
  () => props.channels?.subscriberPortalLabel || 'Área do cliente'
)

function updateScrollState() {
  isScrolled.value = window.scrollY > 24

  if (window.scrollY < 260) {
    activeSectionId.value = ''
    return
  }

  if (props.currentPage === 'client-area') {
    const blogSection = document.querySelector('#blog')
    activeSectionId.value =
      blogSection && blogSection.getBoundingClientRect().top <= 160 ? 'blog' : ''
    return
  }

  let currentId = ''
  for (const item of props.navLinks) {
    if (!item?.href || !item.href.startsWith('#')) continue
    const section = document.querySelector(item.href)
    if (!section) continue
    if (section.getBoundingClientRect().top <= 140) {
      currentId = item.id
    }
  }
  activeSectionId.value = currentId
}

function handleScroll() {
  if (scrollRafId !== null) return
  scrollRafId = window.requestAnimationFrame(() => {
    scrollRafId = null
    updateScrollState()
  })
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

function handleBrandClick() {
  closeMobileMenu()
  emit('navigate-home', '#inicio')
}

function handleNavClick(event, item) {
  closeMobileMenu()
  if (!item?.href) return

  if (props.currentPage === 'client-area') {
    event.preventDefault()
    if (item.id === 'blog') {
      document.querySelector('#blog')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else {
      emit('navigate-home', item.href)
    }
  }
}

function handleOpenClientArea() {
  closeMobileMenu()
  emit('navigate-client-area')
}

watch(
  () => props.currentPage,
  () => {
    updateScrollState()
  }
)

watch(mobileMenuOpen, (open) => {
  if (typeof document === 'undefined') return
  document.body.style.overflow = open ? 'hidden' : ''
})

onMounted(() => {
  updateScrollState()
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('resize', handleViewportResize, { passive: true })
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
  if (scrollRafId !== null && typeof window !== 'undefined') {
    window.cancelAnimationFrame(scrollRafId)
    scrollRafId = null
  }
  window.removeEventListener('scroll', handleScroll)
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
    <div class="container site-header__shell">
      <div class="site-header__bar">
        <a
          href="#inicio"
          class="site-header__brand"
          aria-label="Toaí, voltar ao início"
          @click.prevent="handleBrandClick"
        >
          <img
            :src="logoPositiveSrc"
            alt="Toaí Telecom"
            width="106"
            height="36"
            class="site-header__logo"
          />
        </a>

        <nav class="site-header__nav" aria-label="Navegação principal">
          <a
            v-for="item in props.navLinks"
            :key="item.id"
            :href="item.href"
            class="site-header__link"
            :class="{ 'is-active': activeSectionId === item.id }"
            :aria-current="activeSectionId === item.id ? 'location' : undefined"
            @click="(event) => handleNavClick(event, item)"
          >
            {{ item.label }}
          </a>
        </nav>

        <div class="site-header__actions">
          <button
            type="button"
            class="site-header__utility"
            :class="{ 'is-active': props.currentPage === 'client-area' }"
            :aria-label="subscriberLabel"
            :title="subscriberLabel"
            @click="handleOpenClientArea"
          >
            <UserRound :size="15" :stroke-width="2" aria-hidden="true" />
            <span class="site-header__utility-full">{{ subscriberLabel }}</span>
          </button>

          <button
            type="button"
            class="site-header__menu-btn"
            :aria-expanded="mobileMenuOpen ? 'true' : 'false'"
            aria-controls="site-mobile-drawer"
            :aria-label="mobileMenuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'"
            @click="toggleMobileMenu"
          >
            <X v-if="mobileMenuOpen" :size="20" :stroke-width="2" aria-hidden="true" />
            <Menu v-else :size="20" :stroke-width="2" aria-hidden="true" />
          </button>
        </div>
      </div>

      <Transition name="drawer-slide">
        <div
          v-if="mobileMenuOpen"
          id="site-mobile-drawer"
          class="site-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navegação"
        >
          <div class="site-drawer__inner">
            <nav class="site-drawer__nav hairline-list" aria-label="Menu móvel">
              <a
                v-for="item in props.navLinks"
                :key="item.id"
                :href="item.href"
                class="site-drawer__link hairline-row"
                @click="(event) => handleNavClick(event, item)"
              >
                <span>{{ item.label }}</span>
                <span class="circle-arrow site-drawer__arrow" aria-hidden="true">
                  <ArrowUpRight :size="17" :stroke-width="2" />
                </span>
              </a>
            </nav>

            <div class="site-drawer__links">
              <button
                type="button"
                class="site-drawer__text-link"
                @click="handleOpenClientArea"
              >
                <UserRound :size="16" :stroke-width="2" aria-hidden="true" />
                <span>{{ subscriberLabel }}</span>
              </button>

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
    </div>

    <Transition name="drawer-fade">
      <div
        v-if="mobileMenuOpen"
        class="site-header__backdrop"
        aria-hidden="true"
        @click="closeMobileMenu"
      ></div>
    </Transition>
  </header>
</template>

<style scoped>
.site-header {
  position: fixed;
  top: 14px;
  left: 0;
  right: 0;
  z-index: var(--z-header);
  height: auto;
  background: transparent;
  pointer-events: none;
}

.site-header__shell {
  position: relative;
  z-index: 2;
}

.site-header__bar {
  pointer-events: auto;
  height: 62px;
  padding: 0 10px 0 22px;
  border-radius: var(--radius-pill);
  background-color: rgba(255, 255, 255, 0.97);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid rgba(4, 25, 132, 0.06);
  box-shadow: 0 10px 28px rgba(2, 15, 83, 0.14);
  display: flex;
  align-items: center;
  gap: clamp(1rem, 2vw, 2rem);
  transition:
    background-color var(--duration-normal) var(--ease-studio),
    box-shadow var(--duration-normal) var(--ease-studio),
    border-color var(--duration-normal) var(--ease-studio);
}

.site-header--scrolled .site-header__bar,
.site-header--menu-open .site-header__bar {
  background-color: var(--surface-primary);
  border-color: rgba(4, 25, 132, 0.1);
  box-shadow: 0 14px 34px rgba(2, 15, 83, 0.16);
}

.site-header__brand {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  padding-block: var(--space-1);
}

.site-header__logo {
  height: 34px;
  width: auto;
  display: block;
  transition: transform var(--duration-fast) var(--ease-studio);
}

.site-header__brand:hover .site-header__logo {
  transform: scale(1.03);
}

.site-header__nav {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: clamp(1rem, 1.8vw, 1.75rem);
}

.site-header__link {
  position: relative;
  padding-block: 0.35rem;
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--brand-navy);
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
.site-header__link:focus-visible,
.site-header__link.is-active {
  color: var(--brand-blue);
}

.site-header__link:hover::after,
.site-header__link:focus-visible::after,
.site-header__link.is-active::after {
  transform: scaleX(1);
}

.site-header__actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-shrink: 0;
}

.site-header__utility {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 42px;
  padding: 0.4rem 1.05rem;
  border-radius: var(--radius-pill);
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--text-inverse);
  background-color: var(--brand-navy);
  white-space: nowrap;
  transition:
    background-color var(--duration-fast) var(--ease-studio),
    transform var(--duration-fast) var(--ease-studio),
    box-shadow var(--duration-fast) var(--ease-studio);
}

.site-header__utility :deep(svg) {
  color: var(--brand-blue-soft);
  flex-shrink: 0;
  transition: transform var(--duration-fast) var(--ease-studio);
}

.site-header__utility:hover,
.site-header__utility.is-active {
  background-color: var(--brand-navy-hover);
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(4, 25, 132, 0.22);
}

.site-header__utility.is-active {
  background-color: var(--brand-blue);
}

.site-header__utility.is-active :deep(svg) {
  color: var(--text-inverse);
}

.site-header__utility:hover :deep(svg) {
  transform: scale(1.08);
}

.site-header__utility:active {
  transform: translateY(0) scale(0.98);
}

.site-header__menu-btn {
  display: none;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  min-width: 40px;
  min-height: 40px;
  border-radius: var(--radius-pill);
  background-color: var(--surface-secondary);
  color: var(--brand-navy);
  transition:
    background-color var(--duration-fast) var(--ease-studio),
    color var(--duration-fast) var(--ease-studio),
    transform var(--duration-fast) var(--ease-studio);
}

.site-header__menu-btn:hover {
  background-color: var(--surface-tint);
}

.site-header__menu-btn:active {
  transform: scale(0.94);
}

.site-header__backdrop {
  pointer-events: auto;
  position: fixed;
  inset: 0;
  z-index: 1;
  background-color: rgba(2, 15, 83, 0.38);
}

.site-drawer {
  pointer-events: auto;
  margin-top: 8px;
  max-height: calc(100dvh - 80px);
  overflow-y: auto;
  background-color: var(--surface-primary);
  border-radius: 24px;
  border: 1px solid rgba(4, 25, 132, 0.08);
  box-shadow: var(--shadow-lg);
}

.site-drawer__inner {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-5) var(--space-5);
}

.site-drawer__link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-block: 0.75rem;
  font-family: var(--font-display);
  font-size: var(--text-body);
  font-weight: 700;
  color: var(--text-primary);
}

.site-drawer__arrow {
  width: 36px;
  height: 36px;
}

.site-drawer__links {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-2);
}

.site-drawer__text-link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 36px;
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
    top: 10px;
  }

  .site-header__bar {
    height: 54px;
    padding: 0 8px 0 14px;
    justify-content: space-between;
  }

  .site-header__logo {
    height: 28px;
  }

  .site-header__nav {
    display: none;
  }

  .site-header__utility {
    width: 40px;
    height: 40px;
    min-width: 40px;
    min-height: 40px;
    padding: 0;
    justify-content: center;
  }

  .site-header__utility :deep(svg) {
    width: 18px;
    height: 18px;
  }

  .site-header__utility-full {
    display: none;
  }

  .site-header__menu-btn {
    display: inline-flex;
  }
}
</style>
