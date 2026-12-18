<script setup>
import { computed, defineAsyncComponent, ref } from 'vue'
import { X } from 'lucide-vue-next'
import { usePageRoute } from './composables/usePageRoute.js'

import SiteHeader from './components/SiteHeader.vue'
import HeroSection from './components/HeroSection.vue'
import PlansSection from './components/PlansSection.vue'
import BusinessSection from './components/BusinessSection.vue'
import InstitutionalSection from './components/InstitutionalSection.vue'
import SupportSection from './components/SupportSection.vue'
import BlogTechTipsSection from './components/BlogTechTipsSection.vue'
import SiteFooter from './components/SiteFooter.vue'

const ClientAreaPage = defineAsyncComponent(() => import('./components/ClientAreaPage.vue'))
const AboutPage = defineAsyncComponent(() => import('./components/AboutPage.vue'))
const BlogPostPage = defineAsyncComponent(() => import('./components/BlogPostPage.vue'))
const PresentationPage = defineAsyncComponent(() => import('./components/PresentationPage.vue'))
const SubscriptionAssistant = defineAsyncComponent(() => import('./components/SubscriptionAssistant.vue'))
const B2bModal = defineAsyncComponent(() => import('./components/B2bModal.vue'))
const ToaiChatWidget = defineAsyncComponent(() => import('./components/ToaiChatWidget.vue'))

import {
  ABOUT_PAGE_DATA,
  ADHESION_WORKFLOW_CONFIG,
  BLOG_TECH_TIPS,
  BRAND_INFO,
  BUSINESS_SOLUTIONS,
  CHANNELS,
  FAQ_ITEMS,
  NAV_LINKS,
  RESIDENTIAL_PLANS,
  buildWhatsAppUrl,
  formatCep,
} from './data/siteData.js'

const {
  currentPage,
  activeBlogSlug,
  navigateToClientArea,
  navigateToAbout,
  navigateToBlogPost,
  navigateToHome,
} = usePageRoute()

const assistantMounted = ref(false)
const assistantOpen = ref(false)
const selectedPlanId = ref('600')
const prefilledCep = ref('')
const initialResumeMode = ref(false)

const b2bMounted = ref(false)
const b2bModalOpen = ref(false)
const b2bInitialSubject = ref('projeto-corporativo')
const chatWidgetMounted = ref(false)
const chatWidgetOpen = ref(false)

const featuredPlan = computed(
  () => RESIDENTIAL_PLANS.find((plan) => plan.featured) || RESIDENTIAL_PLANS[2]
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
  chatWidgetOpen.value = false
  assistantMounted.value = true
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
  chatWidgetOpen.value = false
  b2bMounted.value = true
  b2bModalOpen.value = true
}

function handleCloseB2b() {
  b2bModalOpen.value = false
}

function handleOpenWhatsappModal() {
  assistantOpen.value = false
  b2bModalOpen.value = false
  chatWidgetMounted.value = true
  chatWidgetOpen.value = true
}

function handleToggleChatWidget() {
  if (chatWidgetOpen.value) {
    chatWidgetOpen.value = false
    return
  }
  handleOpenWhatsappModal()
}

function handleCloseChatWidget() {
  chatWidgetOpen.value = false
}
</script>

