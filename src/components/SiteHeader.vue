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

const logoHeaderSrc = publicAsset('icons/v2/logo-toai-header.svg')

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
const activeSectionId = ref('inicio')
let clickLockUntil = 0
let scrollRafId = null

const subscriberLabel = computed(
  () => props.channels?.subscriberPortalLabel || 'Área do cliente'
)

function setActiveSection(nextId) {
  activeSectionId.value = nextId
}

function updateScrollState() {
  isScrolled.value = window.scrollY > 12

  if (props.currentPage !== 'home') {
    activeSectionId.value = ''
    return
  }

  if (typeof performance !== 'undefined' && performance.now() < clickLockUntil) {
    return
  }

  if (window.scrollY < 460) {
    setActiveSection('inicio')
    return
  }

  const atBottom =
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 36
  if (atBottom) {
    const lastSection = [...props.navLinks].reverse().find((item) => item?.href?.startsWith('#'))
    if (lastSection) {
      setActiveSection(lastSection.id)
      return
    }
  }

  let currentId = 'inicio'
  for (const item of props.navLinks) {
    if (!item?.href || !item.href.startsWith('#')) continue
    const section = document.querySelector(item.href)
    if (!section) continue
    if (section.getBoundingClientRect().top <= 240) {
      currentId = item.id
    }
  }
  setActiveSection(currentId)
}

function handleScroll() {
  if (scrollRafId !== null) return
  scrollRafId = window.requestAnimationFrame(() => {
    scrollRafId = null
    updateScrollState()
  })
}

