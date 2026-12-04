import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

function detectInitialPage() {
  if (typeof window === 'undefined') return 'home'
  const hash = window.location.hash || ''
  const pathname = window.location.pathname.replace(/\/+$/, '')
  if (hash.startsWith('#/area-do-cliente') || pathname.endsWith('/area-do-cliente')) {
    return 'client-area'
  }
  return 'home'
}

function getHashAnchor() {
  if (typeof window === 'undefined') return ''
  const hash = window.location.hash || ''
  if (hash.startsWith('#/area-do-cliente')) {
    const parts = hash.split('#')
    return parts.length >= 3 && parts[2] ? `#${parts[2]}` : ''
  }
  return /^#[a-z0-9-]+$/i.test(hash) ? hash : ''
}

function scrollToSelector(selector = '') {
  if (typeof window === 'undefined') return
  const clean = String(selector || '').trim()
  if (!clean || clean === '#inicio' || clean === '#central-inicio') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }

  const target = document.querySelector(clean)
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

export function usePageRoute() {
  const currentPage = ref(detectInitialPage())

  async function navigateToClientArea(sectionId = '') {
    const cleanSection = String(sectionId || '').replace(/^#/, '').trim()
    const targetHash = cleanSection
      ? `#/area-do-cliente#${cleanSection}`
      : '#/area-do-cliente'

    currentPage.value = 'client-area'

    if (typeof window !== 'undefined' && window.location.hash !== targetHash) {
      window.location.hash = targetHash
    }

    await nextTick()
    scrollToSelector(cleanSection ? `#${cleanSection}` : '#central-inicio')
  }

  async function navigateToHome(anchorHref = '') {
    const raw = String(anchorHref || '').trim()
    const normalizedAnchor = raw ? (raw.startsWith('#') ? raw : `#${raw}`) : '#inicio'

    currentPage.value = 'home'

    if (typeof window !== 'undefined') {
      const targetHash = normalizedAnchor === '#inicio' ? '#inicio' : normalizedAnchor
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash
      }
    }

    await nextTick()
    scrollToSelector(normalizedAnchor)
  }

  async function handleHashChange() {
    const nextPage = detectInitialPage()
    const anchor = getHashAnchor()
    const pageChanged = currentPage.value !== nextPage
    currentPage.value = nextPage

    if (pageChanged || anchor) {
      await nextTick()
      scrollToSelector(anchor || (nextPage === 'client-area' ? '#central-inicio' : '#inicio'))
    }
  }

  onMounted(() => {
    if (typeof window === 'undefined') return
    window.addEventListener('hashchange', handleHashChange)
    const initialAnchor = getHashAnchor()
    if (initialAnchor && currentPage.value === 'client-area') {
      nextTick(() => scrollToSelector(initialAnchor))
    }
  })

  onBeforeUnmount(() => {
    if (typeof window === 'undefined') return
    window.removeEventListener('hashchange', handleHashChange)
  })

  return {
    currentPage,
    navigateToClientArea,
    navigateToHome,
  }
}
