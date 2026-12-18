<script setup>
import { computed, ref } from 'vue'
import {
  ArrowLeft,
  ArrowRight,
  Download,
  ExternalLink,
  MoveHorizontal,
  Play,
} from 'lucide-vue-next'
import { publicAsset } from '../data/siteData.js'

const emit = defineEmits([
  'navigate-home',
  'navigate-about',
  'navigate-client-area',
  'open-blog-post',
  'open-assistant',
  'open-whatsapp',
  'open-b2b',
])

const logoWhiteSrc = publicAsset('brand/logo-completa-white.svg')
const heroSmileArcSrc = publicAsset('icons/v2/hero-smile-arc.svg')
const evolutionVideoSrc = publicAsset('presentation/evolucao-site-toai.mp4')
const evolutionPosterSrc = publicAsset('presentation/video-poster.webp')

const COMPARISON_SCENES = [
  {
    id: 'hero',
    label: 'Capa e identidade',
    title: 'Capa mais limpa, textos enxutos e identidade própria',
    oldImg: publicAsset('presentation/old-hero.webp'),
    newImg: publicAsset('presentation/new-hero.webp'),
    bullets: [
      'Menos poluição visual e textos diretos na primeira dobra, removendo excessos da versão anterior.',
      'Uso sutil do sorriso ) na composição e do verde como cor auxiliar sem disputar atenção com o azul.',
      'Banners da capa animados conforme o rolamento do scroll e imagens com elementos azuis da marca.',
    ],
  },
  {
    id: 'plans',
    label: 'Planos e busca de CEP',
    title: 'Caixas no formato de mensagem e CEP em destaque para gerar leads',
    oldImg: publicAsset('presentation/old-plans.webp'),
    newImg: publicAsset('presentation/new-plans.webp'),
    bullets: [
      'Bordas assimétricas inspiradas em caixas de mensagem conectadas à identidade visual Toaí.',
      'Reposicionamento da consulta de CEP abaixo dos planos para maior destaque e captura de leads.',
      'Remoção de avisos provisórios e padronização visual dos valores nos 4 planos.',
    ],
  },
  {
    id: 'business',
    label: 'Empresas e eventos',
    title: 'Sessão corporativa reformulada com vídeo reativo ao scroll',
    oldImg: publicAsset('presentation/old-business.webp'),
    newImg: publicAsset('presentation/new-business.webp'),
    bullets: [
      'Substituição da foto estática por vídeo corporativo que responde ao movimento do scroll.',
      'Reorganização dos três cards abaixo do banner com bordas de mensagem e menos aparência genérica.',
      'Textos objetivos focando direto nas necessidades de empresas, links dedicados e eventos.',
    ],
  },
  {
    id: 'footer',
    label: 'Atendimento, blog e rodapé',
    title: 'Blog integrado na home, detalhes limpos e rodapé organizado',
    oldImg: publicAsset('presentation/old-support.webp'),
    newImg: publicAsset('presentation/new-blog-footer.webp'),
    bullets: [
      'Entrada direta do Blog Dicas do Técnico já na home com 4 artigos publicados e prontos para leitura.',
      'Veículo de atendimento atualizado com a identidade da marca, sem telefone antigo ou legenda provisória.',
      'Rodapé reestruturado em colunas claras com atalhos institucionais, atendimento e Instagram @toai.telecom.',
    ],
  },
]

const activeSceneId = ref('hero')
const splitPercent = ref(52)
const stageRef = ref(null)
const isDragging = ref(false)

const activeScene = computed(
  () => COMPARISON_SCENES.find((s) => s.id === activeSceneId.value) || COMPARISON_SCENES[0]
)

function selectScene(id) {
  activeSceneId.value = id
}

function updateSplitFromPointer(clientX) {
  const el = stageRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  if (!rect.width) return
  const raw = ((clientX - rect.left) / rect.width) * 100
  splitPercent.value = Math.round(Math.min(96, Math.max(4, raw)))
}

function handlePointerDown(event) {
  isDragging.value = true
  event.currentTarget?.setPointerCapture?.(event.pointerId)
  updateSplitFromPointer(event.clientX)
}

