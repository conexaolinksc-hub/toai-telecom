<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Paperclip,
  SendHorizontal,
  Smile,
  X,
} from 'lucide-vue-next'
import { CHANNELS, buildWhatsAppUrl, publicAsset } from '../data/siteData.js'

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  channels: {
    type: Object,
    default: () => CHANNELS,
  },
})

const emit = defineEmits(['close', 'update:open'])

const QUICK_EMOJIS = ['😊', '👍', '👋', '📶', '⚡', '🙏', '📄', '✅']
const INTENTIONAL_SCROLL_PX = 180
const OPEN_GRACE_MS = 250

const activeView = ref('welcome')
const draftMessage = ref('')
const attachedFileName = ref('')
const emojiPickerOpen = ref(false)
const messages = ref([])
const nowTick = ref(Date.now())

const panelRef = ref(null)
const messageInputRef = ref(null)
const fileInputRef = ref(null)
const messagesContainerRef = ref(null)

let hourTimer = null
let replyTimer = null
let messageSeq = 0
let scrollBaselineY = 0
let openedAt = 0

const smileArcSrc = computed(() => publicAsset('brand/smile-arc.svg'))
const symbolSrc = computed(() => publicAsset('brand/symbol-smile.svg'))

const isOnline = computed(() => {
  const now = new Date(nowTick.value)
  const day = now.getDay()
  const hour = now.getHours()
  return day >= 1 && day <= 6 && hour >= 8 && hour < 20
})

const statusTitle = computed(() =>
  isOnline.value ? 'Estamos online agora' : 'Estamos ausentes no momento'
)

const chatHeaderSubtitle = computed(() =>
  isOnline.value ? 'Online agora' : 'Atendimento comercial das 8h às 20h'
)

const canSend = computed(() =>
  Boolean(draftMessage.value.trim() || attachedFileName.value)
)

const activeHeadingId = computed(() =>
  activeView.value === 'welcome' ? 'toai-chat-title' : 'toai-chat-room-title'
)