<template>
  <div class="app-shell">
    <a class="skip-link" href="#conteudo-principal">Pular para o conteúdo principal</a>

    <SiteHeader
      v-if="currentPage !== 'presentation'"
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
          <HeroSection @open-whatsapp="handleOpenWhatsappModal" />

          <PlansSection
            :plans="RESIDENTIAL_PLANS"
            :selected-plan-id="selectedPlanId"
            @select-plan="handleSelectPlan"
            @open-assistant="handleOpenAssistant"
          />

          <BusinessSection @open-b2b="handleOpenB2b" />

          <InstitutionalSection />

          <SupportSection @navigate-client-area="navigateToClientArea" />

          <BlogTechTipsSection
            :posts="BLOG_TECH_TIPS"
            @open-blog-post="navigateToBlogPost"
          />
        </div>

        <ClientAreaPage
          v-else-if="currentPage === 'client-area'"
          key="client-area"
          :faq-items="FAQ_ITEMS"
          :blog-posts="BLOG_TECH_TIPS"
          :channels="CHANNELS"
          @navigate-home="navigateToHome"
          @open-assistant="handleOpenAssistant"
          @open-blog-post="navigateToBlogPost"
        />

        <AboutPage
          v-else-if="currentPage === 'about'"
          key="about"
          :about-data="ABOUT_PAGE_DATA"
          :channels="CHANNELS"
          @navigate-home="navigateToHome"
        />

        <BlogPostPage
          v-else-if="currentPage === 'blog-post'"
          :key="`blog-${activeBlogSlug}`"
          :slug="activeBlogSlug"
          :posts="BLOG_TECH_TIPS"
          :channels="CHANNELS"
          @navigate-home="navigateToHome"
          @open-blog-post="navigateToBlogPost"
        />

        <PresentationPage
          v-else-if="currentPage === 'presentation'"
          key="presentation"
          @navigate-home="navigateToHome"
          @navigate-about="navigateToAbout"
          @navigate-client-area="navigateToClientArea"
          @open-blog-post="navigateToBlogPost"
          @open-assistant="handleOpenAssistant"
          @open-whatsapp="handleOpenWhatsappModal"
          @open-b2b="handleOpenB2b"
        />
      </Transition>
    </main>

    <SiteFooter
      v-if="currentPage !== 'presentation'"
      :brand="BRAND_INFO"
      :channels="CHANNELS"
      :nav-links="NAV_LINKS"
      :current-page="currentPage"
      @navigate-home="navigateToHome"
      @navigate-client-area="navigateToClientArea"
      @navigate-about="navigateToAbout"
      @open-assistant="handleOpenAssistant"
      @open-b2b="handleOpenB2b"
    />

    <SubscriptionAssistant
      v-if="assistantMounted"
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
      v-if="b2bMounted"
      :open="b2bModalOpen"
      :initial-subject="b2bInitialSubject"
      :solutions="BUSINESS_SOLUTIONS"
      :channels="CHANNELS"
      @close="handleCloseB2b"
      @update:open="(val) => (b2bModalOpen = val)"
    />

    <ToaiChatWidget
      v-if="chatWidgetMounted"
      :open="chatWidgetOpen"
      :channels="CHANNELS"
      @close="handleCloseChatWidget"
      @update:open="(val) => (chatWidgetOpen = val)"
    />

    <Transition name="fab-pop">
      <button
        v-show="!assistantOpen && !b2bModalOpen && (currentPage !== 'presentation' || chatWidgetOpen)"
        type="button"
        class="toai-chat-fab"
        :class="{ 'is-open': chatWidgetOpen }"
        :aria-expanded="chatWidgetOpen ? 'true' : 'false'"
        aria-controls="toai-chat-widget"
        :aria-label="
          chatWidgetOpen ? 'Fechar atendimento Toaí Telecom' : 'Abrir atendimento Toaí Telecom'
        "
        @click="handleToggleChatWidget"
      >
        <span v-if="!chatWidgetOpen" class="toai-chat-fab__status" aria-hidden="true"></span>
        <X v-if="chatWidgetOpen" :size="24" :stroke-width="2.2" aria-hidden="true" />
        <svg
          v-else
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          class="toai-chat-fab__icon"
        >
          <path
            d="M12 3C6.753 3 2.5 6.805 2.5 11.5c0 2.09.84 4.006 2.238 5.487-.182 1.24-.673 2.608-1.466 3.553-.197.235-.023.593.284.561 1.663-.173 3.43-.723 4.716-1.425A10.7 10.7 0 0 0 12 20c5.247 0 9.5-3.805 9.5-8.5S17.247 3 12 3Z"
            fill="currentColor"
          />
        </svg>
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

.toai-chat-fab {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: calc(var(--z-fab) + 1);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 58px;
  height: 58px;
  padding: 0;
  border-radius: 50%;
  background: linear-gradient(135deg, #041984 0%, #1584E8 100%);
  color: var(--text-inverse);
  box-shadow: 0 12px 28px rgba(4, 25, 132, 0.34);
  transition:
    background var(--duration-fast) var(--ease-studio),
    transform var(--duration-fast) var(--ease-studio),
    box-shadow var(--duration-fast) var(--ease-studio);
}

.toai-chat-fab__status {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background-color: var(--cta-mint);
  border: 2px solid #FFFFFF;
}

.toai-chat-fab__icon {
  display: block;
  transition: transform var(--duration-normal) var(--ease-studio);
}

.toai-chat-fab:hover {
  transform: translateY(-2px) scale(1.03);
  box-shadow: 0 16px 34px rgba(4, 25, 132, 0.42);
}

.toai-chat-fab:hover .toai-chat-fab__icon {
  transform: scale(1.06);
}

.toai-chat-fab.is-open {
  background: #020F53;
}

.toai-chat-fab:active {
  transform: translateY(0) scale(0.96);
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
  .toai-chat-fab {
    right: 16px;
    bottom: 16px;
    width: 54px;
    height: 54px;
  }
}
</style>