function handlePointerMove(event) {
  if (!isDragging.value) return
  updateSplitFromPointer(event.clientX)
}

function handlePointerUp(event) {
  isDragging.value = false
  event.currentTarget?.releasePointerCapture?.(event.pointerId)
}

function scrollToSection(id) {
  const el = document.getElementById(id)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}
</script>

<template>
  <div id="apresentacao-inicio" class="pres-page">
    <!-- Cabeçalho e Dobra Principal em Azul Toaí com Vídeo de Evolução -->
    <section class="pres-hero" aria-labelledby="pres-hero-title">
      <img
        :src="heroSmileArcSrc"
        alt=""
        width="875"
        height="352"
        aria-hidden="true"
        class="pres-hero__smile"
      />

      <header class="pres-topbar">
        <div class="container pres-topbar__inner">
          <a
            href="#/apresentacao"
            class="pres-topbar__brand"
            aria-label="Apresentação Toaí Telecom"
          >
            <img
              :src="logoWhiteSrc"
              alt="Toaí Telecom"
              width="124"
              height="36"
              class="pres-topbar__logo"
            />
          </a>

          <nav class="pres-topbar__nav" aria-label="Navegação da apresentação">
            <a
              href="#video-evolucao"
              class="pres-topbar__link"
              @click.prevent="scrollToSection('video-evolucao')"
            >
              Vídeo
            </a>
            <a
              href="#comparativo"
              class="pres-topbar__link"
              @click.prevent="scrollToSection('comparativo')"
            >
              Antes e depois
            </a>
            <a
              href="#melhorias"
              class="pres-topbar__link"
              @click.prevent="scrollToSection('melhorias')"
            >
              Melhorias
            </a>
            <button
              type="button"
              class="btn btn--mint pres-topbar__cta"
              @click="emit('navigate-home', '#inicio')"
            >
              <span>Abrir site ao vivo</span>
              <ArrowRight :size="16" :stroke-width="2.2" aria-hidden="true" />
            </button>
          </nav>
        </div>
      </header>

      <div class="container pres-hero__content">
        <h1 id="pres-hero-title" class="pres-hero__title">
          Evolução do site <span class="pres-hero__accent">Toaí Telecom.</span>
        </h1>

        <p class="pres-hero__lead">
          Resumo visual comparando a versão anterior e a nova experiência digital com foco em identidade da marca, leveza e geração de leads.
        </p>

        <div id="video-evolucao" class="pres-video-frame">
          <video
            class="pres-video-frame__media"
            :src="evolutionVideoSrc"
            :poster="evolutionPosterSrc"
            controls
            playsinline
            preload="metadata"
          >
            Seu navegador não suporta reprodução de vídeo HTML5.
          </video>
        </div>

        <div class="pres-hero__links">
          <a
            :href="evolutionVideoSrc"
            download="evolucao-site-toai-telecom.mp4"
            class="pres-link-inverse"
          >
            <Download :size="16" :stroke-width="2.1" aria-hidden="true" />
            <span>Baixar vídeo em MP4 (1080p)</span>
          </a>

          <a
            href="https://iex3solution.github.io/toai-site/"
            target="_blank"
            rel="noopener noreferrer"
            class="pres-link-inverse"
          >
            <span>Ver versão antiga</span>
            <ExternalLink :size="15" :stroke-width="2" aria-hidden="true" />
          </a>

          <a
            href="https://conexaolinksc-hub.github.io/toai-telecom/#inicio"
            target="_blank"
            rel="noopener noreferrer"
            class="pres-link-inverse"
          >
            <span>Ver versão atual publicada</span>
            <ExternalLink :size="15" :stroke-width="2" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>

    <!-- Comparativo Interativo Antes vs. Depois -->
    <section id="comparativo" class="pres-compare" aria-labelledby="comparativo-heading">
      <div class="container">
        <div class="pres-compare__head">
          <h2 id="comparativo-heading" class="pres-heading">
            Antes e depois <span class="pres-heading__accent">lado a lado.</span>
          </h2>

          <div
            class="pres-segmented"
            role="tablist"
            aria-label="Trechos do comparativo Antes e Depois"
          >
            <button
              v-for="scene in COMPARISON_SCENES"
              :key="scene.id"
              type="button"
              role="tab"
              :aria-selected="activeSceneId === scene.id ? 'true' : 'false'"
              class="pres-segmented__btn"
              :class="{ 'is-active': activeSceneId === scene.id }"
              @click="selectScene(scene.id)"
            >
              {{ scene.label }}
            </button>
          </div>
        </div>

        <div class="pres-compare__body">
          <div class="pres-slider-card">
            <div
              ref="stageRef"
              class="pres-slider-stage"
              :style="{ '--split': `${splitPercent}%` }"
              @pointerdown="handlePointerDown"
              @pointermove="handlePointerMove"
              @pointerup="handlePointerUp"
              @pointercancel="handlePointerUp"
            >
              <img
                :src="activeScene.newImg"
                :alt="`Versão atual: ${activeScene.title}`"
                class="pres-slider-stage__img pres-slider-stage__img--new"
              />

              <div class="pres-slider-stage__old-wrap">
                <img
                  :src="activeScene.oldImg"
                  :alt="`Versão antiga: ${activeScene.title}`"
                  class="pres-slider-stage__img"
                />
              </div>

              <span class="pres-stage-caption pres-stage-caption--old">Versão antiga</span>
              <span class="pres-stage-caption pres-stage-caption--new">Versão atual</span>

              <div class="pres-slider-divider" aria-hidden="true">
                <span class="pres-slider-knob">
                  <MoveHorizontal :size="18" :stroke-width="2.2" />
                </span>
              </div>

              <input
                v-model.number="splitPercent"
                type="range"
                min="4"
                max="96"
                aria-label="Ajustar divisão entre versão antiga e versão atual"
                class="pres-slider-range"
              />
            </div>

            <div class="pres-slider-meta">
              <h3 class="pres-subhead">{{ activeScene.title }}</h3>
              <ul class="pres-bullets">
                <li v-for="(item, idx) in activeScene.bullets" :key="idx">
                  {{ item }}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Melhorias Detalhadas Conforme Esboço do Figma -->
    <div id="melhorias" class="pres-pillars">
      <!-- Pilar 1: Identidade, Leveza & Scroll -->
      <section class="pres-block pres-block--paper" aria-labelledby="pilar-identidade">
        <div class="container">
          <div class="pres-block__grid">
            <div class="pres-block__copy">
              <h2 id="pilar-identidade" class="pres-heading">
                Identidade visual, leveza e <span class="pres-heading__accent">movimento no scroll.</span>
              </h2>
              <p class="pres-prose">
                A home ganhou clareza ao remover excessos visuais e padronizar todos os elementos na linguagem da marca Toaí Telecom.
              </p>
              <ul class="pres-bullets">
                <li>Uso sutil do sorriso ) sem exageros na capa e no atendimento.</li>
                <li>Caixas com bordas no formato de mensagem reforçando a identidade.</li>
                <li>Verde aplicado como cor auxiliar para complementar o azul sem disputar atenção.</li>
                <li>Vídeos da capa e da área de empresas animados conforme a rolagem da página.</li>
                <li>Fotos com elementos azuis fortalecendo a presença da marca e textos mais objetivos.</li>
              </ul>
            </div>

            <div class="pres-mosaic pres-mosaic--two-top">
              <figure class="pres-shot pres-shot--wide">
                <img
                  :src="publicAsset('presentation/new-hero.webp')"
                  alt="Nova capa da Toaí Telecom com sorriso sutil, verde auxiliar e textos enxutos"
                  loading="lazy"
                />
              </figure>
              <figure class="pres-shot">
                <img
                  :src="publicAsset('presentation/new-business.webp')"
                  alt="Seção Internet para empresas e eventos com vídeo reativo ao scroll"
                  loading="lazy"
                />
              </figure>
              <figure class="pres-shot">
                <img
                  :src="publicAsset('presentation/new-institucional-support.webp')"
                  alt="Seções Toaí no Espírito Santo e atendimento com veículo atualizado"
                  loading="lazy"
                />
              </figure>
            </div>
          </div>
        </div>
      </section>

      <!-- Pilar 2: Captura de Leads, Carro & Chat Próprio -->
      <section class="pres-block pres-block--ice" aria-labelledby="pilar-leads">
        <div class="container">
          <div class="pres-block__grid pres-block__grid--reverse">
            <div class="pres-block__copy">
              <h2 id="pilar-leads" class="pres-heading">
                Captura de leads, carro animado e <span class="pres-heading__accent">chat da marca.</span>
              </h2>
              <p class="pres-prose">
                Cada ponto de entrada comercial foi repensado para reduzir atrito e estimular o cliente a concluir o pedido até o final.
              </p>
              <ul class="pres-bullets">
                <li>Área de consulta de CEP reposicionada logo abaixo dos planos para maior destaque e captação de leads.</li>
                <li>Fluxo de contratação com animação do carro da Toaí andando já a partir da primeira tela de CEP.</li>
                <li>Chat flutuante totalmente reformulado com o visual da Toaí, eliminando a impressão de sistema separado.</li>
              </ul>

              <div class="pres-actions">
                <button
                  type="button"
                  class="btn btn--navy"
                  @click="emit('open-assistant', { planId: '600' })"
                >
                  <Play :size="16" :stroke-width="2.2" aria-hidden="true" />
                  <span>Testar cadastro com animação</span>
                </button>
                <button
                  type="button"
                  class="pres-inline-link"
                  @click="emit('open-whatsapp')"
                >
                  Abrir novo chat
                </button>
              </div>
            </div>

            <div class="pres-mosaic pres-mosaic--leads">
              <figure class="pres-shot pres-shot--wide">
                <img
                  :src="publicAsset('presentation/new-plans.webp')"
                  alt="Planos com barra de consulta de CEP posicionada logo abaixo para capturar leads"
                  loading="lazy"
                />
              </figure>
              <figure class="pres-shot">
                <img
                  :src="publicAsset('presentation/new-modal-carro.webp')"
                  alt="Cadastro interativo com linha do tempo e carro Toaí avançando nas etapas"
                  loading="lazy"
                />
              </figure>
              <figure class="pres-shot pres-shot--chat-pair">
                <img
                  :src="publicAsset('presentation/new-chat-welcome.webp')"
                  alt="Tela inicial do novo chat Toaí Telecom"
                  loading="lazy"
                />
                <img
                  :src="publicAsset('presentation/new-chat-room.webp')"
                  alt="Tela de conversa integrada do chat Toaí Telecom"
                  loading="lazy"
                />
              </figure>
            </div>
          </div>
        </div>
      </section>

      <!-- Pilar 3: Nova Página Sobre Nós -->
      <section class="pres-block pres-block--paper" aria-labelledby="pilar-sobre">
        <div class="container">
          <div class="pres-block__grid">
            <div class="pres-block__copy">
              <h2 id="pilar-sobre" class="pres-heading">
                Nova página Sobre Nós e <span class="pres-heading__accent">base estratégica.</span>
              </h2>
              <p class="pres-prose">
                Estrutura institucional criada para apresentar a empresa de forma profissional, mantendo o padrão visual em toda a navegação.
              </p>
              <ul class="pres-bullets">
                <li>Página exclusiva desenvolvida com Missão, Visão, Valores e Pilares da empresa.</li>
                <li>Texto institucional estruturado sem citar a união das 4 empresas neste momento, pronto para adaptações futuras.</li>
                <li>Seção para envio de currículos (Trabalhe Conosco) posicionada logo após a apresentação institucional.</li>
              </ul>

              <div class="pres-actions">
                <button
                  type="button"
                  class="btn btn--navy"
                  @click="emit('navigate-about')"
                >
                  <span>Abrir página Sobre Nós</span>
                  <ArrowRight :size="16" :stroke-width="2.2" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div class="pres-mosaic pres-mosaic--two-top">
              <figure class="pres-shot">
                <img
                  :src="publicAsset('presentation/new-sobre-hero.webp')"
                  alt="Capa institucional da página Sobre Nós da Toaí Telecom"
                  loading="lazy"
                />
              </figure>
              <figure class="pres-shot">
                <img
                  :src="publicAsset('presentation/new-sobre-proposito.webp')"
                  alt="Blocos de Missão, Visão, Valores e Pilares na página Sobre Nós"
                  loading="lazy"
                />
              </figure>
              <figure class="pres-shot pres-shot--wide">
                <img
                  :src="publicAsset('presentation/new-sobre-curriculo.webp')"
                  alt="Seção Trabalhe Conosco para envio de currículos e rodapé institucional"
                  loading="lazy"
                />
              </figure>
            </div>
          </div>
        </div>
      </section>

      <!-- Pilar 4: Área do Cliente, FAQ & Blog Funcional -->
      <section class="pres-block pres-block--ice" aria-labelledby="pilar-cliente-blog">
        <div class="container">
          <div class="pres-block__grid pres-block__grid--reverse">
            <div class="pres-block__copy">
              <h2 id="pilar-cliente-blog" class="pres-heading">
                Área do Cliente unificada e <span class="pres-heading__accent">Blog funcional.</span>
              </h2>
              <p class="pres-prose">
                Autoatendimento e conteúdo educativo reunidos em telas leves que facilitam o suporte e reforçam a contratação dos planos.
              </p>
              <ul class="pres-bullets">
                <li>Área do Cliente reunindo atalhos rápidos e canais de comunicação em uma única tela.</li>
                <li>Seção de dúvidas frequentes (FAQ) com cenário em marca-d'água que se revela ao passar o mouse.</li>
                <li>Blog Dicas do Técnico já com 4 artigos publicados em leitura por tópicos, compartilhamento discreto e chamada comercial ao final.</li>
              </ul>

              <div class="pres-actions">
                <button
                  type="button"
                  class="btn btn--navy"
                  @click="emit('navigate-client-area')"
                >
                  <span>Explorar Área do Cliente</span>
                  <ArrowRight :size="16" :stroke-width="2.2" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  class="pres-inline-link"
                  @click="emit('open-blog-post', 'dicas-wifi')"
                >
                  Ler artigo do Blog
                </button>
              </div>
            </div>

            <div class="pres-mosaic pres-mosaic--quad">
              <figure class="pres-shot">
                <img
                  :src="publicAsset('presentation/new-area-cliente.webp')"
                  alt="Área do Cliente com acessos rápidos e canais de atendimento consolidados"
                  loading="lazy"
                />
              </figure>
              <figure class="pres-shot">
                <img
                  :src="publicAsset('presentation/new-faq-lanterna.webp')"
                  alt="FAQ com personagem e cenário revelado no movimento do mouse"
                  loading="lazy"
                />
              </figure>
              <figure class="pres-shot">
                <img
                  :src="publicAsset('presentation/new-blog-artigo.webp')"
                  alt="Artigo do Blog Dicas do Técnico com leitura em tópicos"
                  loading="lazy"
                />
              </figure>
              <figure class="pres-shot">
                <img
                  :src="publicAsset('presentation/new-blog-cta.webp')"
                  alt="Final do artigo com compartilhamento discreto e chamada para conhecer os planos"
                  loading="lazy"
                />
              </figure>
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- Rodapé Exclusivo da Apresentação -->
    <footer class="pres-footer">
      <div class="container pres-footer__inner">
        <p class="pres-footer__note">
          Página de apresentação não indexada para visualização interna da evolução do site Toaí Telecom.
        </p>

        <button
          type="button"
          class="btn btn--mint"
          @click="emit('navigate-home', '#inicio')"
        >
          <ArrowLeft :size="16" :stroke-width="2.2" aria-hidden="true" />
          <span>Ir para a página inicial</span>
        </button>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.pres-page {
  background-color: var(--surface-paper);
  color: var(--text-primary);
}

