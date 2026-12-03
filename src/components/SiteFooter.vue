<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import {
  ArrowRight,
  ArrowUpRight,
  FileText,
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
})

const emit = defineEmits(['open-assistant', 'open-b2b'])

const activeLegalTopic = ref(null)

const brandWordmarkSrc = computed(
  () => props.brand?.logos?.completaWhite || publicAsset('brand/logo-completa-white.svg')
)
const brandSymbolWhiteSrc = computed(() => publicAsset('brand/symbol-smile-white.svg'))
const smileArcSrc = computed(() => publicAsset('brand/smile-arc.svg'))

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

const whatsappSecondCopyHref = computed(() =>
  buildWhatsAppUrl('Olá! Gostaria de solicitar a 2ª via da minha fatura Toaí Telecom.')
)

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
  <footer id="contato" class="site-footer-v3">
    <span class="site-footer-v3__top-bar" aria-hidden="true"></span>

    <img
      :src="brandSymbolWhiteSrc"
      alt=""
      aria-hidden="true"
      width="205"
      height="230"
      class="site-footer-v3__brand-mark"
      loading="lazy"
    />

    <div class="container site-footer-v3__cta-wrap">
      <div class="site-footer-v3__cta-panel">
        <img
          :src="smileArcSrc"
          alt=""
          aria-hidden="true"
          width="160"
          height="58"
          class="site-footer-v3__cta-smile"
          loading="lazy"
        />

        <div class="site-footer-v3__cta-copy">
          <h2 class="site-footer-v3__cta-heading">Vamos ver se chegamos na sua rua?</h2>
          <p class="site-footer-v3__cta-sub">
            Consulte seu CEP em segundos e fale direto com a nossa equipe.
          </p>
        </div>

        <div class="site-footer-v3__cta-actions">
          <button
            type="button"
            class="btn btn--cta"
            @click="emit('open-assistant', { planId: '600' })"
          >
            Consultar meu CEP
            <ArrowRight :size="18" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
          </button>
          <a
            class="site-footer-v3__cta-alt"
            :href="whatsappMainHref"
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle :size="17" :stroke-width="2" aria-hidden="true" />
            Ou fale com um consultor
          </a>
        </div>
      </div>
    </div>

    <div class="container site-footer-v3__grid">
      <div class="site-footer-v3__brand-col">
        <a
          href="#inicio"
          class="site-footer-v3__lockup"
          :aria-label="`${props.brand.name}: voltar ao início`"
        >
          <img
            :src="brandWordmarkSrc"
            :alt="props.brand.name"
            width="148"
            height="50"
            class="site-footer-v3__wordmark"
            loading="lazy"
          />
        </a>

        <p class="site-footer-v3__manifesto">
          Internet fibra e atendimento local na Grande Vitória.
        </p>
      </div>

      <nav class="site-footer-v3__col" aria-label="Atalhos do site">
        <h3 class="site-footer-v3__col-title">Atalhos</h3>
        <ul class="site-footer-v3__links">
          <li><a href="#planos">Planos de fibra</a></li>
          <li><a href="#movel">Toaí Móvel</a></li>
          <li>
            <a :href="whatsappSecondCopyHref" target="_blank" rel="noopener noreferrer">
              {{ props.channels.subscriberPortalLabel }} e 2ª via
              <ArrowUpRight :size="14" :stroke-width="2" aria-hidden="true" />
            </a>
          </li>
          <li>
            <button
              type="button"
              class="site-footer-v3__btn-link"
              @click="emit('open-assistant', { resumeMode: true })"
            >
              Continuar meu pedido
            </button>
          </li>
          <li>
            <button
              type="button"
              class="site-footer-v3__btn-link"
              @click="emit('open-b2b', { subject: 'fibra-empresarial' })"
            >
              Para empresas
            </button>
          </li>
        </ul>
      </nav>

      <div class="site-footer-v3__col">
        <h3 class="site-footer-v3__col-title">Canais oficiais</h3>
        <ul class="site-footer-v3__contacts">
          <li>
            <a
              class="site-footer-v3__contact"
              :href="whatsappMainHref"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span class="site-footer-v3__contact-icon" aria-hidden="true">
                <MessageCircle :size="16" :stroke-width="2" />
              </span>
              <strong>WhatsApp {{ props.channels.whatsappDisplay }}</strong>
            </a>
          </li>
          <li>
            <a class="site-footer-v3__contact" :href="props.channels.phoneHref">
              <span class="site-footer-v3__contact-icon" aria-hidden="true">
                <Phone :size="16" :stroke-width="2" />
              </span>
              <strong>{{ props.channels.phone0800 }}</strong>
            </a>
          </li>
          <li>
            <a class="site-footer-v3__contact" :href="`mailto:${props.channels.email}`">
              <span class="site-footer-v3__contact-icon" aria-hidden="true">
                <Mail :size="16" :stroke-width="2" />
              </span>
              <strong>{{ props.channels.email }}</strong>
            </a>
          </li>
        </ul>
      </div>
    </div>

    <div class="container site-footer-v3__bottom">
      <div class="site-footer-v3__copy">
        <span>© {{ props.brand.copyrightYear }} {{ props.brand.name }} · {{ props.brand.region }}</span>
      </div>

      <nav class="site-footer-v3__legal" aria-label="Informações regulatórias e privacidade">
        <a
          href="https://www.gov.br/anatel/pt-br"
          target="_blank"
          rel="noopener noreferrer"
        >
          Portal Anatel
          <ArrowUpRight :size="13" :stroke-width="2" aria-hidden="true" />
        </a>
        <button type="button" @click="openLegalModal('contracts')">
          <FileText :size="13" :stroke-width="2" aria-hidden="true" />
          Contratos SCM
        </button>
        <button type="button" @click="openLegalModal('privacy')">
          <ShieldCheck :size="13" :stroke-width="2" aria-hidden="true" />
          Privacidade e LGPD
        </button>
      </nav>
    </div>

    <Teleport to="body">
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
    </Teleport>
  </footer>