function formatTimeNow() {
  const now = new Date()
  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

function scrollMessagesToBottom() {
  const el = messagesContainerRef.value
  if (!el) return
  el.scrollTop = el.scrollHeight
}

function closeWidget() {
  emojiPickerOpen.value = false
  emit('update:open', false)
  emit('close')
}

async function openChatView() {
  emojiPickerOpen.value = false
  activeView.value = 'chat'
  await nextTick()
  scrollMessagesToBottom()
  messageInputRef.value?.focus({ preventScroll: true })
}

function backToWelcome() {
  emojiPickerOpen.value = false
  activeView.value = 'welcome'
}

function triggerFilePicker() {
  emojiPickerOpen.value = false
  fileInputRef.value?.click()
}

function handleFileChange(event) {
  const file = event?.target?.files?.[0]
  if (file?.name) {
    attachedFileName.value = file.name
    nextTick(() => messageInputRef.value?.focus({ preventScroll: true }))
  }
  if (event?.target) {
    event.target.value = ''
  }
}

function clearAttachment() {
  attachedFileName.value = ''
  nextTick(() => messageInputRef.value?.focus({ preventScroll: true }))
}

function toggleEmojiPicker() {
  emojiPickerOpen.value = !emojiPickerOpen.value
}

function insertEmoji(emoji) {
  draftMessage.value = `${draftMessage.value}${emoji}`
  emojiPickerOpen.value = false
  nextTick(() => messageInputRef.value?.focus({ preventScroll: true }))
}

async function handleSendMessage() {
  const cleanText = draftMessage.value.trim()
  const attachment = attachedFileName.value
  if (!cleanText && !attachment) return

  const composedText = cleanText || `Arquivo em anexo: ${attachment}`
  const time = formatTimeNow()

  messages.value.push({
    id: `msg-${++messageSeq}`,
    sender: 'user',
    text: composedText,
    attachment: cleanText && attachment ? attachment : '',
    time,
  })

  const whatsappText =
    cleanText && attachment
      ? `${cleanText} (Anexo selecionado no site: ${attachment})`
      : composedText

  draftMessage.value = ''
  attachedFileName.value = ''
  emojiPickerOpen.value = false

  await nextTick()
  scrollMessagesToBottom()

  if (replyTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(replyTimer)
    replyTimer = null
  }

  if (typeof window !== 'undefined') {
    replyTimer = window.setTimeout(async () => {
      replyTimer = null
      messages.value.push({
        id: `msg-${++messageSeq}`,
        sender: 'agent',
        text: 'Recebemos sua mensagem! Clique abaixo para continuar este atendimento no WhatsApp oficial da Toaí Telecom:',
        time: formatTimeNow(),
        whatsappHref: buildWhatsAppUrl(whatsappText),
      })
      await nextTick()
      scrollMessagesToBottom()
    }, 280)
  }
}

function onWindowScroll() {
  if (!props.open || typeof window === 'undefined') return
  if (Date.now() - openedAt < OPEN_GRACE_MS) {
    scrollBaselineY = window.scrollY
    return
  }
  if (Math.abs(window.scrollY - scrollBaselineY) >= INTENTIONAL_SCROLL_PX) {
    closeWidget()
  }
}

function onWindowKeydown(event) {
  if (event.key !== 'Escape' || !props.open) return
  event.preventDefault()
  if (emojiPickerOpen.value) {
    emojiPickerOpen.value = false
    messageInputRef.value?.focus({ preventScroll: true })
    return
  }
  closeWidget()
}

watch(
  () => props.open,
  async (isOpen) => {
    if (typeof window === 'undefined') return
    if (isOpen) {
      nowTick.value = Date.now()
      emojiPickerOpen.value = false
      scrollBaselineY = window.scrollY
      openedAt = Date.now()
      window.addEventListener('keydown', onWindowKeydown)
      window.addEventListener('scroll', onWindowScroll, { passive: true })
      await nextTick()
      if (activeView.value === 'chat') {
        scrollMessagesToBottom()
        messageInputRef.value?.focus({ preventScroll: true })
      } else {
        panelRef.value?.focus({ preventScroll: true })
      }
    } else {
      emojiPickerOpen.value = false
      window.removeEventListener('keydown', onWindowKeydown)
      window.removeEventListener('scroll', onWindowScroll)
    }
  },
  { immediate: true }
)

onMounted(() => {
  if (typeof window !== 'undefined') {
    hourTimer = window.setInterval(() => {
      nowTick.value = Date.now()
    }, 60000)
  }
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', onWindowKeydown)
    window.removeEventListener('scroll', onWindowScroll)
    if (hourTimer !== null) {
      window.clearInterval(hourTimer)
      hourTimer = null
    }
    if (replyTimer !== null) {
      window.clearTimeout(replyTimer)
      replyTimer = null
    }
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition name="toai-chat-pop">
      <section
        v-if="props.open"
        id="toai-chat-widget"
        ref="panelRef"
        tabindex="-1"
        class="toai-chat"
        role="dialog"
        aria-modal="false"
        :aria-labelledby="activeHeadingId"
      >
        <span class="toai-chat__top-bar" aria-hidden="true"></span>

        <!-- TELA 1: BOAS-VINDAS -->
        <div v-if="activeView === 'welcome'" class="toai-chat__welcome">
          <img
            :src="smileArcSrc"
            alt=""
            aria-hidden="true"
            width="220"
            height="88"
            class="toai-chat__watermark"
          />

          <header class="toai-chat__welcome-head">
            <h2 id="toai-chat-title" class="toai-chat__welcome-title">
              Olá! Toaí com você!
            </h2>
            <p class="toai-chat__welcome-subtitle">
              No que podemos te ajudar?
            </p>
          </header>

          <div class="toai-chat__welcome-spacer" aria-hidden="true"></div>

          <div class="toai-chat__card">
            <div class="toai-chat__status-row">
              <span
                class="toai-chat__status-dot"
                :class="isOnline ? 'is-online' : 'is-offline'"
                aria-hidden="true"
              ></span>
              <strong class="toai-chat__status-title">{{ statusTitle }}</strong>
            </div>

            <button
              type="button"
              class="toai-chat__start"
              @click="openChatView"
            >
              <span>Iniciar Conversa</span>
              <ChevronRight :size="16" :stroke-width="2.4" class="toai-chat__arrow" aria-hidden="true" />
            </button>
          </div>
        </div>

        <!-- TELA 2: CONVERSA INTERNA -->
        <div v-else class="toai-chat__room">
          <header class="toai-chat__room-head">
            <button
              type="button"
              class="toai-chat__back"
              aria-label="Voltar"
              @click="backToWelcome"
            >
              <ChevronLeft :size="20" :stroke-width="2.2" aria-hidden="true" />
            </button>

            <div class="toai-chat__room-meta">
              <div class="toai-chat__room-title-row">
                <h2 id="toai-chat-room-title" class="toai-chat__room-title">
                  Toaí Telecom
                </h2>
                <span
                  class="toai-chat__room-dot"
                  :class="isOnline ? 'is-online' : 'is-offline'"
                  aria-hidden="true"
                ></span>
              </div>
              <p class="toai-chat__room-subtitle">{{ chatHeaderSubtitle }}</p>
            </div>
          </header>

          <div
            ref="messagesContainerRef"
            class="toai-chat__messages"
            role="log"
            aria-live="polite"
            aria-label="Histórico da conversa"
          >
            <div
              v-for="msg in messages"
              :key="msg.id"
              class="toai-chat__msg-row"
              :class="msg.sender === 'user' ? 'is-user' : 'is-agent'"
            >
              <div class="toai-chat__bubble">
                <p class="toai-chat__bubble-text">{{ msg.text }}</p>
                <span v-if="msg.attachment" class="toai-chat__bubble-attachment">
                  Anexo: {{ msg.attachment }}
                </span>

                <a
                  v-if="msg.whatsappHref"
                  :href="msg.whatsappHref"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="toai-chat__wa-btn"
                >
                  <MessageCircle :size="15" :stroke-width="2.2" aria-hidden="true" />
                  <span>Abrir no WhatsApp</span>
                </a>

                <span class="toai-chat__bubble-time">{{ msg.time }}</span>
              </div>
            </div>
          </div>

          <div class="toai-chat__composer-wrap">
            <Transition name="toai-emoji-pop">
              <div
                v-if="emojiPickerOpen"
                class="toai-chat__emoji-popover"
                role="listbox"
                aria-label="Escolher emoji"
              >
                <button
                  v-for="emoji in QUICK_EMOJIS"
                  :key="emoji"
                  type="button"
                  class="toai-chat__emoji-btn"
                  @click="insertEmoji(emoji)"
                >
                  {{ emoji }}
                </button>
              </div>
            </Transition>

            <div v-if="attachedFileName" class="toai-chat__attachment-chip">
              <span class="toai-chat__attachment-name">{{ attachedFileName }}</span>
              <button
                type="button"
                class="toai-chat__attachment-clear"
                aria-label="Remover arquivo anexado"
                @click="clearAttachment"
              >
                <X :size="13" :stroke-width="2.2" aria-hidden="true" />
              </button>
            </div>

            <form class="toai-chat__composer" @submit.prevent="handleSendMessage">
              <input
                ref="fileInputRef"
                type="file"
                class="sr-only"
                tabindex="-1"
                @change="handleFileChange"
              />

              <input
                ref="messageInputRef"
                v-model="draftMessage"
                type="text"
                class="toai-chat__input"
                placeholder="Digite sua mensagem"
                aria-label="Digite sua mensagem"
                autocomplete="off"
              />

              <div class="toai-chat__composer-tools">
                <button
                  type="button"
                  class="toai-chat__tool-btn"
                  aria-label="Anexar arquivo"
                  title="Anexar arquivo"
                  @click="triggerFilePicker"
                >
                  <Paperclip :size="17" :stroke-width="2" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  class="toai-chat__tool-btn"
                  :class="{ 'is-active': emojiPickerOpen }"
                  :aria-expanded="emojiPickerOpen ? 'true' : 'false'"
                  aria-label="Inserir emoji"
                  title="Inserir emoji"
                  @click="toggleEmojiPicker"
                >
                  <Smile :size="17" :stroke-width="2" aria-hidden="true" />
                </button>

                <button
                  type="submit"
                  class="toai-chat__send-btn"
                  :class="{ 'is-ready': canSend }"
                  :disabled="!canSend"
                  aria-label="Enviar mensagem"
                  title="Enviar mensagem"
                >
                  <SendHorizontal :size="17" :stroke-width="2.1" aria-hidden="true" />
                </button>
              </div>
            </form>
          </div>
        </div>

        <!-- RODAPÉ DISCRETO COMPARTILHADO -->
        <footer class="toai-chat__footer">
          <img
            :src="symbolSrc"
            alt=""
            aria-hidden="true"
            width="13"
            height="15"
            class="toai-chat__footer-symbol"
          />
          <span>Atendimento oficial Toaí Telecom</span>
        </footer>
      </section>
    </Transition>
  </Teleport>
</template>

<style scoped>
.toai-chat {
  position: fixed;
  right: 20px;
  bottom: 90px;
  z-index: var(--z-fab);
  width: min(376px, calc(100vw - 32px));
  height: min(568px, calc(100dvh - 116px));
  border-radius: 20px 20px 20px 4px;
  background-color: var(--surface-paper);
  border: 1px solid rgba(4, 26, 132, 0.08);
  box-shadow:
    0 20px 56px rgba(2, 15, 83, 0.2),
    0 4px 14px rgba(2, 15, 83, 0.07);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  outline: none;
  transform-origin: bottom right;
}

.toai-chat__top-bar {
  position: absolute;
  top: auto;
  bottom: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #1584E8 0%, #00FFC2 100%);
  z-index: 3;
}

/* ==========================================================================
   TELA 1: BOAS-VINDAS (FIEL À REFERÊNCIA 2 COM IDENTIDADE TOAÍ)
   ========================================================================== */
.toai-chat__welcome {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #FFFFFF 0%, #F8FAFE 100%);
  overflow: hidden;
}

.toai-chat__watermark {
  position: absolute;
  right: -34px;
  top: 120px;
  width: 220px;
  height: auto;
  opacity: 0.045;
  transform: rotate(-11.7deg);
  pointer-events: none;
  user-select: none;
}

.toai-chat__welcome-head {
  position: relative;
  z-index: 1;
  padding: 28px 24px 0;
}

.toai-chat__welcome-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 25px;
  font-weight: 900;
  line-height: 1.12;
  letter-spacing: -0.025em;
  color: var(--brand-navy);
}

.toai-chat__welcome-subtitle {
  margin: 8px 0 0;
  font-family: var(--font-body);
  font-size: 15.5px;
  font-weight: 400;
  line-height: 1.4;
  color: #5A6A85;
}

.toai-chat__welcome-spacer {
  flex: 1;
}

.toai-chat__card {
  position: relative;
  z-index: 1;
  margin: 0 18px 14px;
  padding: 18px 20px;
  border-radius: 16px 16px 16px 4px;
  background-color: var(--surface-paper);
  border: 1px solid #E3ECF8;
  box-shadow: 0 6px 22px rgba(2, 15, 83, 0.06);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}

.toai-chat__status-row {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.toai-chat__status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.toai-chat__status-dot.is-online {
  background-color: #00CC9B;
  box-shadow: 0 0 0 3px rgba(0, 204, 155, 0.22);
}

.toai-chat__status-dot.is-offline {
  background-color: var(--brand-blue);
  box-shadow: 0 0 0 3px rgba(21, 132, 232, 0.2);
}

.toai-chat__status-title {
  font-family: var(--font-display);
  font-size: 15.5px;
  font-weight: 800;
  line-height: 1.25;
  color: var(--brand-navy);
}

.toai-chat__start {
  margin-top: 2px;
  padding: 2px 0;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: var(--font-body);
  font-size: 15px;
  font-weight: 800;
  line-height: 1.25;
  color: var(--brand-blue);
  transition: color var(--duration-fast) var(--ease-studio);
}

.toai-chat__arrow {
  transition: transform var(--duration-fast) var(--ease-studio);
}

.toai-chat__start:hover,
.toai-chat__start:focus-visible {
  color: var(--brand-navy);
}

.toai-chat__start:hover .toai-chat__arrow,
.toai-chat__start:focus-visible .toai-chat__arrow {
  transform: translateX(3px);
}

/* ==========================================================================
   TELA 2: CONVERSA INTERNA (FIEL À REFERÊNCIA 1 COM IDENTIDADE TOAÍ)
   ========================================================================== */
.toai-chat__room {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background-color: #F8FAFE;
}

.toai-chat__room-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  background-color: var(--surface-paper);
  border-bottom: 1px solid #E8EFFA;
  flex-shrink: 0;
}

.toai-chat__back {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--brand-navy);
  flex-shrink: 0;
  transition:
    background-color var(--duration-fast) var(--ease-studio),
    transform var(--duration-fast) var(--ease-studio);
}

.toai-chat__back:hover {
  background-color: #EEF4FF;
  transform: translateX(-2px);
}

.toai-chat__room-meta {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.toai-chat__room-title-row {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.toai-chat__room-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 15.5px;
  font-weight: 800;
  line-height: 1.2;
  color: var(--brand-navy);
}

.toai-chat__room-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.toai-chat__room-dot.is-online {
  background-color: #00CC9B;
}

.toai-chat__room-dot.is-offline {
  background-color: var(--brand-blue);
}

.toai-chat__room-subtitle {
  margin: 0;
  font-family: var(--font-body);
  font-size: 12.5px;
  font-weight: 400;
  line-height: 1.3;
  color: #5A6A85;
}

.toai-chat__messages {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 18px 16px;
  background-color: #F8FAFE;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.toai-chat__msg-row {
  display: flex;
  width: 100%;
}

.toai-chat__msg-row.is-user {
  justify-content: flex-end;
}

.toai-chat__msg-row.is-agent {
  justify-content: flex-start;
}

.toai-chat__bubble {
  max-width: 84%;
  padding: 11px 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.toai-chat__msg-row.is-user .toai-chat__bubble {
  border-radius: 16px 16px 2px 16px;
  background: linear-gradient(135deg, #041984 0%, #1584E8 100%);
  color: var(--text-inverse);
  box-shadow: 0 6px 16px rgba(4, 25, 132, 0.18);
}

.toai-chat__msg-row.is-agent .toai-chat__bubble {
  border-radius: 16px 16px 16px 2px;
  background-color: var(--surface-paper);
  border: 1px solid #DCE5F4;
  color: var(--text-primary);
  box-shadow: 0 4px 12px rgba(2, 15, 83, 0.05);
}

.toai-chat__bubble-text {
  margin: 0;
  font-family: var(--font-body);
  font-size: 14px;
  line-height: 1.48;
  color: inherit;
  word-break: break-word;
}

.toai-chat__bubble-attachment {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 8px;
  background-color: rgba(255, 255, 255, 0.16);
  font-size: 12px;
  font-weight: 700;
  color: inherit;
}

.toai-chat__wa-btn {
  margin-top: 2px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 36px;
  padding: 7px 14px;
  border-radius: 12px 12px 12px 2px;
  background-color: var(--cta-mint);
  color: var(--brand-navy);
  font-family: var(--font-display);
  font-size: 13.5px;
  font-weight: 800;
  transition:
    background-color var(--duration-fast) var(--ease-studio),
    transform var(--duration-fast) var(--ease-studio);
}

.toai-chat__wa-btn:hover {
  background-color: var(--cta-mint-hover);
  transform: translateY(-1px);
}

.toai-chat__bubble-time {
  font-family: var(--font-body);
  font-size: 11px;
  opacity: 0.72;
  align-self: flex-end;
}

.toai-chat__composer-wrap {
  position: relative;
  padding: 10px 14px 4px;
  background-color: var(--surface-paper);
  flex-shrink: 0;
}

.toai-chat__emoji-popover {
  position: absolute;
  right: 14px;
  bottom: calc(100% + 4px);
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 8px;
  border-radius: 14px;
  background-color: var(--surface-paper);
  border: 1px solid #DCE5F4;
  box-shadow: 0 10px 26px rgba(2, 15, 83, 0.14);
  z-index: 4;
}

.toai-chat__emoji-btn {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  transition: background-color var(--duration-fast) var(--ease-studio);
}

.toai-chat__emoji-btn:hover {
  background-color: #EEF4FF;
}

.toai-chat__attachment-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  margin-bottom: 8px;
  padding: 4px 10px;
  border-radius: 10px;
  background-color: #EEF4FF;
  border: 1px solid #D3E2FA;
  color: var(--brand-navy);
  font-size: 12px;
  font-weight: 700;
}

.toai-chat__attachment-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.toai-chat__attachment-clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--brand-navy);
}

.toai-chat__composer {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 48px;
  padding: 4px 10px 4px 14px;
  border-radius: 14px;
  background-color: var(--surface-paper);
  border: 2px solid var(--brand-blue);
  box-shadow: 0 0 0 3px rgba(21, 132, 232, 0.14);
}

.toai-chat__input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  font-family: var(--font-body);
  font-size: 14.5px;
  color: var(--text-primary);
  outline: none;
}

