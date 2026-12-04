<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import {
  ArrowUpRight,
  FileText,
  Instagram,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-vue-next'
import {
  BRAND_INFO,
  CHANNELS,
  NAV_LINKS,
  buildWhatsAppUrl,
  publicAsset,
} from '../data/siteData.js'

const props = defineProps({
  brand: {
    type: Object,
    default: () => BRAND_INFO,
  },
  channels: {
    type: Object,
    default: () => CHANNELS,
  },
  navLinks: {
    type: Array,
    default: () => NAV_LINKS,
  },
  currentPage: {
    type: String,
    default: 'home',
  },
})

const emit = defineEmits(['navigate-home', 'navigate-client-area', 'open-assistant', 'open-b2b'])

const activeLegalTopic = ref(null)

const brandWordmarkSrc = computed(
  () => props.brand?.logos?.completaWhite || publicAsset('brand/logo-completa-white.svg')
)
const brandSymbolWhiteSrc = computed(() => publicAsset('brand/symbol-smile-white.svg'))

const LEGAL_TOPICS = {
  contracts: {
    title: 'Contratos de prestação de serviço (SCM)',
    paragraphs: [
      'Nossos contratos seguem as normas da Anatel para internet fixa (Resolução nº 614/2013) e o Regulamento Geral de Direitos do Consumidor (Resolução nº 765/2023).',
      'Ao contratar, você recebe o resumo da oferta com plano, valor mensal, instalação e equipamento Wi-Fi incluso vinculados ao número do seu pedido.',
      'Você pode solicitar a segunda via do contrato vigente a qualquer momento pelos nossos canais oficiais.',
    ],
    whatsappPrompt: 'Olá! Gostaria de solicitar a cópia vigente do Contrato SCM da Toaí Telecom.',
    ctaText: 'Solicitar contrato no WhatsApp',
  },
  privacy: {
    title: 'Política de privacidade e LGPD',
    paragraphs: [
      'Coletamos apenas os dados necessários para confirmar cobertura no seu endereço, concluir o cadastro, emitir faturas e agendar a instalação (Lei nº 13.709/2018, LGPD).',
      'Não comercializamos seus dados pessoais com terceiros.',
      'Para atualizar informações ou tirar dúvidas sobre privacidade, fale com nosso atendimento pelos canais oficiais.',
    ],
    whatsappPrompt: 'Olá! Gostaria de atendimento sobre Privacidade e Proteção de Dados (LGPD) na Toaí Telecom.',
    ctaText: 'Falar sobre meus dados',
  },
}

const currentLegalDoc = computed(() =>
  activeLegalTopic.value ? LEGAL_TOPICS[activeLegalTopic.value] : null
)

const whatsappMainHref = computed(() =>
  buildWhatsAppUrl('Olá! Vim pelo site da Toaí Telecom e gostaria de atendimento.')
)

function handleFooterAnchor(anchor = '#inicio') {
  if (props.currentPage === 'client-area') {
    if (anchor === '#blog') {
      document.querySelector('#blog')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else {
      emit('navigate-home', anchor)
    }
    return
  }

  if (anchor === '#inicio') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } else {
    document.querySelector(anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

function openLegalModal(topic) {
  activeLegalTopic.value = topic
}

function closeLegalModal() {
  activeLegalTopic.value = null
}

function onLegalKeydown(event) {
  if (event.key === 'Escape' && activeLegalTopic.value) {
    closeLegalModal()
  }
}

watch(activeLegalTopic, (topic) => {
  if (topic) {
    window.addEventListener('keydown', onLegalKeydown)
  } else {
    window.removeEventListener('keydown', onLegalKeydown)
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onLegalKeydown)
})
</script>

<template>
  <footer id="contato" class="site-footer">
    <span class="site-footer__top-bar" aria-hidden="true"></span>

    <img
      :src="brandSymbolWhiteSrc"
      alt=""
      aria-hidden="true"
      width="205"
      height="230"
      class="site-footer__brand-mark"
      loading="lazy"
    />

    <div v-reveal class="container site-footer__grid">
      <div class="site-footer__brand-col">
        <a
          href="#inicio"
          class="site-footer__lockup"
          :aria-label="`${props.brand.name}: voltar ao início`"
          @click.prevent="handleFooterAnchor('#inicio')"
        >
          <img
            :src="brandWordmarkSrc"
            :alt="props.brand.name"
            width="148"
            height="50"
            class="site-footer__wordmark"
            loading="lazy"
          />
        </a>

        <a
          :href="props.channels.instagramUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="site-footer__social"
          aria-label="Instagram oficial da Toaí Telecom"
        >
          <Instagram :size="16" :stroke-width="2" aria-hidden="true" />
          <span>{{ props.channels.instagramHandle || '@toai.telecom' }}</span>
          <ArrowUpRight :size="13" :stroke-width="2" aria-hidden="true" />
        </a>
      </div>

      <nav class="site-footer__col" aria-label="Planos">
        <h3 class="site-footer__col-title">Planos</h3>
        <ul class="site-footer__list">
          <li>
            <button type="button" class="site-footer__link" @click="handleFooterAnchor('#planos')">
              Para sua casa
            </button>
          </li>
          <li>
            <button
              type="button"
              class="site-footer__link"
              @click="emit('open-b2b', { subject: 'fibra-empresarial' })"
            >
              Para sua empresa
            </button>
          </li>
          <li>
            <button type="button" class="site-footer__link" @click="handleFooterAnchor('#movel')">
              Toaí Móvel
            </button>
          </li>
        </ul>
      </nav>

      <nav class="site-footer__col" aria-label="Cliente">
        <h3 class="site-footer__col-title">Cliente</h3>
        <ul class="site-footer__list">
          <li>
            <button
              type="button"
              class="site-footer__link"
              @click="emit('navigate-client-area')"
            >
              {{ props.channels.subscriberPortalLabel }}
            </button>
          </li>
          <li>
            <button
              type="button"
              class="site-footer__link"
              @click="emit('open-assistant', { resumeMode: true })"
            >
              Continuar meu pedido
            </button>
          </li>
          <li>
            <button
              type="button"
              class="site-footer__link"
              @click="emit('navigate-client-area', 'duvidas')"
            >
              Perguntas frequentes
            </button>
          </li>
          <li>
            <button
              type="button"
              class="site-footer__link"
              @click="handleFooterAnchor('#blog')"
            >
              Blog Dicas do Técnico
            </button>
          </li>
        </ul>
      </nav>

      <div class="site-footer__col">
        <h3 class="site-footer__col-title">Atendimento</h3>
        <ul class="site-footer__list">
          <li>
            <a
              class="site-footer__contact"
              :href="whatsappMainHref"
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle :size="16" :stroke-width="2" aria-hidden="true" />
              <span>WhatsApp {{ props.channels.whatsappDisplay }}</span>
            </a>
          </li>
          <li>
            <a class="site-footer__contact" :href="props.channels.phoneHref">
              <Phone :size="16" :stroke-width="2" aria-hidden="true" />
              <span>{{ props.channels.phone0800 }}</span>
            </a>
          </li>
          <li>
            <a class="site-footer__contact" :href="`mailto:${props.channels.email}`">
              <Mail :size="16" :stroke-width="2" aria-hidden="true" />
              <span>{{ props.channels.email }}</span>
            </a>
          </li>
        </ul>
      </div>
    </div>

    <div class="container site-footer__bottom">
      <div class="site-footer__copy">
        <span>© {{ props.brand.copyrightYear }} {{ props.brand.name }}</span>
      </div>

      <nav class="site-footer__legal" aria-label="Informações regulatórias e privacidade">
        <a
          href="https://www.gov.br/anatel/pt-br"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>Portal Anatel</span>
          <ArrowUpRight :size="13" :stroke-width="2" aria-hidden="true" />
        </a>
        <button type="button" @click="openLegalModal('contracts')">
          <FileText :size="13" :stroke-width="2" aria-hidden="true" />
          <span>Contratos SCM</span>
        </button>
        <button type="button" @click="openLegalModal('privacy')">
          <ShieldCheck :size="13" :stroke-width="2" aria-hidden="true" />
          <span>Privacidade e LGPD</span>
        </button>
      </nav>
    </div>

    <Teleport to="body">
      <Transition name="legal-fade">
        <div
          v-if="currentLegalDoc"
          class="legal-backdrop"
          @click.self="closeLegalModal"
        >
          <div
            class="legal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="legal-dialog-title"
          >
            <header class="legal-dialog__header">
              <h2 id="legal-dialog-title" class="legal-dialog__title">
                {{ currentLegalDoc.title }}
              </h2>
              <button
                type="button"
                class="btn btn--ghost btn--sm"
                aria-label="Fechar informações regulatórias"
                @click="closeLegalModal"
              >
                <X :size="20" :stroke-width="2" aria-hidden="true" />
              </button>
            </header>

            <div class="legal-dialog__body">
              <p v-for="(paragraph, idx) in currentLegalDoc.paragraphs" :key="idx">
                {{ paragraph }}
              </p>
            </div>

            <footer class="legal-dialog__footer">
              <button type="button" class="btn btn--ghost btn--sm" @click="closeLegalModal">
                Fechar
              </button>
              <a
                class="btn btn--navy btn--sm"
                :href="buildWhatsAppUrl(currentLegalDoc.whatsappPrompt)"
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle :size="16" :stroke-width="2" aria-hidden="true" />
                {{ currentLegalDoc.ctaText }}
              </a>
            </footer>
          </div>
        </div>
      </Transition>
    </Teleport>
  </footer>
</template>

<style scoped>
.site-footer {
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(circle at 12% 16%, rgba(21, 132, 232, 0.18) 0%, rgba(21, 132, 232, 0) 44%),
    radial-gradient(circle at 90% 90%, rgba(21, 132, 232, 0.14) 0%, rgba(21, 132, 232, 0) 48%),
    linear-gradient(165deg, #041984 0%, #020F53 58%, #010A3B 100%);
  color: var(--text-inverse);
  padding-top: clamp(40px, 4.5vw, 56px);
  padding-bottom: 68px;
}

.site-footer__top-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #1584E8 0%, #00D26A 52%, #ED6306 100%);
  z-index: 2;
}

.site-footer__brand-mark {
  position: absolute;
  right: -24px;
  bottom: -48px;
  width: clamp(220px, 24vw, 340px);
  height: auto;
  opacity: 0.055;
  pointer-events: none;
  user-select: none;
  z-index: 0;
}

.site-footer__grid {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(180px, 1.05fr) minmax(150px, 0.9fr) minmax(180px, 1fr) minmax(240px, 1.25fr);
  align-items: start;
  gap: clamp(24px, 3.2vw, 48px);
  padding-bottom: clamp(28px, 3.2vw, 40px);
  border-bottom: 1px solid var(--hairline-inverse);
}

.site-footer__brand-col {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-4);
}

.site-footer__lockup {
  display: inline-flex;
  align-items: center;
}

.site-footer__social {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.45rem 0.9rem;
  border-radius: var(--radius-pill);
  background-color: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(158, 208, 255, 0.2);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--text-inverse);
  transition:
    background-color var(--duration-fast) var(--ease-studio),
    border-color var(--duration-fast) var(--ease-studio),
    transform var(--duration-fast) var(--ease-studio);
}

.site-footer__social :deep(svg) {
  color: var(--brand-blue-soft);
  flex-shrink: 0;
  transition: transform var(--duration-fast) var(--ease-studio);
}

.site-footer__social:hover {
  background-color: rgba(21, 132, 232, 0.28);
  border-color: rgba(158, 208, 255, 0.44);
  transform: translateY(-1px);
}

.site-footer__social:hover :deep(svg:last-child) {
  transform: translate(2px, -2px);
}

.site-footer__wordmark {
  height: 46px;
  width: auto;
  display: block;
}

.site-footer__col {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.site-footer__col-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: var(--text-sm);
  font-weight: 700;
  line-height: var(--leading-sm);
  color: var(--brand-blue-soft);
}

.site-footer__list {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.site-footer__link,
.site-footer__contact {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: var(--text-sm);
  line-height: var(--leading-sm);
  font-weight: 500;
  color: var(--text-inverse-muted);
  text-align: left;
  transition:
    color var(--duration-fast) var(--ease-studio),
    transform var(--duration-fast) var(--ease-studio);
}

.site-footer__contact {
  font-weight: 600;
  color: var(--text-inverse);
  font-variant-numeric: tabular-nums;
}

.site-footer__link :deep(svg),
.site-footer__contact :deep(svg) {
  flex-shrink: 0;
  transition: transform var(--duration-fast) var(--ease-studio);
}

.site-footer__contact :deep(svg) {
  color: var(--brand-blue-soft);
}

.site-footer__link:hover,
.site-footer__contact:hover {
  color: var(--text-inverse);
  transform: translateX(3px);
}

.site-footer__link:hover :deep(svg) {
  transform: translate(2px, -2px);
}

.site-footer__contact:hover {
  color: var(--brand-blue-soft);
}

.site-footer__contact:hover :deep(svg) {
  transform: scale(1.1);
}

.site-footer__bottom {
  position: relative;
  z-index: 1;
  padding-top: var(--space-5);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  font-size: var(--text-sm);
  color: var(--text-inverse-subtle);
}

.site-footer__legal {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-5);
}

.site-footer__legal a,
.site-footer__legal button {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--text-inverse-muted);
  transition: color var(--duration-fast) var(--ease-studio);
}

.site-footer__legal a:hover,
.site-footer__legal button:hover {
  color: var(--text-inverse);
}

.legal-backdrop {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal-backdrop);
  background-color: var(--surface-overlay);
  backdrop-filter: blur(4px);
  display: grid;
  place-items: center;
  padding: var(--space-4);
}

