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
    eyebrow: 'TRANSPARÊNCIA REGULATÓRIA · SCM',
    title: 'Contratos de Prestação de Serviço',
    paragraphs: [
      'Os serviços de comunicação multimídia (SCM) da Toaí Telecom seguem integralmente a regulamentação da Anatel (Resolução nº 614/2013 e Regulamento Geral de Direitos do Consumidor — RGC).',
      'No momento da contratação online ou assistida, o titular recebe o resumo auditável da oferta, condições de instalação, comodato do equipamento Wi-Fi e termos contratuais vinculados ao seu Protocolo TOAI.',
      'Assinantes oriundos das marcas unificadas (NV7, Conect Mais, Conexão Link e WVN Fibra) permanecem com seus direitos contratuais preservados e atendimento centralizado.',
    ],
    whatsappPrompt: 'Olá! Gostaria de solicitar a cópia vigente do Contrato SCM da Toaí Telecom.',
    ctaText: 'Solicitar contrato no WhatsApp',
  },
  privacy: {
    eyebrow: 'PROTEÇÃO DE DADOS · LGPD',
    title: 'Política de Privacidade e LGPD',
    paragraphs: [
      'A Toaí Telecom coleta apenas os dados estritamente necessários para consulta de viabilidade técnica de endereço, análise cadastral, faturamento e abertura de ordem de serviço (Lei nº 13.709/2018 — LGPD).',
      'Seus dados pessoais não são comercializados com terceiros e trafegam vinculados exclusivamente ao seu Protocolo TOAI para atendimento e execução do contrato.',
      'Você pode solicitar confirmação de tratamento, atualização cadastral ou esclarecimentos sobre privacidade diretamente pelos nossos canais oficiais.',
    ],
    whatsappPrompt: 'Olá! Gostaria de atendimento sobre Privacidade e Proteção de Dados (LGPD) na Toaí Telecom.',
    ctaText: 'Falar com atendimento LGPD',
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
  <footer id="contato" class="site-footer-v2">
    <!-- Marca d'Água Gigante Sutil Proprietária (Método Aventa / Açosul) -->
    <img
      src="/brand/symbol-smile-white.svg"
      alt=""
      aria-hidden="true"
      class="site-footer-v2__watermark"
    />

    <!-- Faixa Superior Enxuta de Conversão (Apenas 1 .btn--cta laranja + 1 pill secundária) -->
    <div class="container site-footer-v2__cta-band">
      <div class="site-footer-v2__cta-copy">
        <span class="eyebrow eyebrow--inverse">COMECE PELO SEU ENDEREÇO</span>
        <h2 class="heading-editorial site-footer-v2__cta-heading">
          Leve a fibra <strong>toaí</strong> até você.
        </h2>
      </div>

      <div class="site-footer-v2__cta-actions">
        <button
          type="button"
          class="btn btn--cta"
          @click="emit('open-assistant', { planId: '600' })"
        >
          Consultar cobertura
          <ArrowRight :size="18" :stroke-width="2" class="btn__arrow" aria-hidden="true" />
        </button>

        <button
          type="button"
          class="btn btn--outline-inverse"
          @click="emit('open-b2b', { subject: 'projeto-corporativo' })"
        >
          Atendimento B2B
        </button>
      </div>
    </div>

    <!-- Grid Institucional Principal -->
    <div class="container site-footer-v2__grid">
      <!-- Coluna 1: Assinatura Limpa Símbolo + Wordmark + Sinergia 04 -> 01 -->
      <div class="site-footer-v2__brand-col">
        <a
          href="#inicio"
          class="site-footer-v2__brand-lockup"
          :aria-label="`${props.brand.name} — voltar ao início`"
        >
          <img
            src="/brand/symbol-smile-white.svg"
            alt=""
            aria-hidden="true"
            width="38"
            height="43"
            class="site-footer-v2__symbol"
            loading="lazy"
          />
          <img
            src="/brand/logo-wordmark-white.svg"
            :alt="props.brand.name"
            width="126"
            height="49"
            class="site-footer-v2__wordmark"
            loading="lazy"
          />
        </a>

        <p class="site-footer-v2__manifesto">
          {{ props.brand.manifesto }} Fibra óptica própria na Grande Vitória e região.
        </p>

        <div class="site-footer-v2__sinergia">
          <span class="site-footer-v2__sinergia-label">
            {{ props.originStory?.conceptTitle || 'Sinergia: 04 → 01' }}
          </span>
          <span class="site-footer-v2__sinergia-brands">
            {{ props.originStory?.brandsInline || 'NV7 · Conect Mais · Conexão Link · WVN Fibra' }}
          </span>
        </div>
      </div>

      <!-- Coluna 2: Navegação -->
      <nav class="site-footer-v2__col" aria-label="Navegação do site">
        <h3 class="site-footer-v2__col-title">Navegação</h3>
        <ul class="site-footer-v2__links">
          <li><a href="#inicio">Início</a></li>
          <li v-for="link in props.navLinks" :key="link.id">
            <a :href="link.href">{{ link.label }}</a>
          </li>
        </ul>
      </nav>

      <!-- Coluna 3: Área do Cliente & Empresas -->
      <div class="site-footer-v2__col">
        <h3 class="site-footer-v2__col-title">Cliente &amp; PJ</h3>
        <ul class="site-footer-v2__links">
          <li>
            <a :href="whatsappSecondCopyHref" target="_blank" rel="noopener noreferrer">
              {{ props.channels.subscriberPortalLabel }} · 2ª via
              <ArrowUpRight :size="14" :stroke-width="2" aria-hidden="true" />
            </a>
          </li>
          <li>
            <button
              type="button"
              class="site-footer-v2__btn-link"
              @click="emit('open-assistant', { resumeMode: true })"
            >
              Retomar pedido (Protocolo TOAI)
            </button>
          </li>
          <li>
            <a :href="whatsappSupportHref" target="_blank" rel="noopener noreferrer">
              Suporte técnico 24h
              <ArrowUpRight :size="14" :stroke-width="2" aria-hidden="true" />
            </a>
          </li>
          <li>
            <button
              type="button"
              class="site-footer-v2__btn-link"
              @click="emit('open-b2b', { subject: 'link-dedicado' })"
            >
              Link Dedicado &amp; Planos CNPJ
            </button>
          </li>
          <li>
            <button
              type="button"
              class="site-footer-v2__btn-link"
              @click="emit('open-b2b', { subject: 'eventos' })"
            >
              Conectividade para Eventos
            </button>
          </li>
        </ul>
      </div>

      <!-- Coluna 4: Canais Oficiais -->
      <div class="site-footer-v2__col">
        <h3 class="site-footer-v2__col-title">Canais Oficiais</h3>
        <ul class="site-footer-v2__contacts">
          <li>
            <a
              class="site-footer-v2__contact"
              :href="whatsappMainHref"
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle :size="17" :stroke-width="2" aria-hidden="true" />
              <div>
                <strong>WhatsApp {{ props.channels.whatsappDisplay }}</strong>
                <span>Vendas, 2ª via e relacionamento</span>
              </div>
            </a>
          </li>
          <li>
            <a class="site-footer-v2__contact" :href="props.channels.phoneHref">
              <Phone :size="17" :stroke-width="2" aria-hidden="true" />
              <div>
                <strong>{{ props.channels.phone0800 }}</strong>
                <span>Central telefônica gratuita</span>
              </div>
            </a>
          </li>
          <li>
            <a class="site-footer-v2__contact" :href="`mailto:${props.channels.email}`">
              <Mail :size="17" :stroke-width="2" aria-hidden="true" />
              <div>
                <strong>{{ props.channels.email }}</strong>
                <span>PJ: {{ props.channels.emailB2b }}</span>
              </div>
            </a>
          </li>
          <li class="site-footer-v2__meta">
            <Clock :size="15" :stroke-width="2" aria-hidden="true" />
            <span>{{ props.channels.serviceHours }}</span>
          </li>
          <li class="site-footer-v2__meta">
            <MapPin :size="15" :stroke-width="2" aria-hidden="true" />
            <span>{{ props.brand.region }}</span>
          </li>
        </ul>
      </div>
    </div>

    <!-- Barra Regulatória e Copyright -->
    <div class="container site-footer-v2__bottom">
      <div class="site-footer-v2__copy">
        <span>© {{ props.brand.copyrightYear }} {{ props.brand.name }} · {{ props.brand.legalName }}</span>
      </div>

      <nav class="site-footer-v2__legal" aria-label="Informações regulatórias e privacidade">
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
            <div>
              <span class="eyebrow">{{ currentLegalDoc.eyebrow }}</span>
              <h2 id="legal-dialog-title" class="legal-dialog__title">
                {{ currentLegalDoc.title }}
              </h2>
            </div>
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
.site-footer-v2 {
  position: relative;
  overflow: hidden;
  background-color: var(--brand-navy-deep);
  color: var(--text-inverse);
  border-radius: var(--radius-arch-top);
  padding-top: clamp(56px, 6.5vw, 88px);
  /* 92px de respiro inferior para zero sobreposição com o FAB WhatsApp */
  padding-bottom: 92px;
}

/* Marca d'Água Gigante Sutil (/brand/symbol-smile-white.svg) */
.site-footer-v2__watermark {
  position: absolute;
  right: -48px;
  bottom: -64px;
  width: clamp(320px, 36vw, 520px);
  height: auto;
  opacity: 0.04;
  pointer-events: none;
  user-select: none;
}

/* Faixa Superior Enxuta de Conversão */
.site-footer-v2__cta-band {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-6);
  padding-bottom: clamp(40px, 5vw, 60px);
  border-bottom: 1px solid var(--hairline-inverse);
}

