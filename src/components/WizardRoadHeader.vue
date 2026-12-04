<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import {
  Check,
  CreditCard,
  Home,
  MapPin,
  Search,
  User,
  Wifi,
  X,
} from 'lucide-vue-next'
import { publicAsset } from '../data/siteData.js'

const props = defineProps({
  currentStep: {
    type: Number,
    default: 1,
  },
  highestConfirmedStep: {
    type: Number,
    default: 1,
  },
  activePlan: {
    type: Object,
    default: null,
  },
  resumePanelOpen: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits([
  'select-step',
  'toggle-resume',
  'close',
])

const MILESTONES = [
  { number: 1, label: 'Endereço', icon: MapPin },
  { number: 2, label: 'Plano', icon: Wifi },
  { number: 3, label: 'Dados', icon: User },
  { number: 4, label: 'Pagamento', icon: CreditCard },
  { number: 5, label: 'Pronto', icon: Home },
]

const CAR_POSITIONS = ['6%', '26%', '46%', '66%', '84%']
const DRIVE_DURATION_MS = 1450

const logoSrc = publicAsset('brand/logo-completa-white.svg')
const carSrc = publicAsset('images/toai-strada-cutout.webp')

const driveDirection = ref(0)
let driveTimerId = null
let driveFrameId = null

const clampedStep = computed(() =>
  Math.min(5, Math.max(1, Number(props.currentStep) || 1))
)

const progressRatio = computed(() => (clampedStep.value - 1) / 4)

const carPosition = computed(
  () => CAR_POSITIONS[clampedStep.value - 1] || CAR_POSITIONS[0]
)

const stageCssVars = computed(() => ({
  '--progress': String(progressRatio.value),
  '--car-x': carPosition.value,
}))

watch(
  () => props.currentStep,
  (next, prev) => {
    if (typeof prev !== 'number' || next === prev) return
    const nextDir = next > prev ? 1 : -1

    if (driveTimerId) {
      clearTimeout(driveTimerId)
      driveTimerId = null
    }
    if (driveFrameId && typeof window !== 'undefined') {
      window.cancelAnimationFrame(driveFrameId)
      driveFrameId = null
    }

    // Reinicia a curva de aceleração e desaceleração mesmo em trocas seguidas
    driveDirection.value = 0
    if (typeof window !== 'undefined') {
      driveFrameId = window.requestAnimationFrame(() => {
        driveDirection.value = nextDir
        driveFrameId = null
        driveTimerId = setTimeout(() => {
          driveDirection.value = 0
          driveTimerId = null
        }, DRIVE_DURATION_MS)
      })
    } else {
      driveDirection.value = nextDir
    }
  }
)

onBeforeUnmount(() => {
  if (driveTimerId) {
    clearTimeout(driveTimerId)
    driveTimerId = null
  }
  if (driveFrameId && typeof window !== 'undefined') {
    window.cancelAnimationFrame(driveFrameId)
    driveFrameId = null
  }
})

function isMilestoneUnlocked(stepNumber) {
  return (
    stepNumber <= props.highestConfirmedStep &&
    props.currentStep < 5 &&
    stepNumber !== props.currentStep
  )
}

function handleSelectMilestone(stepNumber) {
  if (props.resumePanelOpen && stepNumber <= props.highestConfirmedStep && props.currentStep < 5) {
    emit('select-step', stepNumber)
    return
  }
  if (isMilestoneUnlocked(stepNumber)) {
    emit('select-step', stepNumber)
  }
}
</script>

<template>
  <header class="road-header" :style="stageCssVars">
    <div class="road-header__accent" aria-hidden="true"></div>

    <!-- Barra Utilitária Enxuta -->
    <div class="road-header__bar">
      <div class="road-header__left">
        <img
          :src="logoSrc"
          alt="Toaí Telecom"
          class="road-header__logo"
          width="80"
          height="24"
        />
      </div>

      <div class="road-header__right">
        <span v-if="props.activePlan" class="road-header__plan tabular">
          {{ props.activePlan.speedNumber }} {{ props.activePlan.speedUnit }} · {{ props.activePlan.priceFormatted }}
        </span>

        <button
          v-if="props.currentStep < 5 || props.resumePanelOpen"
          type="button"
          class="road-header__resume"
          :aria-label="props.resumePanelOpen ? 'Voltar ao pedido' : 'Retomar pedido'"
          @click="emit('toggle-resume')"
        >
          <Search :size="14" :stroke-width="2.1" aria-hidden="true" />
          <span>{{ props.resumePanelOpen ? 'Voltar' : 'Retomar' }}</span>
        </button>

        <button
          type="button"
          class="road-header__close"
          aria-label="Fechar janela de contratação"
          @click="emit('close')"
        >
          <X :size="19" :stroke-width="2.2" aria-hidden="true" />
        </button>
      </div>
    </div>

    <!-- Palco Parallax 2.5D + Carro Toaí Telecom -->
    <div class="road-stage" aria-hidden="true">
      <!-- Camada Distante: Cidade Costeira, Postes de Fibra, Árvores e Casa Iluminada no Passo 5 -->
      <svg
        class="road-stage__skyline"
        viewBox="0 0 1600 96"
        preserveAspectRatio="none"
        fill="none"
      >
        <!-- Morros costeiros suaves ao fundo -->
        <path
          d="M0 96V66C90 48 190 42 290 58C390 74 490 36 620 46C750 56 860 32 990 50C1120 68 1240 38 1380 48C1470 54 1540 44 1600 52V96H0Z"
          fill="#8DC9FF"
          fill-opacity="0.22"
        />

        <!-- Edifícios urbanos estilizados -->
        <g fill="#FFFFFF">
          <rect x="42" y="34" width="32" height="62" rx="3" />
          <rect x="82" y="22" width="40" height="74" rx="3" />
          <rect x="130" y="42" width="28" height="54" rx="3" />
          <rect x="310" y="28" width="36" height="68" rx="3" />
          <rect x="354" y="40" width="30" height="56" rx="3" />
          <rect x="610" y="24" width="42" height="72" rx="3" />
          <rect x="660" y="38" width="32" height="58" rx="3" />
          <rect x="920" y="30" width="38" height="66" rx="3" />
          <rect x="966" y="44" width="28" height="52" rx="3" />
          <rect x="1190" y="34" width="34" height="62" rx="3" />
        </g>

        <!-- Árvores urbanas -->
        <g fill="#9ED0FF">
          <circle cx="212" cy="72" r="12" />
          <rect x="210" y="80" width="4" height="16" />
          <circle cx="516" cy="70" r="14" />
          <rect x="514" y="80" width="4" height="16" />
          <circle cx="818" cy="72" r="12" />
          <rect x="816" y="80" width="4" height="16" />
          <circle cx="1116" cy="70" r="13" />
          <rect x="1114" y="80" width="4" height="16" />
          <circle cx="1364" cy="72" r="12" />
          <rect x="1362" y="80" width="4" height="16" />
        </g>

        <!-- Postes e cabos aéreos de fibra óptica ao longo de toda a rota -->
        <g stroke="#FFFFFF" stroke-width="2">
          <line x1="256" y1="36" x2="256" y2="96" />
          <line x1="248" y1="42" x2="264" y2="42" />
          <line x1="560" y1="36" x2="560" y2="96" />
          <line x1="552" y1="42" x2="568" y2="42" />
          <line x1="864" y1="36" x2="864" y2="96" />
          <line x1="856" y1="42" x2="872" y2="42" />
          <line x1="1084" y1="36" x2="1084" y2="96" />
          <line x1="1076" y1="42" x2="1092" y2="42" />
          <path
            d="M0 44Q128 54 256 42Q408 54 560 42Q712 54 864 42Q974 52 1084 42Q1116 48 1152 54"
            stroke="#8DC9FF"
            stroke-width="1.6"
            fill="none"
          />
        </g>

        <!-- Casa iluminada de chegada no Passo 5 -->
        <g transform="translate(1144, 38)">
          <polygon points="0,24 34,2 68,24" fill="#FFFFFF" />
          <rect x="8" y="24" width="52" height="34" rx="3" fill="#FFFFFF" />
          <rect x="16" y="32" width="14" height="12" rx="2" fill="#22C55E" />
          <rect x="38" y="32" width="14" height="26" rx="2" fill="#1584E8" />
        </g>
      </svg>

      <!-- Pista Intermediária e Faixas Tracejadas -->
      <div class="road-stage__asphalt">
        <div class="road-stage__lane"></div>
      </div>

      <!-- Rastro Luminoso Azul -> Verde atrás da Strada -->
      <div
        class="road-stage__trail"
        :class="{ 'is-cruising': driveDirection !== 0 }"
      ></div>

      <!-- Veículo Toaí Telecom -->
      <div
        class="road-car"
        :class="{
          'is-driving-forward': driveDirection === 1,
          'is-driving-backward': driveDirection === -1,
        }"
      >
        <div class="road-car__shadow"></div>
        <img
          :src="carSrc"
          alt=""
          class="road-car__sprite"
          width="108"
          height="60"
        />
      </div>
    </div>

    <!-- Linha do Tempo Horizontal de 5 Passos na Base da Pista -->
    <nav class="road-timeline" aria-label="Progresso da contratação">
      <div class="road-timeline__track">
        <div class="road-timeline__rail" aria-hidden="true">
          <div class="road-timeline__rail-fill"></div>
        </div>

        <ol class="road-timeline__list">
        <li
          v-for="step in MILESTONES"
          :key="step.number"
          class="road-timeline__item"
          :class="{
            'is-done':
              step.number < clampedStep ||
              (clampedStep === 5 && step.number === 5),
            'is-active': step.number === clampedStep && !props.resumePanelOpen,
            'is-unlocked':
              isMilestoneUnlocked(step.number) ||
              (props.resumePanelOpen &&
                step.number <= props.highestConfirmedStep &&
                props.currentStep < 5),
          }"
        >
          <button
            type="button"
            class="road-timeline__btn"
            :disabled="
              !(
                isMilestoneUnlocked(step.number) ||
                (props.resumePanelOpen &&
                  step.number <= props.highestConfirmedStep &&
                  props.currentStep < 5)
              )
            "
            :aria-current="
              step.number === clampedStep && !props.resumePanelOpen
                ? 'step'
                : undefined
            "
            :aria-label="`Passo ${step.number}: ${step.label}`"
            @click="handleSelectMilestone(step.number)"
          >
            <span class="road-timeline__node">
              <Check
                v-if="
                  step.number < clampedStep ||
                  (clampedStep === 5 && step.number === 5)
                "
                :size="15"
                :stroke-width="2.7"
                aria-hidden="true"
              />
              <component
                :is="step.icon"
                v-else
                :size="15"
                :stroke-width="2.1"
                aria-hidden="true"
              />
            </span>
            <span class="road-timeline__label">
              {{ step.label }}
            </span>
          </button>
        </li>
      </ol>
      </div>
    </nav>
  </header>
