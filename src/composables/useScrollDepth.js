import { onBeforeUnmount, onMounted } from 'vue'

function clamp01(value) {
  return value < 0 ? 0 : value > 1 ? 1 : value
}

/**
 * Shared scroll-driven Scrollcraft depth progress controller (--sc-p in [0, 1]).
 * Uses a single rAF lerp loop that rests completely at zero CPU cost when idle,
 * and disables motion cleanly under prefers-reduced-motion.
 */
export function useScrollDepth(targetRef, options = {}) {
  const mode = options.mode === 'hero' ? 'hero' : 'section'
  const restValue = mode === 'hero' ? 0 : 0.5

  let rafId = 0
  let current = restValue
  let target = restValue
  let isReduced = false
  let smoothFactor = 0.18
  let mql = null

  const computeTarget = () => {
    const el = targetRef.value
    if (!el || typeof window === 'undefined') return restValue
    const rect = el.getBoundingClientRect()
    if (mode === 'hero') {
      const span = Math.max(rect.height * 0.92, 340)
      return clamp01((window.scrollY || window.pageYOffset || 0) / span)
    }
    const vh = window.innerHeight || document.documentElement.clientHeight || 800
    const total = vh + Math.max(rect.height, 1)
    return clamp01((vh - rect.top) / total)
  }

  const applyProgress = (value) => {
    const el = targetRef.value
    if (!el) return
    el.style.setProperty('--sc-p', value.toFixed(4))
  }

  const tick = () => {
    rafId = 0
    if (isReduced) {
      current = restValue
      target = restValue
      applyProgress(restValue)
      return
    }
    const diff = target - current
    if (Math.abs(diff) < 0.0008) {
      current = target
      applyProgress(current)
      return
    }
    current += diff * smoothFactor
    applyProgress(current)
    rafId = window.requestAnimationFrame(tick)
  }

  const scheduleTick = () => {
    if (isReduced) {
      current = restValue
      target = restValue
      applyProgress(restValue)
      return
    }
    target = computeTarget()
    if (!rafId) {
      rafId = window.requestAnimationFrame(tick)
    }
  }

  const handleReducedChange = (e) => {
    isReduced = !!e?.matches
    if (isReduced && rafId) {
      window.cancelAnimationFrame(rafId)
      rafId = 0
    }
    scheduleTick()
  }

  onMounted(() => {
    if (typeof window === 'undefined') return
    smoothFactor = window.matchMedia('(pointer: coarse)').matches ? 0.26 : 0.18
    mql = window.matchMedia('(prefers-reduced-motion: reduce)')
    isReduced = !!mql.matches
    if (mql.addEventListener) {
      mql.addEventListener('change', handleReducedChange)
    } else if (mql.addListener) {
      mql.addListener(handleReducedChange)
    }

    current = isReduced ? restValue : computeTarget()
    target = current
    applyProgress(current)

    window.addEventListener('scroll', scheduleTick, { passive: true })
    window.addEventListener('resize', scheduleTick, { passive: true })
  })

  onBeforeUnmount(() => {
    if (typeof window === 'undefined') return
    window.removeEventListener('scroll', scheduleTick)
    window.removeEventListener('resize', scheduleTick)
    if (mql) {
      if (mql.removeEventListener) {
        mql.removeEventListener('change', handleReducedChange)
      } else if (mql.removeListener) {
        mql.removeListener(handleReducedChange)
      }
    }
    if (rafId) {
      window.cancelAnimationFrame(rafId)
      rafId = 0
    }
  })
}