.site-footer-v2__cta-copy {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.site-footer-v2__cta-heading {
  color: var(--text-inverse);
  font-size: clamp(1.85rem, 3.2vw, 2.75rem);
  line-height: 1.1;
}

.site-footer-v2__cta-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
}

/* Grid Principal */
.site-footer-v2__grid {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(250px, 1.3fr) repeat(2, minmax(160px, 0.85fr)) minmax(240px, 1.15fr);
  gap: clamp(32px, 4vw, 52px);
  padding-block: clamp(44px, 5vw, 64px);
  border-bottom: 1px solid var(--hairline-inverse);
}

.site-footer-v2__brand-col {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-5);
}

.site-footer-v2__brand-lockup {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
}

.site-footer-v2__symbol {
  height: 40px;
  width: auto;
}

.site-footer-v2__wordmark {
  height: 36px;
  width: auto;
}

.site-footer-v2__manifesto {
  font-size: var(--text-sm);
  line-height: var(--leading-normal);
  color: var(--text-inverse-muted);
  max-width: 32ch;
}

.site-footer-v2__sinergia {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding-left: var(--space-3);
  border-left: 2px solid var(--brand-blue);
}

.site-footer-v2__sinergia-label {
  font-family: var(--font-display);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--brand-blue-soft);
}

