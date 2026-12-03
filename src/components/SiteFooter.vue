<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  FileText,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-vue-next'
import {
  BRAND_INFO,
  CHANNELS,
  NAV_LINKS,
  ORIGIN_STORY,
  buildWhatsAppUrl,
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
  originStory: {
    type: Object,
    default: () => ORIGIN_STORY,
  },
})

const emit = defineEmits(['open-assistant', 'open-b2b'])

const activeLegalTopic = ref(null)

const LEGAL_TOPICS = {
  contracts: {
    title: 'Contratos de prestação de serviço (SCM)',
    paragraphs: [
      'Nossos contratos seguem as regras da Anatel para internet fixa (Resolução nº 614/2013) e o Regulamento Geral de Direitos do Consumidor (Resolução nº 765/2023).',
      'Ao contratar, você recebe por e-mail um resumo com o plano, o preço, as condições de instalação e as regras do roteador emprestado (comodato). Tudo fica ligado ao número do seu pedido.',
      'Se você era cliente da NV7, Conect Mais, Conexão Link ou WVN Fibra, seus direitos de contrato continuam os mesmos.',
    ],
    whatsappPrompt: 'Olá! Gostaria de solicitar a cópia vigente do Contrato SCM da Toaí Telecom.',
    ctaText: 'Pedir meu contrato no WhatsApp',
  },
  privacy: {
    title: 'Política de privacidade e LGPD',
    paragraphs: [
      'Pedimos só os dados que precisamos para ver se a fibra chega no seu endereço, analisar seu cadastro, emitir a fatura e agendar a instalação (Lei nº 13.709/2018, a LGPD).',
      'Não vendemos seus dados para ninguém.',
      'Quer corrigir um dado ou tirar uma dúvida sobre privacidade? Fale com nosso atendimento pelos canais oficiais.',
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

const whatsappSupportHref = computed(() =>
  buildWhatsAppUrl('Olá! Preciso de suporte técnico para minha internet Toaí Telecom.')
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
    <!-- Marca d'água sutil proprietária -->
    <img
      src="/brand/symbol-smile-white.svg"
      alt=""
      aria-hidden="true"
      class="site-footer-v3__watermark"
    />

    <!-- Bloco de fechamento direto no H2 com apenas 1 botão primário .btn--cta -->
    <div class="container site-footer-v3__cta-band">
      <h2 class="site-footer-v3__cta-heading brand-smile brand-smile--inverse">Vamos ver se a fibra chega aí?</h2>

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
          Ou fale com um vendedor
        </a>
      </div>
    </div>

    <!-- Colunas Institucionais Enxutas (3 colunas respiradas) -->
    <div class="container site-footer-v3__grid">
      <div class="site-footer-v3__brand-col">
        <a
          href="#inicio"
          class="site-footer-v3__lockup"
          :aria-label="`${props.brand.name}: voltar ao início`"
        >
          <img
            src="/brand/logo-completa-white.svg"
            :alt="props.brand.name"
            width="148"
            height="50"
            class="site-footer-v3__wordmark"
            loading="lazy"
          />
        </a>

        <p class="site-footer-v3__manifesto">
          Provedor de fibra da Grande Vitória, com rede e equipe técnica próprias.
          {{ props.originStory?.brandsInline || 'Antes NV7, Conect Mais, Conexão Link e WVN Fibra. Agora, Toaí.' }}
        </p>
      </div>

      <nav class="site-footer-v3__col" aria-label="Atalhos do site">
        <h3 class="site-footer-v3__col-title">Atalhos</h3>
        <ul class="site-footer-v3__links">
          <li><a href="#planos">Planos</a></li>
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
        <h3 class="site-footer-v3__col-title">Fale com a gente</h3>
        <ul class="site-footer-v3__contacts">
          <li>
            <a
              class="site-footer-v3__contact"
              :href="whatsappMainHref"
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle :size="17" :stroke-width="2" aria-hidden="true" />
              <strong>WhatsApp {{ props.channels.whatsappDisplay }}</strong>
            </a>
          </li>
          <li>
            <a class="site-footer-v3__contact" :href="props.channels.phoneHref">
              <Phone :size="17" :stroke-width="2" aria-hidden="true" />
              <strong>{{ props.channels.phone0800 }}</strong>
            </a>
          </li>
          <li>
            <a class="site-footer-v3__contact" :href="`mailto:${props.channels.email}`">
              <Mail :size="17" :stroke-width="2" aria-hidden="true" />
              <strong>{{ props.channels.email }}</strong>
            </a>
          </li>
        </ul>
      </div>
    </div>

    <!-- Barra Regulatória e Copyright -->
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

    <!-- Modal Regulatório / LGPD -->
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
  background-color: var(--brand-navy-deep);
  color: var(--text-inverse);
  border-radius: var(--radius-arch-top);
  padding-top: clamp(56px, 6.5vw, 88px);
  /* 92px de respiro inferior acima do FAB WhatsApp */
  padding-bottom: 92px;
}

.site-footer-v3__watermark {
  position: absolute;
  right: -48px;
  bottom: -64px;
  width: clamp(320px, 36vw, 500px);
  height: auto;
  opacity: 0.04;
  pointer-events: none;
  user-select: none;
}

.site-footer-v3__cta-band {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-6);
  padding-bottom: clamp(40px, 5vw, 60px);
  border-bottom: 1px solid var(--hairline-inverse);
}

.site-footer-v3__cta-heading {
  font-size: var(--text-heading);
  line-height: var(--leading-heading);
  letter-spacing: var(--tracking-heading);
  color: var(--text-inverse);
}

.site-footer-v3__cta-actions {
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

/* Grid Institucional Enxuto (3 colunas) */
.site-footer-v3__grid {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(260px, 1.35fr) minmax(180px, 0.85fr) minmax(240px, 1fr);
  gap: clamp(32px, 4.5vw, 64px);
  padding-block: clamp(36px, 4.5vw, 52px);
  border-bottom: 1px solid var(--hairline-inverse);
}

.site-footer-v3__brand-col {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-5);
}

.site-footer-v3__lockup {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
}

.site-footer-v3__symbol {
  height: 40px;
  width: auto;
}

.site-footer-v3__wordmark {
  height: 46px;
  width: auto;
}

.site-footer-v3__manifesto {
  font-size: var(--text-sm);
  line-height: var(--leading-sm);
  color: var(--text-inverse-muted);
  max-width: 34ch;
}

.site-footer-v3__sinergia {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding-left: var(--space-3);
  border-left: 2px solid var(--brand-blue);
}

.site-footer-v3__sinergia-title {
  font-family: var(--font-display);
  font-size: var(--text-sm);
  font-weight: 700;
  color: var(--brand-blue-soft);
}

.site-footer-v3__sinergia-brands {
  font-size: var(--text-sm);
  line-height: var(--leading-sm);
  color: var(--text-inverse-subtle);
}

/* Colunas de Links em Sentence Case */
.site-footer-v3__col {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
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
  gap: 0.7rem;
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

/* Canais Oficiais */
.site-footer-v3__contacts {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.site-footer-v3__contact {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  color: var(--text-inverse-muted);
}

.site-footer-v3__contact svg {
  margin-top: 0.15rem;
  flex-shrink: 0;
  color: var(--brand-blue-soft);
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

.site-footer-v3__contact span {
  display: block;
  font-size: var(--text-sm);
  line-height: var(--leading-sm);
  color: var(--text-inverse-subtle);
}

.site-footer-v3__contact:hover strong {
  color: var(--brand-blue-soft);
}

.site-footer-v3__meta {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  font-size: var(--text-sm);
  line-height: var(--leading-sm);
  color: var(--text-inverse-subtle);
}

.site-footer-v3__meta svg {
  flex-shrink: 0;
  margin-top: 0.15rem;
  color: var(--brand-blue-soft);
}

/* Barra Inferior */
.site-footer-v3__bottom {
  position: relative;
  z-index: 1;
  padding-top: var(--space-6);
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

/* Modal Regulatório */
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
  .site-footer-v3 {
    border-radius: 32px 32px 0 0;
  }

  .site-footer-v3__cta-band .btn {
    width: 100%;
  }

  .site-footer-v3__grid {
    grid-template-columns: 1fr;
    gap: var(--space-8);
  }

  .legal-dialog {
    padding: var(--space-6);
  }
}
</style>
