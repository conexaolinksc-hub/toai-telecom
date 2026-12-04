const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

function canTrackPointer() {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return (
    window.matchMedia(FINE_POINTER_QUERY).matches &&
    !window.matchMedia(REDUCED_MOTION_QUERY).matches
  )
}

export function usePointerGlow() {
  let rafId = null

  function onPointerMove(event) {
    if (!canTrackPointer()) return
    const target = event.currentTarget
    if (!target || typeof target.getBoundingClientRect !== 'function') return

    const clientX = event.clientX
    const clientY = event.clientY

    if (rafId !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(rafId)
    }

    rafId = window.requestAnimationFrame(() => {
      rafId = null
      const rect = target.getBoundingClientRect()
      if (!rect.width || !rect.height) return

      const xPct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100))
      const yPct = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100))

      target.style.setProperty('--mx', `${xPct.toFixed(2)}%`)
      target.style.setProperty('--my', `${yPct.toFixed(2)}%`)
      target.style.setProperty('--glow-active', '1')
    })
  }

  function onPointerLeave(event) {
    if (rafId !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(rafId)
      rafId = null
    }
    const target = event.currentTarget
    if (!target) return
    target.style.setProperty('--glow-active', '0')
  }

  return {
    onPointerMove,
    onPointerLeave,
  }
}