.toai-chat__input::placeholder {
  color: #7D8BA5;
}

.toai-chat__composer-tools {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}

.toai-chat__tool-btn,
.toai-chat__send-btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #5A6A85;
  transition:
    background-color var(--duration-fast) var(--ease-studio),
    color var(--duration-fast) var(--ease-studio);
}

.toai-chat__tool-btn:hover,
.toai-chat__tool-btn.is-active {
  background-color: #EEF4FF;
  color: var(--brand-navy);
}

.toai-chat__send-btn {
  color: #9EB1CE;
}

.toai-chat__send-btn.is-ready {
  color: var(--brand-blue);
}

.toai-chat__send-btn.is-ready:hover {
  background-color: #EEF4FF;
  color: var(--brand-navy);
}

.toai-chat__send-btn:disabled {
  cursor: default;
}

/* ==========================================================================
   RODAPÉ DISCRETO COMPARTILHADO
   ========================================================================== */
.toai-chat__footer {
  padding: 10px 16px 13px;
  background-color: var(--surface-paper);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 600;
  color: #64748B;
  flex-shrink: 0;
}

.toai-chat__footer-symbol {
  width: 13px;
  height: auto;
  display: block;
}

.toai-chat-pop-enter-active {
  transition:
    opacity 240ms cubic-bezier(0.16, 1, 0.3, 1),
    transform 240ms cubic-bezier(0.16, 1, 0.3, 1);
}