.pres-hero {
  position: relative;
  overflow: hidden;
  background: linear-gradient(155deg, #041A84 0%, #020F53 68%, #010935 100%);
  color: var(--text-inverse);
  padding-bottom: clamp(48px, 6vw, 80px);
}

.pres-hero__smile {
  position: absolute;
  right: -180px;
  bottom: -140px;
  width: 780px;
  height: auto;
  opacity: 0.22;
  pointer-events: none;
  user-select: none;
}

.pres-topbar {
  position: relative;
  z-index: 2;
  padding-block: 18px;
}

.pres-topbar__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.pres-topbar__brand {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
}

.pres-topbar__logo {
  height: 36px;
  width: auto;
  display: block;
}

.pres-topbar__nav {
  display: flex;
  align-items: center;
  gap: 22px;
  flex-wrap: wrap;
}

.pres-topbar__link {
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: 700;
  color: var(--text-inverse-muted);
  transition: color var(--duration-fast) var(--ease-studio);
}

.pres-topbar__link:hover {
  color: var(--cta-mint);
}

.pres-topbar__cta {
  min-height: 40px;
  padding-inline: 18px;
  font-size: var(--text-sm);
  font-weight: 800;
  gap: 8px;
}

.pres-hero__content {
  position: relative;
  z-index: 2;
  padding-top: clamp(20px, 3.2vw, 44px);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.pres-hero__title {
  margin: 0;
  max-width: 18ch;
  font-family: var(--font-display);
  font-weight: 900;
  font-size: clamp(2.35rem, 4.8vw, 4.25rem);
  line-height: 0.96;
  letter-spacing: -0.04em;
  color: var(--text-inverse);
}

.pres-hero__accent {
  color: #9ED0FF;
}

.pres-hero__lead {
  margin: 16px auto 0;
  max-width: 60ch;
  font-family: var(--font-body);
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: var(--text-inverse-muted);
}

.pres-video-frame {
  width: min(100%, 1040px);
  margin-top: clamp(24px, 3vw, 36px);
  border-radius: 30px 30px 30px 2px;
  overflow: hidden;
  border: 1px solid rgba(158, 208, 255, 0.28);
  background-color: #01082E;
  box-shadow: 0 24px 60px rgba(1, 6, 30, 0.48);
}

.pres-video-frame__media {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  background-color: #01082E;
}

.pres-hero__links {
  margin-top: 20px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 14px 28px;
}

.pres-link-inverse {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: 700;
  color: var(--cta-mint);
  transition: color var(--duration-fast) var(--ease-studio);
}

.pres-link-inverse:hover {
  color: var(--text-inverse);
}

/* Comparativo Antes x Depois */
.pres-compare {
  background-color: var(--surface-ice);
  padding-block: clamp(48px, 5.5vw, 76px);
}

.pres-compare__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 28px;
}

.pres-heading {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 900;
  font-size: var(--text-heading);
  line-height: var(--leading-heading);
  letter-spacing: var(--tracking-heading);
  color: var(--text-navy);
}

.pres-heading__accent {
  color: var(--brand-blue);
}

.pres-subhead {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: var(--text-body);
  line-height: 1.3;
  color: var(--text-navy);
}

.pres-prose {
  margin: 0;
  max-width: 60ch;
  font-family: var(--font-body);
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: var(--text-secondary);
}

.pres-bullets {
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-family: var(--font-body);
  font-size: var(--text-body);
  line-height: var(--leading-body);
  color: var(--text-secondary);
  list-style: disc;
}

.pres-bullets li::marker {
  color: var(--brand-blue);
}

.pres-segmented {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 5px;
  background-color: var(--surface-paper);
  border: 1px solid var(--border-line);
  border-radius: 18px 18px 18px 2px;
}

.pres-segmented__btn {
  padding: 9px 15px;
  border-radius: 13px 13px 13px 2px;
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: 700;
  color: var(--text-secondary);
  background: transparent;
  transition:
    background-color var(--duration-fast) var(--ease-studio),
    color var(--duration-fast) var(--ease-studio);
}

.pres-segmented__btn:hover {
  color: var(--text-navy);
}

.pres-segmented__btn.is-active {
  background-color: var(--brand-navy);
  color: var(--text-inverse);
}

.pres-slider-card {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(260px, 0.85fr);
  gap: 28px;
  align-items: center;
}

.pres-slider-stage {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  border-radius: 30px 30px 30px 2px;
  overflow: hidden;
  border: 1px solid var(--border-line);
  background-color: var(--surface-paper);
  box-shadow: var(--shadow-md);
  user-select: none;
  touch-action: none;
  cursor: ew-resize;
}

.pres-slider-stage__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
  display: block;
  pointer-events: none;
}