</template>

<style scoped>
.site-footer-v3 {
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(circle at 12% 18%, rgba(21, 132, 232, 0.20) 0%, rgba(21, 132, 232, 0) 46%),
    radial-gradient(circle at 88% 82%, rgba(21, 132, 232, 0.14) 0%, rgba(21, 132, 232, 0) 48%),
    linear-gradient(165deg, #041984 0%, #020F53 56%, #010A3B 100%);
  color: var(--text-inverse);
  border-radius: 0;
  padding-top: clamp(38px, 4.4vw, 56px);
  padding-bottom: 72px;
}

.site-footer-v3__top-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #1584E8 0%, #00D26A 52%, #ED6306 100%);
  z-index: 2;
}

.site-footer-v3__brand-mark {
  position: absolute;
  right: -28px;
  bottom: -44px;
  width: clamp(280px, 30vw, 420px);
  height: auto;
  opacity: 0.06;
  pointer-events: none;
  user-select: none;
  z-index: 0;
}

.site-footer-v3__cta-wrap {
  position: relative;
  z-index: 1;
}

.site-footer-v3__cta-panel {
  position: relative;
  overflow: hidden;
  background-color: rgba(255, 255, 255, 0.055);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 24px;
  padding: clamp(24px, 3vw, 34px);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-5);
}

.site-footer-v3__cta-smile {
  position: absolute;
  right: -18px;
  bottom: -18px;
  width: 184px;
  height: auto;
  opacity: 0.16;
  pointer-events: none;
  user-select: none;
}

.site-footer-v3__cta-copy {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.site-footer-v3__cta-heading {
  margin: 0;
  font-size: var(--text-heading);
  line-height: var(--leading-heading);
  letter-spacing: var(--tracking-heading);
  color: var(--text-inverse);
}

.site-footer-v3__cta-sub {
  margin: 0;
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: var(--text-inverse-muted);
}

.site-footer-v3__cta-actions {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3) var(--space-5);
}