.toai-chat-pop-leave-active {
  transition:
    opacity 300ms cubic-bezier(0.22, 1, 0.36, 1),
    transform 300ms cubic-bezier(0.22, 1, 0.36, 1);
}

.toai-chat-pop-enter-from,
.toai-chat-pop-leave-to {
  opacity: 0;
  transform: translateY(14px) scale(0.95);
}

.toai-emoji-pop-enter-active,
.toai-emoji-pop-leave-active {
  transition: opacity 120ms var(--ease-studio), transform 120ms var(--ease-studio);
}

.toai-emoji-pop-enter-from,
.toai-emoji-pop-leave-to {
  opacity: 0;
  transform: translateY(4px) scale(0.96);
}

@media (max-width: 640px) {
  .toai-chat {
    right: 16px;
    left: 16px;
    bottom: 82px;
    width: auto;
    height: min(540px, calc(100dvh - 104px));
  }
}

@media (prefers-reduced-motion: reduce) {
  .toai-chat__start,
  .toai-chat__arrow,
  .toai-chat__back,
  .toai-chat__wa-btn,
  .toai-chat-pop-enter-active,
  .toai-chat-pop-leave-active,
  .toai-emoji-pop-enter-active,
  .toai-emoji-pop-leave-active {
    transition: none;
  }
}
</style>