</template>

<style scoped>
.tabular {
  font-variant-numeric: tabular-nums lining-nums;
}

.road-header {
  --car-w: 108px;
  --drive-duration: 1450ms;
  --drive-ease: cubic-bezier(0.45, 0.02, 0.22, 1);
  position: relative;
  flex-shrink: 0;
  background: linear-gradient(160deg, #041984 0%, #020F53 72%, #010B3E 100%);
  color: var(--text-inverse);
  overflow: hidden;
}

.road-header__accent {
  height: 3px;
  width: 100%;
  background: linear-gradient(90deg, #1584E8 0%, #00D26A 52%, #ED6306 100%);
}

/* Barra Utilitária Superior */
.road-header__bar {
  position: relative;
  z-index: 4;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 14px 20px 0;
}

.road-header__left {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
}

.road-header__logo {
  height: 24px;
  width: auto;
  flex-shrink: 0;
}

.road-header__right {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  flex-shrink: 0;
}

.road-header__plan {
  color: var(--brand-blue-soft);
  font-size: var(--text-sm);
  font-weight: 600;
  white-space: nowrap;
}

.road-header__resume {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  min-height: 34px;
  padding: 0.3rem 0.75rem;
  border-radius: var(--radius-pill);
  background-color: rgba(21, 132, 232, 0.22);
  color: var(--text-inverse);
  font-size: var(--text-sm);
  font-weight: 600;
  white-space: nowrap;
  transition: background-color var(--duration-fast) var(--ease-studio);
}

.road-header__resume:hover {
  background-color: rgba(21, 132, 232, 0.36);
}

.road-header__close {
  width: 34px;
  height: 34px;
  border-radius: var(--radius-pill);
  background-color: rgba(255, 255, 255, 0.1);
  color: var(--text-inverse);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background-color var(--duration-fast) var(--ease-studio);
}

.road-header__close:hover {
  background-color: rgba(255, 255, 255, 0.2);
}

/* Palco Parallax 2.5D da Estrada */
.road-stage {
  position: relative;
  height: 82px;
  margin-top: 6px;
  overflow: hidden;
}

.road-stage__skyline {
  position: absolute;
  left: 0;
  bottom: 18px;
  width: 200%;
  height: 68px;
  opacity: 0.12;
  pointer-events: none;
  transform: translate3d(calc(var(--progress) * -28%), 0, 0);
  transition: transform var(--drive-duration) var(--drive-ease);
}

.road-stage__asphalt {
  position: absolute;
  inset-inline: 0;
  bottom: 0;
  height: 22px;
  background: linear-gradient(
    180deg,
    rgba(11, 27, 96, 0.85) 0%,
    rgba(1, 9, 44, 0.96) 100%
  );
  border-top: 1px solid rgba(158, 208, 255, 0.18);
  overflow: hidden;
}

.road-stage__lane {
  position: absolute;
  top: 50%;
  left: 0;
  width: 220%;
  height: 2px;
  margin-top: -1px;
  background-image: repeating-linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.28) 0px,
    rgba(255, 255, 255, 0.28) 18px,
    transparent 18px,
    transparent 38px
  );
  transform: translate3d(calc(var(--progress) * -56%), 0, 0);
  transition: transform var(--drive-duration) var(--drive-ease);
}

