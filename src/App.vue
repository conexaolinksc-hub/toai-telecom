<script setup>
import { computed, ref } from 'vue'
import { MessageCircle } from 'lucide-vue-next'

import SiteHeader from './components/SiteHeader.vue'
import HeroSection from './components/HeroSection.vue'
import FoundersStrip from './components/FoundersStrip.vue'
import PlansSection from './components/PlansSection.vue'
import ServiceConstellation from './components/ServiceConstellation.vue'
import SupportSection from './components/SupportSection.vue'
import BusinessSection from './components/BusinessSection.vue'
import FaqSection from './components/FaqSection.vue'
import SiteFooter from './components/SiteFooter.vue'
import SubscriptionAssistant from './components/SubscriptionAssistant.vue'
import B2bModal from './components/B2bModal.vue'

import {
  ADHESION_WORKFLOW_CONFIG,
  BRAND_INFO,
  BUSINESS_PLANS,
  BUSINESS_SOLUTIONS,
  CHANNELS,
  CONSTELLATION_CARDS,
  FAQ_ITEMS,
  NAV_LINKS,
  ORIGIN_STORY,
  RESIDENTIAL_PLANS,
  SUPPORT_CENTER,
  buildWhatsAppUrl,
  formatCep,
} from './data/siteData.js'

/* --------------------------------------------------------------------------
   ESTADO REATIVO COMPARTILHADO ENTRE TODA A EXPERIÊNCIA
   -------------------------------------------------------------------------- */
const assistantOpen = ref(false)
const selectedPlanId = ref('600')
const prefilledCep = ref('')
const initialResumeMode = ref(false)

const b2bModalOpen = ref(false)
const b2bInitialSubject = ref('projeto-corporativo')

const featuredPlan = computed(
  () => RESIDENTIAL_PLANS.find((plan) => plan.featured) || RESIDENTIAL_PLANS[2]
)

const whatsappFloatingHref = computed(() =>
  buildWhatsAppUrl('Olá! Vim pelo site da Toaí Telecom e gostaria de atendimento.')
)

/**
 * Abre o wizard de Assinatura Assistida preservando plano, CEP digitado ou modo retomada.
 * Aceita objeto { planId, cep, resumeMode }, string direta ('100'|'300'|'600') ou vazio.
 */
function handleOpenAssistant(payload) {
  if (typeof payload === 'string' && payload.trim()) {
    selectedPlanId.value = payload.trim()
    initialResumeMode.value = false
  } else if (payload && typeof payload === 'object') {
    if (payload.planId) {
      selectedPlanId.value = String(payload.planId)
    }
    if (typeof payload.cep === 'string') {
      prefilledCep.value = formatCep(payload.cep)
    }
    initialResumeMode.value = Boolean(payload.resumeMode)
  } else {
    initialResumeMode.value = false
  }

  b2bModalOpen.value = false
  assistantOpen.value = true
}

function handleCloseAssistant() {
  assistantOpen.value = false
  initialResumeMode.value = false
}

function handleSelectPlan(planId) {
  if (planId) {
    selectedPlanId.value = String(planId)
  }
}

/**
 * Abre o modal consultivo B2B / Eventos (jamais mistura com checkout CPF residencial).
 * Aceita objeto { subject } ou string direta ('link-dedicado' | 'eventos' | etc.).
 */
function handleOpenB2b(payload) {
  if (typeof payload === 'string' && payload.trim()) {
    b2bInitialSubject.value = payload.trim()
  } else if (payload && typeof payload === 'object' && payload.subject) {
    b2bInitialSubject.value = String(payload.subject)
  } else {
    b2bInitialSubject.value = 'projeto-corporativo'
  }

  assistantOpen.value = false
  b2bModalOpen.value = true
}

function handleCloseB2b() {
  b2bModalOpen.value = false
}
</script>

