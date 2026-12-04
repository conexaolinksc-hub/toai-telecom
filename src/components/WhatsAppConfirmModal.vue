<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { ArrowRight, X } from 'lucide-vue-next'
import { CHANNELS, buildWhatsAppUrl, publicAsset } from '../data/siteData.js'

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  href: {
    type: String,
    default: '',
  },
  channels: {
    type: Object,
    default: () => CHANNELS,
  },
})

const emit = defineEmits(['close', 'update:open'])

const confirmBtnRef = ref(null)

const logoWhiteSrc = computed(() => publicAsset('brand/logo-completa-white.svg'))
const smileArcSrc = computed(() => publicAsset('brand/smile-arc.svg'))

const resolvedHref = computed(
  () =>
    props.href ||
    buildWhatsAppUrl('Olá! Vim pelo site da Toaí Telecom e gostaria de atendimento.')
)

function closeModal() {
  emit('update:open', false)
  emit('close')
}

function handleConfirmClick() {
  closeModal()
}

function onWindowKeydown(event) {
  if (event.key === 'Escape' && props.open) {
    event.preventDefault()
    closeModal()
  }
}

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', onWindowKeydown)
      await nextTick()
      confirmBtnRef.value?.focus()
    } else {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onWindowKeydown)
    }
  }
)

