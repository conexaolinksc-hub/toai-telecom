<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { publicAsset } from '../data/siteData.js'

const props = defineProps({
  framePrefix: {
    type: String,
    required: true,
  },
  totalFrames: {
    type: Number,
    required: true,
  },
  progress: {
    type: Number,
    default: 0,
  },
  active: {
    type: Boolean,
    default: true,
  },
  reducedMotion: {
    type: Boolean,
    default: false,
  },
  focalX: {
    type: Number,
    default: 0.56,
  },
  focalY: {
    type: Number,
    default: 0.26,
  },
  mobileFocalX: {
    type: Number,
    default: 0.47,
  },
  mobileFocalY: {
    type: Number,
    default: 0.18,
  },
  width: {
    type: Number,
    default: 1280,
  },
  height: {
    type: Number,
    default: 720,
  },
  fetchpriority: {
    type: String,
    default: 'high',
  },
  preloadDelayMs: {
    type: Number,
    default: 0,
  },
  lazyPoster: {
    type: Boolean,
    default: false,
  },
})

const canvasRef = ref(null)
const constrainedNetwork = ref(false)

function checkConstrainedNetwork() {
  if (typeof navigator === 'undefined') return false
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection
  return Boolean(conn?.saveData || ['slow-2g', '2g'].includes(conn?.effectiveType))
}

const frameUrls = computed(() =>
  Array.from({ length: props.totalFrames }, (_, index) =>
    publicAsset(`${props.framePrefix}${String(index + 1).padStart(3, '0')}.webp`)
  )
)

const posterSrc = computed(() => frameUrls.value[0] || '')

const posterStyle = computed(() => ({
  '--seq-fx': `${(props.focalX * 100).toFixed(1)}%`,
  '--seq-fy': `${(props.focalY * 100).toFixed(1)}%`,
  '--seq-mfx': `${(props.mobileFocalX * 100).toFixed(1)}%`,
  '--seq-mfy': `${(props.mobileFocalY * 100).toFixed(1)}%`,
}))

let loadedFrames = []
let isDestroyed = false
let resizeObserver = null
let lastDrawnIndex = -1
let preloadStarted = false
let preloadTimerId = null

function clearPreloadTimer() {
  if (preloadTimerId !== null && typeof window !== 'undefined') {
    window.clearTimeout(preloadTimerId)
    preloadTimerId = null
  }
}

function clamp(val, min, max) {
  return val < min ? min : val > max ? max : val
}

function findNearestLoadedImage(desiredIndex) {
  const maxIndex = Math.max(props.totalFrames - 1, 0)
  const target = clamp(Math.round(desiredIndex), 0, maxIndex)
  const exact = loadedFrames[target]
  if (exact && exact.complete && exact.naturalWidth > 0) {
    return exact
  }
  for (let offset = 1; offset < props.totalFrames; offset += 1) {
    const rightIdx = target + offset
    if (rightIdx < props.totalFrames) {
      const rightImg = loadedFrames[rightIdx]
      if (rightImg && rightImg.complete && rightImg.naturalWidth > 0) return rightImg
    }
    const leftIdx = target - offset
    if (leftIdx >= 0) {
      const leftImg = loadedFrames[leftIdx]
      if (leftImg && leftImg.complete && leftImg.naturalWidth > 0) return leftImg
    }
  }
  return null
}

function getTargetIndex() {
  if (props.reducedMotion) return 0
  const maxIndex = Math.max(props.totalFrames - 1, 0)
  return clamp(props.progress, 0, 1) * maxIndex
}

function drawFrame(forceRedraw = false) {
  const canvas = canvasRef.value
  if (!canvas || isDestroyed || props.reducedMotion || constrainedNetwork.value) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const cw = canvas.clientWidth
  const ch = canvas.clientHeight
  if (cw <= 0 || ch <= 0) return

  const maxDpr = window.innerWidth <= 768 ? 1.75 : 2
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr)
  const targetW = Math.round(cw * dpr)
  const targetH = Math.round(ch * dpr)
  let resized = false
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW
    canvas.height = targetH
    resized = true
  }

  const desiredIndex = Math.round(getTargetIndex())
  if (!forceRedraw && !resized && desiredIndex === lastDrawnIndex) {
    return
  }

  const img = findNearestLoadedImage(desiredIndex)
  if (!img) return

  const iw = img.naturalWidth
  const ih = img.naturalHeight
  if (!iw || !ih) return

  const isMobile = window.innerWidth <= 768
  const fx = isMobile ? props.mobileFocalX : props.focalX
  const fy = isMobile ? props.mobileFocalY : props.focalY

  const scale = Math.max(targetW / iw, targetH / ih)
  const drawW = iw * scale
  const drawH = ih * scale
  const drawX = (targetW - drawW) * fx
  const drawY = (targetH - drawH) * fy

  ctx.clearRect(0, 0, targetW, targetH)
  ctx.drawImage(img, drawX, drawY, drawW, drawH)
  lastDrawnIndex = desiredIndex
}