function handleViewportResize() {
  if (window.innerWidth > 960 && mobileMenuOpen.value) {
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
  setActiveSection('inicio')
  clickLockUntil = (typeof performance !== 'undefined' ? performance.now() : Date.now()) + 1400
  emit('navigate-home', '#inicio')
}

function handleNavClick(event, item) {
  closeMobileMenu()
  if (!item?.href || item.external) return

  setActiveSection(item.id)
  clickLockUntil = (typeof performance !== 'undefined' ? performance.now() : Date.now()) + 1400

  if (props.currentPage !== 'home') {
    event.preventDefault()
    emit('navigate-home', item.href)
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
    <div class="container site-header__bar">
      <a
        href="#inicio"
        class="site-header__brand"
        aria-label="Toaí, voltar ao início"
        @click.prevent="handleBrandClick"
      >
        <img
          :src="logoHeaderSrc"
          alt="Toaí Telecom"
          width="150"
          height="56"
          class="site-header__logo"
        />
      </a>

      <div class="site-header__right">
        <nav class="site-header__nav" aria-label="Navegação principal">
          <a
            v-for="item in props.navLinks"
            :key="item.id"
            :href="item.href"
            :target="item.external ? '_blank' : undefined"
            :rel="item.external ? 'noopener noreferrer' : undefined"
            class="site-header__link"
            :class="{ 'is-active': activeSectionId === item.id }"
            :aria-current="activeSectionId === item.id ? 'location' : undefined"
            @click="(event) => handleNavClick(event, item)"
          >
            {{ item.label }}
          </a>
        </nav>

        <button
          type="button"
          class="site-header__utility"
          :class="{ 'is-active': props.currentPage === 'client-area' }"
          :aria-label="subscriberLabel"
          :title="subscriberLabel"
          @click="handleOpenClientArea"
        >
          <UserRound :size="17" :stroke-width="2" class="site-header__utility-icon" aria-hidden="true" />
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
        <div class="site-drawer__inner container">
          <nav class="site-drawer__nav hairline-list" aria-label="Menu móvel">
            <a
              v-for="item in props.navLinks"
              :key="item.id"
              :href="item.href"
              :target="item.external ? '_blank' : undefined"
              :rel="item.external ? 'noopener noreferrer' : undefined"
              class="site-drawer__link hairline-row"
              @click="(event) => handleNavClick(event, item)"
            >
              <span>{{ item.label }}</span>
              <ArrowUpRight :size="16" :stroke-width="2" aria-hidden="true" />
            </a>
            <button
              type="button"
              class="site-drawer__link hairline-row"
              @click="handleOpenClientArea"
            >
              <span>{{ subscriberLabel }}</span>
              <ArrowUpRight :size="16" :stroke-width="2" aria-hidden="true" />
            </button>
            <button
              type="button"
              class="site-drawer__link hairline-row"
              @click="handleResumeOrder"
            >
              <span>Continuar meu pedido</span>
              <ArrowUpRight :size="16" :stroke-width="2" aria-hidden="true" />
            </button>
          </nav>

          <div class="site-drawer__actions">
            <button
              type="button"
              class="btn btn--mint site-drawer__cta"
              @click="handleConsultCoverage"
            >
              <span>Assinar agora</span>
              <ArrowRight :size="16" :stroke-width="2" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  left: 0;
  right: 0;
  z-index: var(--z-header);
  width: 100%;
  background-color: var(--surface-paper);
  border-bottom: 1px solid var(--border-line);
  transition:
    box-shadow var(--duration-normal) var(--ease-studio),
    background-color var(--duration-normal) var(--ease-studio);
}

.site-header--scrolled {
  background-color: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 8px 24px rgba(2, 15, 83, 0.06);
}

.site-header__bar {
  height: 76px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.site-header__brand {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  border-radius: 8px;
  transition: transform var(--duration-fast) var(--ease-studio);
}

.site-header__brand:hover {
  transform: translateY(-1px);
}

.site-header__logo {
  width: auto;
  height: 55.5px;
  display: block;
  object-fit: contain;
}

.site-header__right {
  display: flex;
  align-items: center;
  gap: 32px;
}

.site-header__nav {
  display: flex;
  align-items: center;
  gap: 32px;
}

.site-header__link {
  position: relative;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-block: 6px;
  font-family: var(--font-body);
  font-size: 15.5px;
  font-weight: 700;
  line-height: 1.2;
  color: var(--text-navy);
  text-decoration: none;
  white-space: nowrap;
  transition: color var(--duration-fast) var(--ease-studio);
}

.site-header__link:hover,
.site-header__link:focus-visible,
.site-header__link.is-active {
  color: var(--brand-accent-blue);
  text-decoration: none;
}

.site-header__utility {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding-inline: 17px;
  border-radius: 20px 22px 22px 0;
  background-color: var(--cta-mint-soft);
  color: var(--text-navy);
  font-family: var(--font-body);
  font-size: 15.5px;
  font-weight: 700;
  line-height: 1.2;
  white-space: nowrap;
  transition:
    background-color var(--duration-fast) var(--ease-studio),
    transform var(--duration-fast) var(--ease-studio);
}

.site-header__utility:hover,
.site-header__utility:focus-visible,
.site-header__utility.is-active {
  background-color: rgba(0, 255, 194, 0.48);
  transform: translateY(-1px);
}

.site-header__utility-icon {
  display: none;
}

.site-header__menu-btn {
  display: none;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--border-line);
  background-color: var(--surface-paper);
  color: var(--text-navy);
  transition: background-color var(--duration-fast) var(--ease-studio);
}

.site-header__menu-btn:hover {
  background-color: var(--surface-ice);
}

.site-drawer {
  background-color: var(--surface-paper);
  border-bottom: 1px solid var(--border-line);
  box-shadow: var(--shadow-md);
}

.site-drawer__inner {
  padding-block: 16px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.site-drawer__link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 14px 4px;
  font-family: var(--font-body);
  font-size: var(--text-body);
  font-weight: 700;
  color: var(--text-navy);
  text-align: left;
}

.site-drawer__cta {
  width: 100%;
  min-height: 46px;
}

.drawer-slide-enter-active,
.drawer-slide-leave-active {
  transition:
    opacity 200ms var(--ease-studio),
    transform 240ms var(--ease-studio);
}

.drawer-slide-enter-from,
.drawer-slide-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

@media (max-width: 1020px) {
  .site-header__nav,
  .site-header__right {
    gap: 20px;
  }
}

@media (max-width: 900px) {
  .site-header__bar {
    height: 68px;
  }

  .site-header__logo {
    width: auto;
    height: 40px;
  }

  .site-header__nav {
    display: none;
  }

  .site-header__right {
    gap: 10px;
  }

  .site-header__utility {
    width: 40px;
    height: 40px;
    padding: 0;
    border-radius: var(--radius-pill);
  }

  .site-header__utility-full {
    display: none;
  }

  .site-header__utility-icon {
    display: inline-flex;
  }

  .site-header__menu-btn {
    display: inline-flex;
  }
}

@media (prefers-reduced-motion: reduce) {
  .site-header,
  .site-header__brand,
  .site-header__link,
  .site-header__utility,
  .drawer-slide-enter-active,
  .drawer-slide-leave-active {
    transition: none;
  }
}
</style>