.road-stage__trail {
  position: absolute;
  left: 6%;
  bottom: 10px;
  height: 4px;
  width: calc(var(--progress) * 78%);
  border-radius: var(--radius-pill);
  background: linear-gradient(
    90deg,
    rgba(21, 132, 232, 0.08) 0%,
    rgba(21, 132, 232, 0.65) 48%,
    rgba(34, 197, 94, 0.85) 100%
  );
  opacity: 0.78;
  filter: blur(1px);
  transition: width var(--drive-duration) var(--drive-ease);
}

.road-stage__trail.is-cruising {
  animation: trail-cruise-glow var(--drive-duration) linear 1;
}

@keyframes trail-cruise-glow {
  0% {
    opacity: 0.75;
  }
  42% {
    opacity: 1;
  }
  100% {
    opacity: 0.8;
  }
}

/* Carro Toaí Telecom com aceleração e desaceleração gradual */
.road-car {
  position: absolute;
  bottom: 6px;
  left: clamp(12px, var(--car-x), calc(100% - var(--car-w) - 12px));
  width: var(--car-w);
  z-index: 3;
  pointer-events: none;
  transform-origin: 50% 85%;
  transition: left var(--drive-duration) var(--drive-ease);
}

@keyframes car-drive-forward {
  0% {
    transform: translateY(0) rotate(0deg);
  }
  18% {
    transform: translateY(-1.5px) rotate(-2.2deg);
  }
  48% {
    transform: translateY(-1px) rotate(-0.7deg);
  }
  78% {
    transform: translateY(0.5px) rotate(1.4deg);
  }
  92% {
    transform: translateY(-0.4px) rotate(-0.3deg);
  }
  100% {
    transform: translateY(0) rotate(0deg);
  }
}