.site-footer-v3__cta-alt {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 44px;
  font-size: var(--text-body);
  font-weight: 600;
  color: var(--text-inverse);
  text-decoration: underline;
  text-decoration-color: rgba(255, 255, 255, 0.4);
  text-underline-offset: 4px;
}

.site-footer-v3__grid {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(260px, 1.35fr) minmax(180px, 0.85fr) minmax(240px, 1fr);
  gap: clamp(24px, 3.5vw, 48px);
  padding-block: clamp(28px, 3.2vw, 38px);
  border-bottom: 1px solid var(--hairline-inverse);
}

.site-footer-v3__brand-col {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-3);
}

.site-footer-v3__lockup {
  display: inline-flex;
  align-items: center;
}

.site-footer-v3__wordmark {
  height: 44px;
  width: auto;
}

.site-footer-v3__manifesto {
  font-size: var(--text-sm);
  line-height: var(--leading-sm);
  color: var(--text-inverse-muted);
  max-width: 36ch;
}

.site-footer-v3__col {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.site-footer-v3__col-title {
  font-family: var(--font-display);
  font-size: var(--text-sm);
  font-weight: 700;
  line-height: var(--leading-sm);
  color: var(--brand-blue-soft);
}

.site-footer-v3__links {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.site-footer-v3__links a,
.site-footer-v3__btn-link {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: var(--text-sm);
  line-height: var(--leading-sm);
  font-weight: 500;
  color: var(--text-inverse-muted);
  text-align: left;
  transition: color var(--duration-fast) var(--ease-studio);
}

.site-footer-v3__links a:hover,
.site-footer-v3__btn-link:hover {
  color: var(--text-inverse);
}

.site-footer-v3__contacts {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.site-footer-v3__contact {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  color: var(--text-inverse-muted);
}

.site-footer-v3__contact-icon {
  width: 34px;
  height: 34px;
  border-radius: var(--radius-pill);
  background-color: rgba(21, 132, 232, 0.18);
  border: 1px solid rgba(158, 208, 255, 0.22);
  color: var(--brand-blue-soft);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition:
    background-color var(--duration-fast) var(--ease-studio),
    border-color var(--duration-fast) var(--ease-studio),
    color var(--duration-fast) var(--ease-studio);
}

.site-footer-v3__contact:hover .site-footer-v3__contact-icon {
  background-color: rgba(21, 132, 232, 0.32);
  border-color: rgba(158, 208, 255, 0.42);
  color: var(--text-inverse);
}

.site-footer-v3__contact strong {
  display: block;
  font-size: var(--text-sm);
  line-height: var(--leading-sm);
  font-weight: 600;
  color: var(--text-inverse);
  font-variant-numeric: tabular-nums;
  transition: color var(--duration-fast) var(--ease-studio);
}

.site-footer-v3__contact:hover strong {
  color: var(--brand-blue-soft);
}

.site-footer-v3__bottom {
  position: relative;
  z-index: 1;
  padding-top: var(--space-4);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  font-size: var(--text-sm);
  color: var(--text-inverse-subtle);
}

.site-footer-v3__legal {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-5);
}

.site-footer-v3__legal a,
.site-footer-v3__legal button {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--text-inverse-muted);
  transition: color var(--duration-fast) var(--ease-studio);
}

.site-footer-v3__legal a:hover,
.site-footer-v3__legal button:hover {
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

@media (max-width: 1024px) {
  .site-footer-v3__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .site-footer-v3__cta-panel .btn {
    width: 100%;
  }

  .site-footer-v3__grid {
    grid-template-columns: 1fr;
    gap: var(--space-5);
  }

  .legal-dialog {
    padding: var(--space-6);
  }
}
</style>