.pres-slider-stage__old-wrap {
  position: absolute;
  inset: 0;
  clip-path: inset(0 calc(100% - var(--split, 50%)) 0 0);
}

.pres-stage-caption {
  position: absolute;
  top: 14px;
  z-index: 3;
  padding: 5px 12px;
  border-radius: 10px 10px 10px 2px;
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: 800;
  pointer-events: none;
}

.pres-stage-caption--old {
  left: 14px;
  background-color: rgba(237, 99, 6, 0.92);
  color: var(--text-inverse);
}

.pres-stage-caption--new {
  right: 14px;
  background-color: rgba(0, 255, 194, 0.94);
  color: var(--brand-navy-deep);
}

.pres-slider-divider {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--split, 50%);
  width: 3px;
  transform: translateX(-50%);
  background-color: var(--cta-mint);
  box-shadow: 0 0 12px rgba(2, 15, 83, 0.35);
  z-index: 4;
  pointer-events: none;
}

.pres-slider-knob {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 40px;
  height: 40px;
  transform: translate(-50%, -50%);
  border-radius: 9999px;
  background-color: var(--brand-navy-deep);
  color: var(--cta-mint);
  border: 2px solid var(--cta-mint);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6px 18px rgba(2, 15, 83, 0.32);
}

.pres-slider-range {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: ew-resize;
  z-index: 5;
  margin: 0;
}

