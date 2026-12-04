<script setup>
import { computed, ref } from 'vue'
import { usePageRoute } from './composables/usePageRoute.js'

import SiteHeader from './components/SiteHeader.vue'
import HeroSection from './components/HeroSection.vue'
import PlansSection from './components/PlansSection.vue'
import ServiceConstellation from './components/ServiceConstellation.vue'
import SupportSection from './components/SupportSection.vue'
import BusinessSection from './components/BusinessSection.vue'
import BlogTechTipsSection from './components/BlogTechTipsSection.vue'
import ClientAreaPage from './components/ClientAreaPage.vue'
import SiteFooter from './components/SiteFooter.vue'
import SubscriptionAssistant from './components/SubscriptionAssistant.vue'
import B2bModal from './components/B2bModal.vue'
import WhatsAppConfirmModal from './components/WhatsAppConfirmModal.vue'

import {
  ADHESION_WORKFLOW_CONFIG,
  BLOG_TECH_TIPS,
  BRAND_INFO,
  BUSINESS_PLANS,
  BUSINESS_SOLUTIONS,
  CHANNELS,
  FAQ_ITEMS,
  NAV_LINKS,
  RESIDENTIAL_PLANS,
  SUPPORT_CENTER,
  buildWhatsAppUrl,
  formatCep,
} from './data/siteData.js'

const { currentPage, navigateToClientArea, navigateToHome } = usePageRoute()

const assistantOpen = ref(false)
const selectedPlanId = ref('600')
const prefilledCep = ref('')
const initialResumeMode = ref(false)

const b2bModalOpen = ref(false)
const b2bInitialSubject = ref('projeto-corporativo')
const whatsappModalOpen = ref(false)

const featuredPlan = computed(
  () => RESIDENTIAL_PLANS.find((plan) => plan.featured) || RESIDENTIAL_PLANS[2]
)

const whatsappFloatingHref = computed(() =>
  buildWhatsAppUrl('Olá! Vim pelo site da Toaí Telecom e gostaria de atendimento.')
)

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
  whatsappModalOpen.value = false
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

function handleOpenB2b(payload) {
  if (typeof payload === 'string' && payload.trim()) {
    b2bInitialSubject.value = payload.trim()
  } else if (payload && typeof payload === 'object' && payload.subject) {
    b2bInitialSubject.value = String(payload.subject)
  } else {
    b2bInitialSubject.value = 'projeto-corporativo'
  }

  assistantOpen.value = false
  whatsappModalOpen.value = false
  b2bModalOpen.value = true
}

function handleCloseB2b() {
  b2bModalOpen.value = false
}

function handleOpenWhatsappModal() {
  assistantOpen.value = false
  b2bModalOpen.value = false
  whatsappModalOpen.value = true
}

function handleCloseWhatsappModal() {
  whatsappModalOpen.value = false
}
</script>