@keyframes car-drive-backward {
  0% {
    transform: translateY(0) rotate(0deg);
  }
  18% {
    transform: translateY(-1.5px) rotate(2.2deg);
  }
  48% {
    transform: translateY(-1px) rotate(0.7deg);
  }
  78% {
    transform: translateY(0.5px) rotate(-1.4deg);
  }
  92% {
    transform: translateY(-0.4px) rotate(0.3deg);
  }
  100% {
    transform: translateY(0) rotate(0deg);
  }
}

.road-car.is-driving-forward {
  animation: car-drive-forward var(--drive-duration) linear 1;
}

.road-car.is-driving-backward {
  animation: car-drive-backward var(--drive-duration) linear 1;
}

.road-car__shadow {
  position: absolute;
  inset-inline: 8px;
  bottom: 1px;
  height: 7px;
  border-radius: var(--radius-pill);
  background: radial-gradient(
    ellipse at center,
    rgba(0, 5, 28, 0.72) 0%,
    rgba(0, 5, 28, 0) 75%
  );
}

.road-car__sprite {
  position: relative;
  width: 100%;
  height: auto;
  display: block;
}

/* Linha do Tempo Horizontal de 5 Passos */
.road-timeline {
  position: relative;
  z-index: 4;
  padding: 10px 20px 14px;
  background-color: rgba(1, 11, 56, 0.72);
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.road-timeline__track {
  position: relative;
}

.road-timeline__rail {
  position: absolute;
  top: 15px;
  left: 10%;
  right: 10%;
  height: 3px;
  border-radius: var(--radius-pill);
  background-color: rgba(255, 255, 255, 0.16);
  overflow: hidden;
}

.road-timeline__rail-fill {
  height: 100%;
  width: calc(var(--progress) * 100%);
  border-radius: var(--radius-pill);
  background: linear-gradient(90deg, #1584E8 0%, #22C55E 100%);
  transition: width var(--drive-duration) var(--drive-ease);
}

.road-timeline__list {
  position: relative;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 0.25rem;
}

.road-timeline__item {
  display: flex;
  justify-content: center;
  min-width: 0;
}

.road-timeline__btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  min-width: 0;
  color: rgba(255, 255, 255, 0.56);
  cursor: default;
  transition: color var(--duration-fast) var(--ease-studio);
}

.road-timeline__item.is-unlocked .road-timeline__btn {
  cursor: pointer;
}

.road-timeline__item.is-unlocked .road-timeline__btn:hover {
  color: var(--text-inverse);
}

.road-timeline__node {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-pill);
  background-color: #061A6E;
  border: 1.5px solid rgba(255, 255, 255, 0.24);
  color: rgba(255, 255, 255, 0.72);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition:
    background-color var(--duration-normal) var(--ease-studio),
    border-color var(--duration-normal) var(--ease-studio),
    color var(--duration-normal) var(--ease-studio),
    box-shadow var(--duration-normal) var(--ease-studio),
    transform var(--duration-normal) var(--ease-studio);
}