.pres-slider-meta {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* Blocos de Melhorias */
.pres-block {
  padding-block: clamp(48px, 5.5vw, 76px);
}

.pres-block--paper {
  background-color: var(--surface-paper);
}

.pres-block--ice {
  background-color: var(--surface-ice);
}

.pres-block__grid {
  display: grid;
  grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.28fr);
  gap: clamp(28px, 4vw, 52px);
  align-items: center;
}

.pres-block__grid--reverse .pres-block__copy {
  order: 2;
}

.pres-block__copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
}

.pres-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 18px;
  padding-top: 4px;
}

.pres-inline-link {
  font-family: var(--font-body);
  font-size: var(--text-body);
  font-weight: 700;
  color: var(--brand-blue);
  text-decoration: underline;
  text-underline-offset: 4px;
  background: transparent;
  transition: color var(--duration-fast) var(--ease-studio);
}

.pres-inline-link:hover {
  color: var(--brand-navy);
}

.pres-mosaic {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.pres-shot {
  margin: 0;
  border-radius: 24px 24px 24px 2px;
  overflow: hidden;
  border: 1px solid var(--border-line);
  background-color: var(--surface-paper);
  box-shadow: var(--shadow-sm);
}

.pres-shot img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  object-position: top center;
}

.pres-shot--wide {
  grid-column: span 2;
}