.site-footer-v2__sinergia-brands {
  font-size: var(--text-xs);
  font-weight: 500;
  color: var(--text-inverse-muted);
}

/* Colunas de Links */
.site-footer-v2__col {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.site-footer-v2__col-title {
  font-family: var(--font-display);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: var(--tracking-eyebrow);
  text-transform: uppercase;
  color: var(--brand-blue-soft);
}

.site-footer-v2__links {
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}

.site-footer-v2__links a,
.site-footer-v2__btn-link {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--text-inverse-muted);
  text-align: left;
  transition: color var(--duration-fast) ease;
}

.site-footer-v2__links a:hover,
.site-footer-v2__btn-link:hover {
  color: var(--text-inverse);
}

/* Contatos */
.site-footer-v2__contacts {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.site-footer-v2__contact {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  color: var(--text-inverse-muted);
}

.site-footer-v2__contact svg {
  margin-top: 0.15rem;
  flex-shrink: 0;
  color: var(--brand-blue-soft);
}

.site-footer-v2__contact strong {
  display: block;
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--text-inverse);
  line-height: 1.3;
  transition: color var(--duration-fast) ease;
}

.site-footer-v2__contact span {
  display: block;
  font-size: var(--text-xs);
  color: var(--text-inverse-subtle);
  line-height: 1.35;
}

.site-footer-v2__contact:hover strong {
  color: var(--brand-blue-soft);
}

.site-footer-v2__meta {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  font-size: var(--text-xs);
  color: var(--text-inverse-subtle);
  line-height: 1.4;
}

.site-footer-v2__meta svg {
  flex-shrink: 0;
  margin-top: 0.1rem;
  color: var(--brand-blue-soft);
}

/* Barra Inferior */
.site-footer-v2__bottom {
  position: relative;
  z-index: 1;
  padding-top: var(--space-6);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  font-size: var(--text-xs);
  color: var(--text-inverse-subtle);
}

.site-footer-v2__legal {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-5);
}

.site-footer-v2__legal a,
.site-footer-v2__legal button {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--text-inverse-muted);
  transition: color var(--duration-fast) ease;
}

.site-footer-v2__legal a:hover,
.site-footer-v2__legal button:hover {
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
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
}

.legal-dialog__title {
  margin-top: 0.25rem;
  font-size: var(--text-xl);
  font-weight: 700;
  color: var(--brand-navy);
}

.legal-dialog__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.legal-dialog__body p {
  font-size: var(--text-sm);
  line-height: var(--leading-relaxed);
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
  .site-footer-v2__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .site-footer-v2 {
    border-radius: 32px 32px 0 0;
  }

  .site-footer-v2__cta-actions {
    width: 100%;
    flex-direction: column;
  }

  .site-footer-v2__cta-actions .btn {
    width: 100%;
  }

  .site-footer-v2__grid {
    grid-template-columns: 1fr;
    gap: var(--space-8);
  }

  .legal-dialog {
    padding: var(--space-6);
  }
}
</style>