.road-timeline__item.is-done .road-timeline__node {
  background-color: var(--brand-green-bright);
  border-color: var(--brand-green-bright);
  color: var(--text-inverse);
}

.road-timeline__item.is-done .road-timeline__btn {
  color: rgba(255, 255, 255, 0.88);
}

.road-timeline__item.is-active .road-timeline__node {
  background-color: var(--brand-blue);
  border-color: #9ED0FF;
  color: var(--text-inverse);
  box-shadow: 0 0 0 4px rgba(21, 132, 232, 0.34);
  transform: scale(1.06);
}

.road-timeline__item.is-active.is-done .road-timeline__node {
  background-color: var(--brand-green-bright);
  border-color: #86EFAC;
  box-shadow: 0 0 0 4px rgba(34, 197, 94, 0.34);
}

.road-timeline__item.is-active .road-timeline__btn {
  color: var(--text-inverse);
  font-weight: 700;
}

.road-timeline__label {
  font-size: var(--text-sm);
  line-height: 1.2;
  white-space: nowrap;
}

@media (max-width: 640px) {
  .road-header {
    --car-w: 78px;
  }

  .road-header__bar {
    padding: 10px 14px 0;
    gap: 0.4rem;
  }

  .road-header__logo {
    height: 22px;
  }

  .road-header__resume span {
    display: none;
  }

  .road-header__resume {
    width: 34px;
    padding: 0;
    justify-content: center;
  }

  .road-stage {
    height: 66px;
    margin-top: 4px;
  }

  .road-timeline {
    padding: 8px 12px 12px;
  }

  .road-timeline__item:not(.is-active) .road-timeline__label {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .road-stage__skyline,
  .road-stage__lane,
  .road-stage__trail,
  .road-stage__trail.is-cruising,
  .road-car,
  .road-car.is-driving-forward,
  .road-car.is-driving-backward,
  .road-timeline__rail-fill,
  .road-timeline__node,
  .road-timeline__btn,
  .road-header__resume,
  .road-header__close {
    animation: none;
    transition: none;
  }
}
</style>
