<script setup>
import { computed } from 'vue'
import { buildWhatsAppUrl, publicAsset } from '../data/siteData.js'

const emit = defineEmits(['navigate-client-area'])

const stradaSrc = publicAsset('images/v2/strada-atendimento.webp')
const faturaIconSrc = publicAsset('icons/v2/support-fatura.svg')
const tecnicoIconSrc = publicAsset('icons/v2/support-tecnico.svg')
const centralIconSrc = publicAsset('icons/v2/support-central.svg')

const secondCopyHref = computed(() =>
  buildWhatsAppUrl('Olá! Gostaria de solicitar a 2ª via da minha fatura Toaí Telecom.')
)

const supportWhatsappHref = computed(() =>
  buildWhatsAppUrl('Olá! Preciso de suporte técnico com minha internet Toaí Telecom.')
)
</script>

<template>
  <section id="atendimento" class="support-v2" aria-labelledby="support-v2-heading">
    <div class="container support-v2__grid">
      <div class="support-v2__fleet">
        <img
          :src="stradaSrc"
          alt="Veículo oficial da frota técnica Toaí Telecom em atendimento na Grande Vitória"
          width="652"
          height="428"
          loading="lazy"
          decoding="async"
          class="support-v2__fleet-img"
        />
      </div>

      <div v-reveal="80" class="support-v2__editorial">
        <div class="support-v2__header">
          <h2 id="support-v2-heading" class="support-v2__title">
            Já é cliente? <span class="support-v2__accent">Estamos aqui.</span>
          </h2>
          <p class="support-v2__lead">Resolva tudo pelo canal que preferir.</p>
        </div>

        <div class="support-v2__links" role="list">
          <a
            role="listitem"
            :href="secondCopyHref"
            target="_blank"
            rel="noopener noreferrer"
            class="support-v2__row"
          >
            <span class="support-v2__icon-slot" aria-hidden="true">
              <img
                :src="faturaIconSrc"
                alt=""
                width="48"
                height="48"
                aria-hidden="true"
                class="support-v2__row-icon support-v2__row-icon--fatura"
                loading="lazy"
              />
            </span>
            <span class="support-v2__row-copy">
              <span class="support-v2__row-title">Segunda via da fatura</span>
              <span class="support-v2__row-sub">Boleto ou Pix na hora</span>
            </span>
          </a>

          <a
            role="listitem"
            :href="supportWhatsappHref"
            target="_blank"
            rel="noopener noreferrer"
            class="support-v2__row"
          >
            <span class="support-v2__icon-slot" aria-hidden="true">
              <img
                :src="tecnicoIconSrc"
                alt=""
                width="48"
                height="48"
                aria-hidden="true"
                class="support-v2__row-icon support-v2__row-icon--tecnico"
                loading="lazy"
              />
            </span>
            <span class="support-v2__row-copy">
              <span class="support-v2__row-title">Suporte técnico</span>
              <span class="support-v2__row-sub">Ajuda rápida pelo WhatsApp</span>
            </span>
          </a>

          <button
            type="button"
            role="listitem"
            class="support-v2__row"
            @click="emit('navigate-client-area')"
          >
            <span class="support-v2__icon-slot" aria-hidden="true">
              <img
                :src="centralIconSrc"
                alt=""
                width="25"
                height="24"
                aria-hidden="true"
                class="support-v2__row-icon support-v2__row-icon--central"
                loading="lazy"
              />
            </span>
            <span class="support-v2__row-copy">
              <span class="support-v2__row-title">Central de atendimento</span>
              <span class="support-v2__row-sub">0800 027 8624</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.support-v2 {
  background-color: var(--surface-support);
  padding-block: 48px;
}

.support-v2__grid {
  display: grid;
  grid-template-columns: minmax(0, 572fr) minmax(0, 556fr);
  gap: clamp(28px, 3.6vw, 52px);
  align-items: center;
}

.support-v2__fleet {
  width: 100%;
  max-width: 572px;
}

.support-v2__fleet-img {
  width: 100%;
  height: auto;
  display: block;
  user-select: none;
}

.support-v2__editorial {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 18px;
}

.support-v2__header {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.support-v2__title {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 900;
  font-size: clamp(2rem, 3.47vw, 3.125rem);
  line-height: 1.04;
  letter-spacing: -0.032em;
  color: var(--text-navy);
}

.support-v2__accent {
  display: block;
  color: var(--brand-accent-blue);
}

.support-v2__lead {
  margin: 0;
  font-family: var(--font-body);
  font-size: 15.5px;
  font-weight: 400;
  line-height: 1.5;
  color: var(--text-muted);
  max-width: 40ch;
}

.support-v2__links {
  width: 100%;
  max-width: 556px;
  border-top: 1px solid var(--border-support);
  display: flex;
  flex-direction: column;
}

.support-v2__row {
  width: 100%;
  min-height: 72px;
  padding: 12px 10px;
  border-bottom: 1px solid var(--border-support);
  display: flex;
  align-items: center;
  gap: 14px;
  text-align: left;
  transition:
    background-color var(--duration-fast) var(--ease-studio),
    transform var(--duration-fast) var(--ease-studio);
}

.support-v2__row:hover,
.support-v2__row:focus-visible {
  background-color: rgba(255, 255, 255, 0.58);
}

.support-v2__row:hover .support-v2__row-copy,
.support-v2__row:focus-visible .support-v2__row-copy {
  transform: translateX(4px);
}

.support-v2__row:hover .support-v2__row-title,
.support-v2__row:focus-visible .support-v2__row-title {
  color: var(--brand-accent-blue);
}

.support-v2__icon-slot {
  width: 48px;
  height: 48px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.support-v2__row-icon {
  display: block;
}

.support-v2__row-icon--fatura {
  width: 48px;
  height: 48px;
  transform: translateX(-4.5px);
}

.support-v2__row-icon--tecnico {
  width: 48px;
  height: 48px;
  transform: translate(-2.5px, 4.5px);
}

.support-v2__row-icon--central {
  width: 25px;
  height: 24px;
  transform: scaleX(-1);
}

.support-v2__row-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  transition: transform var(--duration-fast) var(--ease-studio);
}

.support-v2__row-title {
  font-family: var(--font-body);
  font-size: 16px;
  font-weight: 900;
  line-height: 1.25;
  color: var(--text-navy);
  transition: color var(--duration-fast) var(--ease-studio);
}

.support-v2__row-sub {
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 400;
  line-height: 1.35;
  color: var(--text-muted);
}

@media (max-width: 960px) {
  .support-v2__grid {
    grid-template-columns: 1fr;
  }

  .support-v2__fleet {
    max-width: 520px;
    margin-inline: auto;
  }
}

@media (max-width: 600px) {
  .support-v2__links {
    max-width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .support-v2__row,
  .support-v2__row-copy,
  .support-v2__row-title {
    transition: none;
  }

  .support-v2__row:hover .support-v2__row-copy {
    transform: none;
  }
}
</style>
