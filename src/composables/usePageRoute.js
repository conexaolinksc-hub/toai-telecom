import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

const DEFAULT_BLOG_SLUG = 'dicas-wifi'

function detectInitialPage() {
  if (typeof window === 'undefined') return 'home'
  const hash = window.location.hash || ''
  const pathname = window.location.pathname.replace(/\/+$/, '')
  if (hash.startsWith('#/apresentacao') || pathname.endsWith('/apresentacao')) {
    return 'presentation'
  }
  if (hash.startsWith('#/area-do-cliente') || pathname.endsWith('/area-do-cliente')) {
    return 'client-area'
  }
  if (hash.startsWith('#/sobre-nos') || pathname.endsWith('/sobre-nos')) {
    return 'about'
  }
  if (hash.startsWith('#/blog') || pathname.includes('/blog')) {
    return 'blog-post'
  }
  return 'home'
}

function detectInitialBlogSlug() {
  if (typeof window === 'undefined') return DEFAULT_BLOG_SLUG
  const hash = window.location.hash || ''
  const matchHash = hash.match(/^#\/blog\/([a-z0-9-]+)/i)
  if (matchHash && matchHash[1]) {
    return matchHash[1]
  }
  const pathname = window.location.pathname.replace(/\/+$/, '')
  const matchPath = pathname.match(/\/blog\/([a-z0-9-]+)$/i)
  if (matchPath && matchPath[1]) {
    return matchPath[1]
  }
  return DEFAULT_BLOG_SLUG
}

function getHashAnchor() {
  if (typeof window === 'undefined') return ''
  const hash = window.location.hash || ''
  if (
    hash.startsWith('#/area-do-cliente') ||
    hash.startsWith('#/sobre-nos') ||
    hash.startsWith('#/apresentacao')
  ) {
    const parts = hash.split('#')
    return parts.length >= 3 && parts[2] ? `#${parts[2]}` : ''
  }
  return /^#[a-z0-9-]+$/i.test(hash) ? hash : ''
}

function scrollToSelector(selector = '') {
  if (typeof window === 'undefined') return
  const clean = String(selector || '').trim()
  if (
    !clean ||
    clean === '#inicio' ||
    clean === '#central-inicio' ||
    clean === '#sobre-inicio' ||
    clean === '#blog-post-inicio' ||
    clean === '#apresentacao-inicio'
  ) {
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

function syncRobotsMeta(page) {
  if (typeof document === 'undefined') return
  const existing = document.head.querySelector('meta[data-toai-presentation-noindex="true"]')
  if (page === 'presentation') {
    if (!existing) {
      const meta = document.createElement('meta')
      meta.setAttribute('name', 'robots')
      meta.setAttribute('content', 'noindex, nofollow, noarchive')
      meta.setAttribute('data-toai-presentation-noindex', 'true')
      document.head.appendChild(meta)
    }
  } else if (existing) {
    existing.remove()
  }
}

export function usePageRoute() {
  const currentPage = ref(detectInitialPage())
  const activeBlogSlug = ref(detectInitialBlogSlug())

  async function navigateToClientArea(sectionId = '') {
    const cleanSection = String(sectionId || '').replace(/^#/, '').trim()
    const targetHash = cleanSection
      ? `#/area-do-cliente#${cleanSection}`
      : '#/area-do-cliente'

    currentPage.value = 'client-area'
    syncRobotsMeta('client-area')

    if (typeof window !== 'undefined' && window.location.hash !== targetHash) {
      window.location.hash = targetHash
    }

    await nextTick()
    scrollToSelector(cleanSection ? `#${cleanSection}` : '#central-inicio')
  }

  async function navigateToAbout(sectionId = '') {
    const cleanSection = String(sectionId || '').replace(/^#/, '').trim()
    const targetHash = cleanSection
      ? `#/sobre-nos#${cleanSection}`
      : '#/sobre-nos'

    currentPage.value = 'about'
    syncRobotsMeta('about')

    if (typeof window !== 'undefined' && window.location.hash !== targetHash) {
      window.location.hash = targetHash
    }

    await nextTick()
    scrollToSelector(cleanSection ? `#${cleanSection}` : '#sobre-inicio')
  }

  async function navigateToPresentation(sectionId = '') {
    const cleanSection = String(sectionId || '').replace(/^#/, '').trim()
    const targetHash = cleanSection
      ? `#/apresentacao#${cleanSection}`
      : '#/apresentacao'

    currentPage.value = 'presentation'
    syncRobotsMeta('presentation')

    if (typeof window !== 'undefined' && window.location.hash !== targetHash) {
      window.location.hash = targetHash
    }

    await nextTick()
    scrollToSelector(cleanSection ? `#${cleanSection}` : '#apresentacao-inicio')
  }

  async function navigateToBlogPost(slug = DEFAULT_BLOG_SLUG) {
    const cleanSlug = String(slug || '').trim() || DEFAULT_BLOG_SLUG
    const targetHash = `#/blog/${cleanSlug}`

    activeBlogSlug.value = cleanSlug
    currentPage.value = 'blog-post'
    syncRobotsMeta('blog-post')

    if (typeof window !== 'undefined' && window.location.hash !== targetHash) {
      window.location.hash = targetHash
    }

    await nextTick()
    scrollToSelector('#blog-post-inicio')
  }

  async function navigateToHome(anchorHref = '') {
    const raw = String(anchorHref || '').trim()
    const normalizedAnchor = raw ? (raw.startsWith('#') ? raw : `#${raw}`) : '#inicio'

    currentPage.value = 'home'
    syncRobotsMeta('home')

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
    const nextSlug = nextPage === 'blog-post' ? detectInitialBlogSlug() : activeBlogSlug.value
    const anchor = getHashAnchor()
    const pageChanged = currentPage.value !== nextPage
    const slugChanged = activeBlogSlug.value !== nextSlug

    currentPage.value = nextPage
    activeBlogSlug.value = nextSlug
    syncRobotsMeta(nextPage)

    if (pageChanged || slugChanged || anchor) {
      await nextTick()
      const defaultTop =
        nextPage === 'client-area'
          ? '#central-inicio'
          : nextPage === 'about'
            ? '#sobre-inicio'
            : nextPage === 'blog-post'
              ? '#blog-post-inicio'
              : nextPage === 'presentation'
                ? '#apresentacao-inicio'
                : '#inicio'
      scrollToSelector(anchor || defaultTop)
    }
  }

  onMounted(() => {
    if (typeof window === 'undefined') return
    syncRobotsMeta(currentPage.value)
    window.addEventListener('hashchange', handleHashChange)
    const initialAnchor = getHashAnchor()
    if (
      initialAnchor &&
      (currentPage.value === 'client-area' ||
        currentPage.value === 'about' ||
        currentPage.value === 'presentation')
    ) {
      nextTick(() => scrollToSelector(initialAnchor))
    }
  })

  onBeforeUnmount(() => {
    if (typeof window === 'undefined') return
    syncRobotsMeta('home')
    window.removeEventListener('hashchange', handleHashChange)
  })

  return {
    currentPage,
    activeBlogSlug,
    navigateToClientArea,
    navigateToAbout,
    navigateToPresentation,
    navigateToBlogPost,
    navigateToHome,
  }
}