.legal-dialog {
  width: min(100%, 540px);
  background-color: var(--surface-primary);
  color: var(--text-primary);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-modal);
  padding: var(--space-6) var(--space-8);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.legal-dialog__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.legal-dialog__title {
  font-size: var(--text-body);
  font-weight: 700;
  color: var(--brand-navy);
}

.legal-dialog__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.legal-dialog__body p {
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: var(--text-secondary);
}

.legal-dialog__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-3);
  padding-top: var(--space-4);
  border-top: 1px solid var(--hairline);
}

.legal-fade-enter-active,
.legal-fade-leave-active {
  transition: opacity var(--duration-normal) var(--ease-modal);
}

.legal-fade-enter-active .legal-dialog,
.legal-fade-leave-active .legal-dialog {
  transition: transform var(--duration-normal) var(--ease-modal);
}

.legal-fade-enter-from,
.legal-fade-leave-to {
  opacity: 0;
}

.legal-fade-enter-from .legal-dialog,
.legal-fade-leave-to .legal-dialog {
  transform: translateY(10px) scale(0.98);
}

@media (max-width: 960px) {
  .site-footer__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-6);
  }

  .site-footer__brand-col {
    grid-column: 1 / -1;
  }
}

@media (max-width: 600px) {
  .site-footer {
    padding-bottom: 84px;
  }

  .site-footer__grid {
    grid-template-columns: 1fr;
    gap: var(--space-5);
  }

  .site-footer__bottom {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-3);
  }

  .site-footer__legal {
    gap: var(--space-4);
  }

  .legal-dialog {
    padding: var(--space-6);
  }
}
</style>
