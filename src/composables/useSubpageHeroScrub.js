import { onBeforeUnmount, onMounted, ref } from 'vue'

function clamp01(val) {
  return val < 0 ? 0 : val > 1 ? 1 : val
}

/**
 * Sincroniza o vídeo em sequência WebP de capas internas com o scroll da página,
 * replicando a suavidade, o primeiro passo no desktop e o respeito a prefers-reduced-motion.
 */
export function useSubpageHeroScrub(options = {}) {
  const {
    totalFrames = 64,
    firstStepProgress = 0.35,
    lerpFactor = 0.1,
    desktopSpan = 340,
    mobileSpan = 280,
  } = options

  const heroRef = ref(null)
  const progress = ref(0)
  const reducedMotion = ref(false)

  let rafId = 0
  let currentProgress = 0
  let targetProgress = 0
  let firstStepConsumed = false
  let hadScrolledDown = false
  let trackpadHoldUntil = 0
  let mql = null

  function computeTargetFromScroll() {
    if (typeof window === 'undefined') return 0
    const scrollY = window.scrollY || window.pageYOffset || 0
    const coarsePointer = Boolean(window.matchMedia?.('(pointer: coarse)').matches)
    const scrubSpan = window.innerWidth <= 768 ? mobileSpan : desktopSpan

    if (scrollY > 2) {
      hadScrolledDown = true
      firstStepConsumed = true
      const tail = clamp01(scrollY / Math.max(scrubSpan, 1))
      if (coarsePointer) {
        return tail
      }
      return clamp01(firstStepProgress + tail * (1 - firstStepProgress))
    }

    if (hadScrolledDown) {
      hadScrolledDown = false
      firstStepConsumed = false
      trackpadHoldUntil = 0
      return 0
    }

    return !coarsePointer && firstStepConsumed ? firstStepProgress : 0
  }

  function publishProgress(p) {
    progress.value = p
    const el = heroRef.value
    if (!el) return
    el.style.setProperty('--hero-p', p.toFixed(4))
    el.setAttribute('data-hero-frame', String(Math.round(p * Math.max(totalFrames - 1, 0))))
  }

  function scheduleTick() {
    if (!rafId && typeof window !== 'undefined') {
      rafId = window.requestAnimationFrame(tick)
    }
  }

  function tick() {
    rafId = 0
    if (reducedMotion.value) {
      currentProgress = 0
      targetProgress = 0
      firstStepConsumed = false
      hadScrolledDown = false
      trackpadHoldUntil = 0
      publishProgress(0)
      return
    }

    const diff = targetProgress - currentProgress
    if (Math.abs(diff) < 0.0008) {
      currentProgress = targetProgress
      publishProgress(currentProgress)
      return
    }

    currentProgress += diff * lerpFactor
    publishProgress(currentProgress)
    rafId = window.requestAnimationFrame(tick)
  }

  function handleWheel(event) {
    if (typeof window === 'undefined' || reducedMotion.value) return
    if (window.matchMedia?.('(pointer: coarse)').matches) return
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
    if (document.querySelector('[aria-modal="true"]')) return

    const scrollY = window.scrollY || window.pageYOffset || 0
    if (scrollY > 2) return

    let dy = event.deltaY
    if (event.deltaMode === 1) {
      dy *= 32
    } else if (event.deltaMode === 2) {
      dy *= 400
    }
    if (dy === 0) return

    if (dy > 0) {
      if (!firstStepConsumed) {
        event.preventDefault()
        firstStepConsumed = true
        if (Math.abs(dy) < 40) {
          trackpadHoldUntil = performance.now() + 140
        }
        targetProgress = firstStepProgress
        scheduleTick()
        return
      }
      if (performance.now() < trackpadHoldUntil) {
        event.preventDefault()
        return
      }
      return
    }

    if (firstStepConsumed) {
      firstStepConsumed = false
      trackpadHoldUntil = 0
      targetProgress = 0
      scheduleTick()
    }
  }

  function handleScrollOrResize() {
    if (reducedMotion.value) {
      currentProgress = 0
      targetProgress = 0
      firstStepConsumed = false
      hadScrolledDown = false
      trackpadHoldUntil = 0
      publishProgress(0)
      return
    }
    targetProgress = computeTargetFromScroll()
    scheduleTick()
  }

  function attachMotionListeners() {
    if (typeof window === 'undefined') return
    window.addEventListener('wheel', handleWheel, { passive: false })
    window.addEventListener('scroll', handleScrollOrResize, { passive: true })
    window.addEventListener('resize', handleScrollOrResize, { passive: true })
  }

  function detachMotionListeners() {
    if (typeof window === 'undefined') return
    window.removeEventListener('wheel', handleWheel)
    window.removeEventListener('scroll', handleScrollOrResize)
    window.removeEventListener('resize', handleScrollOrResize)
  }

  function handleReducedMotionChange(event) {
    reducedMotion.value = Boolean(event?.matches)
    if (reducedMotion.value) {
      detachMotionListeners()
      if (rafId && typeof window !== 'undefined') {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
      currentProgress = 0
      targetProgress = 0
      firstStepConsumed = false
      hadScrolledDown = false
      trackpadHoldUntil = 0
      publishProgress(0)
    } else {
      attachMotionListeners()
      handleScrollOrResize()
    }
  }

  onMounted(() => {
    if (typeof window === 'undefined') return
    mql = window.matchMedia?.('(prefers-reduced-motion: reduce)') || null
    reducedMotion.value = Boolean(mql?.matches)

    if (mql) {
      if (mql.addEventListener) {
        mql.addEventListener('change', handleReducedMotionChange)
      } else if (mql.addListener) {
        mql.addListener(handleReducedMotionChange)
      }
    }

    const initialP = reducedMotion.value ? 0 : computeTargetFromScroll()
    currentProgress = initialP
    targetProgress = initialP
    publishProgress(initialP)

    if (!reducedMotion.value) {
      attachMotionListeners()
    }
  })

  onBeforeUnmount(() => {
    detachMotionListeners()
    if (mql) {
      if (mql.removeEventListener) {
        mql.removeEventListener('change', handleReducedMotionChange)
      } else if (mql.removeListener) {
        mql.removeListener(handleReducedMotionChange)
      }
      mql = null
    }
    if (rafId && typeof window !== 'undefined') {
      window.cancelAnimationFrame(rafId)
      rafId = 0
    }
  })

  return {
    heroRef,
    progress,
    reducedMotion,
  }
}
