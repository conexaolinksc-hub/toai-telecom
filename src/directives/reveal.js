const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

function cleanupObserver(el) {
  if (el._revealObserver) {
    el._revealObserver.disconnect()
    delete el._revealObserver
  }
  if (el._revealTimeout) {
    window.clearTimeout(el._revealTimeout)
    delete el._revealTimeout
  }
}

function markRevealed(el, delayMs = 0) {
  el.classList.add('is-revealed')
  if (el._revealObserver) {
    el._revealObserver.disconnect()
    delete el._revealObserver
  }

  if (typeof window !== 'undefined') {
    el._revealTimeout = window.setTimeout(() => {
      el.classList.remove('reveal-item', 'reveal-item--left', 'is-revealed')
      el.style.removeProperty('--reveal-delay')
      delete el._revealTimeout
    }, Math.max(520, delayMs + 520))
  }
}

export const revealDirective = {
  mounted(el, binding) {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      return
    }

    if (window.matchMedia?.(REDUCED_MOTION_QUERY).matches) {
      return
    }

    const rect = el.getBoundingClientRect()
    const foldThreshold = window.innerHeight * 0.94

    // Mantém tudo acima ou na dobra inicial 100% visível no primeiro paint
    if (rect.top <= foldThreshold) {
      return
    }

    const delayMs =
      typeof binding.value === 'number' && binding.value > 0 ? binding.value : 0

    if (binding.modifiers?.left) {
      el.classList.add('reveal-item--left')
    }
    el.classList.add('reveal-item')

    if (delayMs > 0) {
      el.style.setProperty('--reveal-delay', `${delayMs}ms`)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            markRevealed(el, delayMs)
            break
          }
        }
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -36px 0px',
      }
    )

    el._revealObserver = observer
    observer.observe(el)
  },
  unmounted(el) {
    cleanupObserver(el)
  },
}