function loadSingleFrame(index) {
  return new Promise((resolve) => {
    const urls = frameUrls.value
    if (isDestroyed || index < 0 || index >= urls.length || loadedFrames[index]) {
      resolve()
      return
    }
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      loadedFrames[index] = img
      if (index === 0 || index === Math.round(getTargetIndex())) {
        drawFrame(true)
      }
      resolve()
    }
    img.onerror = () => resolve()
    img.src = urls[index]
  })
}

async function preloadFramesProgressively() {
  if (preloadStarted || isDestroyed || props.reducedMotion || constrainedNetwork.value) return
  preloadStarted = true

  await loadSingleFrame(0)
  if (isDestroyed || props.reducedMotion || constrainedNetwork.value) return

  const keyframes = []
  const remaining = []
  for (let i = 1; i < props.totalFrames; i += 1) {
    if (i % 3 === 0) {
      keyframes.push(i)
    } else {
      remaining.push(i)
    }
  }
  const ordered = [...keyframes, ...remaining]
  const batchSize = typeof window !== 'undefined' && window.innerWidth <= 768 ? 4 : 6

  for (let i = 0; i < ordered.length; i += batchSize) {
    if (isDestroyed || props.reducedMotion || constrainedNetwork.value) return
    const batch = ordered.slice(i, i + batchSize)
    await Promise.all(batch.map((idx) => loadSingleFrame(idx)))
    drawFrame(true)
  }
}

watch(
  () => props.progress,
  () => {
    if (props.active) {
      drawFrame(false)
    }
  }
)

watch(
  () => props.active,
  (isActive) => {
    if (isActive && !props.reducedMotion && !constrainedNetwork.value) {
      clearPreloadTimer()
      preloadFramesProgressively()
      drawFrame(true)
    } else if (!isActive) {
      clearPreloadTimer()
    }
  }
)

watch(
  () => props.reducedMotion,
  (isReduced) => {
    if (!isReduced && props.active && !constrainedNetwork.value) {
      clearPreloadTimer()
      preloadFramesProgressively()
      drawFrame(true)
    }
  }
)

onMounted(() => {
  if (typeof window === 'undefined') return
  constrainedNetwork.value = checkConstrainedNetwork()
  loadedFrames = new Array(props.totalFrames)

  if (props.active && !props.reducedMotion && !constrainedNetwork.value) {
    loadSingleFrame(0)
    if (props.preloadDelayMs <= 0) {
      preloadFramesProgressively()
    } else {
      preloadTimerId = window.setTimeout(() => {
        preloadTimerId = null
        preloadFramesProgressively()
      }, props.preloadDelayMs)
    }
  }

  if (typeof ResizeObserver !== 'undefined' && canvasRef.value) {
    resizeObserver = new ResizeObserver(() => {
      drawFrame(true)
    })
    resizeObserver.observe(canvasRef.value)
  }
})

onBeforeUnmount(() => {
  isDestroyed = true
  clearPreloadTimer()
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
})
</script>

<template>
  <div class="seq-layer" :style="posterStyle">
    <img
      :src="posterSrc"
      alt=""
      :width="width"
      :height="height"
      :loading="lazyPoster ? 'lazy' : undefined"
      :fetchpriority="fetchpriority"
      decoding="async"
      class="seq-layer__poster"
    />
    <canvas
      v-show="!reducedMotion && !constrainedNetwork"
      ref="canvasRef"
      class="seq-layer__canvas"
      aria-hidden="true"
    ></canvas>
  </div>
</template>

<style scoped>
.seq-layer {
  position: relative;
  width: 100%;
  height: 100%;
}

.seq-layer__poster,
.seq-layer__canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}

.seq-layer__poster {
  object-fit: cover;
  object-position: var(--seq-fx, 56%) var(--seq-fy, 26%);
}

.seq-layer__canvas {
  z-index: 1;
}

@media (max-width: 768px) {
  .seq-layer__poster {
    object-position: var(--seq-mfx, 47%) var(--seq-mfy, 18%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .seq-layer__canvas {
    display: none;
  }
}
</style>