onBeforeUnmount(() => {
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onWindowKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="wa-confirm-fade">
      <div
        v-if="props.open"
        class="wa-confirm-backdrop"
        @click.self="closeModal"
      >
        <div
          class="wa-confirm-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wa-confirm-title"
          aria-describedby="wa-confirm-desc"
        >
          <header class="wa-confirm-header">
            <span class="wa-confirm-top-bar" aria-hidden="true"></span>

            <img
              :src="smileArcSrc"
              alt=""
              aria-hidden="true"
              width="164"
              height="66"
              class="wa-confirm-header__arc"
            />

            <div class="wa-confirm-header__bar">
              <img
                :src="logoWhiteSrc"
                alt="Toaí Telecom"
                width="96"
                height="32"
                class="wa-confirm-logo"
              />

              <button
                type="button"
                class="wa-confirm-close"
                aria-label="Fechar janela do WhatsApp"
                @click="closeModal"
              >
                <X :size="18" :stroke-width="2" aria-hidden="true" />
              </button>
            </div>

            <div class="wa-confirm-header__title-row">
              <span class="wa-confirm-header__badge" aria-hidden="true">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M20.52 3.48A11.82 11.82 0 0 0 12.06 0C5.52 0 .2 5.32.2 11.86c0 2.09.55 4.13 1.59 5.93L0 24l6.38-1.67a11.84 11.84 0 0 0 5.68 1.45h.01c6.54 0 11.86-5.32 11.86-11.86 0-3.17-1.23-6.15-3.41-8.44ZM12.07 21.77h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.79.99 1.01-3.69-.24-.38a9.85 9.85 0 0 1-1.51-5.25c0-5.44 4.43-9.87 9.88-9.87 2.64 0 5.12 1.03 6.98 2.9a9.81 9.81 0 0 1 2.89 6.98c0 5.45-4.43 9.91-9.82 9.91Zm5.41-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z"
                    fill="currentColor"
                  />
                </svg>
              </span>

              <h2 id="wa-confirm-title" class="wa-confirm-title">
                Falar pelo WhatsApp
              </h2>
            </div>
          </header>

          <div class="wa-confirm-body">
            <p id="wa-confirm-desc" class="wa-confirm-desc">
              Você será direcionado para o WhatsApp oficial da Toaí Telecom.
            </p>

            <div class="wa-confirm-channel">
              <div class="wa-confirm-channel__left">
                <span class="wa-confirm-channel__icon" aria-hidden="true">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M20.52 3.48A11.82 11.82 0 0 0 12.06 0C5.52 0 .2 5.32.2 11.86c0 2.09.55 4.13 1.59 5.93L0 24l6.38-1.67a11.84 11.84 0 0 0 5.68 1.45h.01c6.54 0 11.86-5.32 11.86-11.86 0-3.17-1.23-6.15-3.41-8.44ZM12.07 21.77h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.79.99 1.01-3.69-.24-.38a9.85 9.85 0 0 1-1.51-5.25c0-5.44 4.43-9.87 9.88-9.87 2.64 0 5.12 1.03 6.98 2.9a9.81 9.81 0 0 1 2.89 6.98c0 5.45-4.43 9.91-9.82 9.91Zm5.41-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z"
                      fill="currentColor"
                    />
                  </svg>
                </span>
                <strong class="wa-confirm-channel__number">
                  {{ props.channels.whatsappDisplay }}
                </strong>
              </div>
              <span class="wa-confirm-channel__meta">Canal oficial</span>
            </div>

            <div class="wa-confirm-actions">
              <a
                ref="confirmBtnRef"
                class="btn btn--cta btn--block wa-confirm-primary"
                :href="resolvedHref"
                target="_blank"
                rel="noopener noreferrer"
                @click="handleConfirmClick"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M20.52 3.48A11.82 11.82 0 0 0 12.06 0C5.52 0 .2 5.32.2 11.86c0 2.09.55 4.13 1.59 5.93L0 24l6.38-1.67a11.84 11.84 0 0 0 5.68 1.45h.01c6.54 0 11.86-5.32 11.86-11.86 0-3.17-1.23-6.15-3.41-8.44ZM12.07 21.77h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.79.99 1.01-3.69-.24-.38a9.85 9.85 0 0 1-1.51-5.25c0-5.44 4.43-9.87 9.88-9.87 2.64 0 5.12 1.03 6.98 2.9a9.81 9.81 0 0 1 2.89 6.98c0 5.45-4.43 9.91-9.82 9.91Zm5.41-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z"
                    fill="currentColor"
                  />
                </svg>
                <span>Abrir WhatsApp</span>
                <ArrowRight :size="18" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
              </a>

              <button
                type="button"
                class="wa-confirm-cancel"
                @click="closeModal"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.wa-confirm-backdrop {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal-backdrop);
  background-color: rgba(2, 15, 83, 0.56);
  backdrop-filter: blur(5px);
  display: grid;
  place-items: center;
  padding: var(--space-4);
}

.wa-confirm-dialog {
  position: relative;
  z-index: var(--z-modal);
  width: min(100%, 420px);
  background-color: var(--surface-primary);
  border-radius: 24px;
  box-shadow: var(--shadow-modal);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.wa-confirm-header {
  position: relative;
  overflow: hidden;
  padding: 22px 24px 24px;
  background:
    radial-gradient(circle at 14% 18%, rgba(21, 132, 232, 0.26) 0%, rgba(21, 132, 232, 0) 56%),
    linear-gradient(148deg, #041984 0%, #020F53 100%);
  color: var(--text-inverse);
}

.wa-confirm-top-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #1584E8 0%, #00D26A 52%, #ED6306 100%);
}

.wa-confirm-header__arc {
  position: absolute;
  right: -18px;
  bottom: -16px;
  width: 148px;
  height: auto;
  opacity: 0.16;
  pointer-events: none;
  user-select: none;
}

.wa-confirm-header__bar {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.wa-confirm-logo {
  height: 30px;
  width: auto;
  display: block;
}

.wa-confirm-close {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-pill);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-inverse);
  background-color: rgba(255, 255, 255, 0.12);
  transition:
    background-color var(--duration-fast) var(--ease-studio),
    transform var(--duration-fast) var(--ease-studio);
}

.wa-confirm-close:hover {
  background-color: rgba(255, 255, 255, 0.22);
  transform: rotate(90deg);
}

.wa-confirm-close:active {
  transform: rotate(90deg) scale(0.92);
}

.wa-confirm-header__title-row {
  position: relative;
  z-index: 1;
  margin-top: 18px;
  display: flex;
  align-items: center;
  gap: 0.875rem;
}

.wa-confirm-header__badge {
  width: 42px;
  height: 42px;
  border-radius: var(--radius-pill);
  background-color: #16A34A;
  color: var(--text-inverse);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.wa-confirm-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: var(--text-heading);
  font-weight: 700;
  line-height: 1.08;
  letter-spacing: var(--tracking-heading);
  color: var(--text-inverse);
}

.wa-confirm-body {
  padding: 22px 24px 24px;
  background-color: var(--surface-primary);
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.wa-confirm-desc {
  margin: 0;
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: var(--text-secondary);
}

.wa-confirm-channel {
  background-color: var(--surface-secondary);
  border: 1px solid rgba(4, 25, 132, 0.08);
  border-radius: 14px;
  padding: 12px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  transition:
    border-color var(--duration-fast) var(--ease-studio),
    background-color var(--duration-fast) var(--ease-studio);
}

.wa-confirm-channel:hover {
  border-color: rgba(21, 132, 232, 0.24);
  background-color: #F0F5FC;
}

.wa-confirm-channel__left {
  display: inline-flex;
  align-items: center;
  gap: 0.625rem;
}

.wa-confirm-channel__icon {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-pill);
  background-color: #E9F9EF;
  color: #16A34A;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.wa-confirm-channel__number {
  font-family: var(--font-display);
  font-size: var(--text-body);
  font-weight: 700;
  color: var(--brand-navy);
  font-variant-numeric: tabular-nums;
}

.wa-confirm-channel__meta {
  font-size: var(--text-sm);
  line-height: var(--leading-sm);
  color: var(--text-muted);
}

.wa-confirm-actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.wa-confirm-cancel {
  width: 100%;
  min-height: 44px;
  padding: 0 22px;
  border-radius: var(--radius-pill);
  background-color: var(--surface-secondary);
  color: var(--brand-navy);
  font-family: var(--font-body);
  font-size: var(--text-body);
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color var(--duration-fast) var(--ease-studio);
}

.wa-confirm-cancel:hover {
  background-color: #E7ECF5;
}

.wa-confirm-fade-enter-active,
.wa-confirm-fade-leave-active {
  transition: opacity var(--duration-normal) var(--ease-modal);
}

.wa-confirm-fade-enter-active .wa-confirm-dialog,
.wa-confirm-fade-leave-active .wa-confirm-dialog {
  transition: transform var(--duration-normal) var(--ease-modal);
}

.wa-confirm-fade-enter-from,
.wa-confirm-fade-leave-to {
  opacity: 0;
}

.wa-confirm-fade-enter-from .wa-confirm-dialog,
.wa-confirm-fade-leave-to .wa-confirm-dialog {
  transform: translateY(10px) scale(0.98);
}
</style>