.pres-shot--chat-pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  padding: 10px;
  background-color: var(--surface-tint);
}

.pres-shot--chat-pair img {
  border-radius: 16px 16px 16px 2px;
  object-fit: contain;
  background-color: var(--surface-paper);
}

/* Rodapé exclusivo da apresentação */
.pres-footer {
  background-color: var(--brand-navy-deep);
  color: var(--text-inverse);
  padding-block: 28px;
}

.pres-footer__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.pres-footer__note {
  margin: 0;
  font-family: var(--font-body);
  font-size: var(--text-sm);
  color: var(--text-inverse-subtle);
}

@media (max-width: 980px) {
  .pres-slider-card,
  .pres-block__grid {
    grid-template-columns: 1fr;
  }

  .pres-block__grid--reverse .pres-block__copy {
    order: 0;
  }
}

@media (max-width: 640px) {
  .pres-topbar__inner {
    flex-direction: column;
    align-items: flex-start;
  }

  .pres-topbar__nav {
    gap: 12px 16px;
  }

  .pres-mosaic {
    grid-template-columns: 1fr;
  }

  .pres-shot--wide {
    grid-column: span 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .pres-topbar__link,
  .pres-link-inverse,
  .pres-segmented__btn,
  .pres-inline-link {
    transition: none;
  }
}
</style>