<template>
  <div class="app-shell">
    <a class="skip-link" href="#conteudo-principal">Pular para o conteúdo principal</a>

    <SiteHeader
      :nav-links="NAV_LINKS"
      :channels="CHANNELS"
      :current-page="currentPage"
      @navigate-home="navigateToHome"
      @navigate-client-area="navigateToClientArea"
      @open-assistant="handleOpenAssistant"
      @open-b2b="handleOpenB2b"
    />

    <main id="conteudo-principal">
      <Transition name="page-fade" mode="out-in">
        <div v-if="currentPage === 'home'" key="home" class="page-view">
          <HeroSection
            :featured-plan="featuredPlan"
            :initial-cep="prefilledCep"
            @open-assistant="handleOpenAssistant"
          />

          <PlansSection
            :plans="RESIDENTIAL_PLANS"
            :business-plans="BUSINESS_PLANS"
            :selected-plan-id="selectedPlanId"
            @select-plan="handleSelectPlan"
            @open-assistant="handleOpenAssistant"
            @open-b2b="handleOpenB2b"
          />

          <ServiceConstellation
            :channels="CHANNELS"
            @open-assistant="handleOpenAssistant"
            @open-b2b="handleOpenB2b"
          />

          <SupportSection
            :support="SUPPORT_CENTER"
            :channels="CHANNELS"
            @open-assistant="handleOpenAssistant"
          />

          <BusinessSection
            :solutions="BUSINESS_SOLUTIONS"
            :channels="CHANNELS"
            @open-b2b="handleOpenB2b"
          />

          <BlogTechTipsSection :posts="BLOG_TECH_TIPS" />
        </div>

        <ClientAreaPage
          v-else
          key="client-area"
          :faq-items="FAQ_ITEMS"
          :blog-posts="BLOG_TECH_TIPS"
          :channels="CHANNELS"
          @navigate-home="navigateToHome"
          @open-assistant="handleOpenAssistant"
        />
      </Transition>
    </main>

    <SiteFooter
      :brand="BRAND_INFO"
      :channels="CHANNELS"
      :nav-links="NAV_LINKS"
      :current-page="currentPage"
      @navigate-home="navigateToHome"
      @navigate-client-area="navigateToClientArea"
      @open-assistant="handleOpenAssistant"
      @open-b2b="handleOpenB2b"
    />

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

    <B2bModal
      :open="b2bModalOpen"
      :initial-subject="b2bInitialSubject"
      :solutions="BUSINESS_SOLUTIONS"
      :channels="CHANNELS"
      @close="handleCloseB2b"
      @update:open="(val) => (b2bModalOpen = val)"
    />

    <WhatsAppConfirmModal
      :open="whatsappModalOpen"
      :href="whatsappFloatingHref"
      :channels="CHANNELS"
      @close="handleCloseWhatsappModal"
      @update:open="(val) => (whatsappModalOpen = val)"
    />

    <Transition name="fab-pop">
      <button
        v-show="!assistantOpen && !b2bModalOpen && !whatsappModalOpen"
        type="button"
        class="whatsapp-fab"
        aria-label="Falar com a Toaí Telecom pelo WhatsApp"
        @click="handleOpenWhatsappModal"
      >
        <span class="whatsapp-fab__icon" aria-hidden="true">
          <svg
            width="22"
            height="22"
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
      </button>
    </Transition>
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

.page-fade-enter-active,
.page-fade-leave-active {
  transition: opacity 180ms var(--ease-studio);
}

.page-fade-enter-from,
.page-fade-leave-to {
  opacity: 0;
}

.whatsapp-fab {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: var(--z-fab);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 58px;
  height: 58px;
  padding: 0;
  border-radius: var(--radius-pill);
  background: linear-gradient(135deg, #041984 0%, #020F53 100%);
  border: 1.5px solid rgba(158, 208, 255, 0.28);
  color: var(--text-inverse);
  box-shadow: 0 12px 30px rgba(2, 15, 83, 0.28);
  transition:
    transform var(--duration-fast) var(--ease-studio),
    box-shadow var(--duration-fast) var(--ease-studio),
    border-color var(--duration-fast) var(--ease-studio);
}

.whatsapp-fab__icon {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-pill);
  background-color: #16A34A;
  color: var(--text-inverse);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition:
    background-color var(--duration-fast) var(--ease-studio),
    transform var(--duration-normal) var(--ease-studio),
    box-shadow var(--duration-normal) var(--ease-studio);
}

.whatsapp-fab:hover {
  transform: translateY(-3px);
  border-color: rgba(158, 208, 255, 0.52);
  box-shadow: 0 16px 36px rgba(2, 15, 83, 0.36);
}

.whatsapp-fab:hover .whatsapp-fab__icon {
  background-color: #22C55E;
  transform: scale(1.08) rotate(-8deg);
  box-shadow: 0 0 0 6px rgba(34, 197, 94, 0.22);
}

.whatsapp-fab:active {
  transform: translateY(0) scale(0.97);
}

.fab-pop-enter-active,
.fab-pop-leave-active {
  transition:
    opacity var(--duration-normal) var(--ease-studio),
    transform var(--duration-normal) var(--ease-studio);
}

.fab-pop-enter-from,
.fab-pop-leave-to {
  opacity: 0;
  transform: translateY(10px) scale(0.92);
}

@media (max-width: 640px) {
  .whatsapp-fab {
    right: 16px;
    bottom: 16px;
    width: 54px;
    height: 54px;
  }

  .whatsapp-fab__icon {
    width: 40px;
    height: 40px;
  }
}
</style>