<template>
  <div class="app-shell">
    <a class="skip-link" href="#conteudo-principal">Pular para o conteúdo principal</a>

    <SiteHeader
      :nav-links="NAV_LINKS"
      :channels="CHANNELS"
      @open-assistant="handleOpenAssistant"
      @open-b2b="handleOpenB2b"
    />

    <main id="conteudo-principal">
      <!-- 1. Primeira Dobra: Promessa direta + Consulta imediata de CEP + Oferta Âncora -->
      <HeroSection
        :featured-plan="featuredPlan"
        :initial-cep="prefilledCep"
        @open-assistant="handleOpenAssistant"
      />

      <!-- 1b. Faixa das 4 marcas que formaram a Toaí (logo abaixo da primeira dobra) -->
      <FoundersStrip :origin-story="ORIGIN_STORY" />

      <!-- 2. Prioridade Comercial: Vitrine comparável lado a lado dos 3 planos residenciais -->
      <PlansSection
        :plans="RESIDENTIAL_PLANS"
        :business-plans="BUSINESS_PLANS"
        :selected-plan-id="selectedPlanId"
        @select-plan="handleSelectPlan"
        @open-assistant="handleOpenAssistant"
        @open-b2b="handleOpenB2b"
      />

      <!-- 3. Ecossistema de Soluções & União 04 -> 01 (NV7 · Conect Mais · Conexão Link · WVN Fibra) -->
      <ServiceConstellation
        :cards="CONSTELLATION_CARDS"
        :origin-story="ORIGIN_STORY"
        @open-assistant="handleOpenAssistant"
        @open-b2b="handleOpenB2b"
      />

      <!-- 4. Autoridade Operacional & Atendimento Humano Real (Foto Central Toaí + KPIs 96% / 02:18) -->
      <SupportSection
        :support="SUPPORT_CENTER"
        :channels="CHANNELS"
        @open-assistant="handleOpenAssistant"
      />

      <!-- 5. Soluções Corporativas, Link Dedicado e Eventos (Fluxo B2B separado) -->
      <BusinessSection
        :solutions="BUSINESS_SOLUTIONS"
        :channels="CHANNELS"
        @open-b2b="handleOpenB2b"
      />

      <!-- 6. Perguntas Frequentes (Acordeão enxuto com 1ª aberta) -->
      <FaqSection
        :items="FAQ_ITEMS"
        :channels="CHANNELS"
        @open-assistant="handleOpenAssistant"
        @open-b2b="handleOpenB2b"
      />
    </main>

    <!-- 7. Rodapé Institucional Escuro com Logo Negativa Vetorial e Canais Reais -->
    <SiteFooter
      :brand="BRAND_INFO"
      :channels="CHANNELS"
      :nav-links="NAV_LINKS"
      :origin-story="ORIGIN_STORY"
      @open-assistant="handleOpenAssistant"
      @open-b2b="handleOpenB2b"
    />

    <!-- Modal Residencial: Assinatura Assistida (5 Etapas + Workflow IXC/SCPC/Protocolo TOAI) -->
    <SubscriptionAssistant
      :open="assistantOpen"
      :selected-plan-id="selectedPlanId"
      :prefilled-cep="prefilledCep"
      :initial-resume-mode="initialResumeMode"
      :plans="RESIDENTIAL_PLANS"
      :channels="CHANNELS"
      :workflow-config="ADHESION_WORKFLOW_CONFIG"
      @close="handleCloseAssistant"
      @update:open="(val) => (assistantOpen = val)"
      @update:selected-plan-id="handleSelectPlan"
      @update:prefilled-cep="(cep) => (prefilledCep = formatCep(cep))"
      @open-b2b="handleOpenB2b"
    />

    <!-- Modal Consultivo Empresarial & Eventos -->
    <B2bModal
      :open="b2bModalOpen"
      :initial-subject="b2bInitialSubject"
      :solutions="BUSINESS_SOLUTIONS"
      :channels="CHANNELS"
      @close="handleCloseB2b"
      @update:open="(val) => (b2bModalOpen = val)"
    />

    <!-- Botão Flutuante Discreto de WhatsApp (oculto quando há modal aberto para não obstruir CTAs mobile) -->
    <a
      v-show="!assistantOpen && !b2bModalOpen"
      class="whatsapp-fab"
      :href="whatsappFloatingHref"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar com a Toaí Telecom pelo WhatsApp"
    >
      <MessageCircle :size="22" :stroke-width="2" aria-hidden="true" />
      <span class="whatsapp-fab__label">WhatsApp</span>
    </a>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  background-color: var(--surface-primary);
}

main {
  flex: 1;
}

.whatsapp-fab {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: var(--z-fab);
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 48px;
  padding: 0 16px;
  border-radius: var(--radius-pill);
  background-color: var(--channel-whatsapp);
  color: var(--text-inverse);
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: 700;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.16);
  transition:
    background-color var(--duration-fast) ease,
    transform var(--duration-fast) ease,
    box-shadow var(--duration-fast) ease;
}

.whatsapp-fab:hover {
  background-color: var(--channel-whatsapp-hover);
  transform: translateY(-2px);
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.22);
}

@media (max-width: 640px) {
  .whatsapp-fab {
    right: 16px;
    bottom: 16px;
    width: 52px;
    height: 52px;
    padding: 0;
    justify-content: center;
  }

  .whatsapp-fab__label {
    display: none;
  }
}
</style>
