<script setup>
import { publicAsset } from '../data/siteData.js'

const fachadaSrc = publicAsset('images/v2/institucional-fachada.webp')
const eventoSrc = publicAsset('images/v2/institucional-evento.webp')
const statFibraIconSrc = publicAsset('icons/v2/stat-fibra.svg')
const statCoberturaIconSrc = publicAsset('icons/v2/stat-cobertura.svg')
</script>

<template>
  <section id="institucional" class="inst-v2" aria-labelledby="institucional-heading">
    <div class="container">
      <div class="inst-v2__header">
        <h2 id="institucional-heading" class="inst-v2__title">
          Toaí no <span class="inst-v2__accent">Espírito Santo.</span>
        </h2>
      </div>

      <div class="inst-v2__bento">
        <div class="inst-v2__store-card">
          <img
            :src="fachadaSrc"
            alt="Fachada da unidade conceitual Toaí Telecom"
            width="486"
            height="416"
            loading="lazy"
            decoding="async"
            class="inst-v2__photo"
          />
          <span class="inst-v2__fade" aria-hidden="true"></span>
        </div>

        <div class="inst-v2__right-col">
          <div class="inst-v2__stats-row">
            <article class="inst-stat inst-stat--blue">
              <img
                :src="statFibraIconSrc"
                alt=""
                width="42"
                height="42"
                aria-hidden="true"
                class="inst-stat__icon"
                loading="lazy"
              />
              <div class="inst-stat__copy">
                <h3 class="inst-stat__title">100% Fibra</h3>
                <p class="inst-stat__desc">Garantia de estabilidade e velocidade</p>
              </div>
            </article>

            <article class="inst-stat inst-stat--warm">
              <img
                :src="statCoberturaIconSrc"
                alt=""
                width="42"
                height="42"
                aria-hidden="true"
                class="inst-stat__icon"
                loading="lazy"
              />
              <div class="inst-stat__copy">
                <h3 class="inst-stat__title">Ampla cobertura</h3>
                <p class="inst-stat__desc">Estou aí perto de você!</p>
              </div>
            </article>
          </div>

          <div class="inst-v2__event-card">
            <img
              :src="eventoSrc"
              alt="Estande e equipe Toaí Telecom presente em evento local"
              width="682"
              height="212"
              loading="lazy"
              decoding="async"
              class="inst-v2__photo"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.inst-v2 {
  background-color: var(--surface-paper);
  padding-block: 48px;
}

.inst-v2__header {
  margin-bottom: 24px;
}

.inst-v2__title {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 900;
  font-size: clamp(2rem, 3.61vw, 3.25rem);
  line-height: 1.04;
  letter-spacing: -0.035em;
  color: var(--text-navy);
}

.inst-v2__accent {
  color: var(--brand-accent-blue);
}

.inst-v2__bento {
  display: grid;
  grid-template-columns: minmax(0, 486fr) minmax(0, 682fr);
  gap: 12px;
  min-height: 416px;
}

.inst-v2__store-card {
  position: relative;
  min-height: 416px;
  border-radius: 20px 20px 20px 0;
  overflow: hidden;
  background-color: var(--brand-navy-deep);
}

.inst-v2__photo {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.inst-v2__fade {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(2, 15, 83, 0) 25%,
    rgba(2, 15, 83, 0.85) 100%
  );
  pointer-events: none;
}

.inst-v2__right-col {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 416px;
}

.inst-v2__stats-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.inst-stat {
  min-height: 192px;
  padding: 24px 20px;
  border-radius: 20px 20px 20px 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.inst-stat--blue {
  background-color: var(--surface-card-customers);
}

.inst-stat--warm {
  background-color: var(--surface-card-region);
}

.inst-stat__icon {
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  display: block;
}

.inst-stat__copy {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.inst-stat__title {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 900;
  font-size: clamp(1.4rem, 1.95vw, 1.75rem);
  line-height: 1.06;
  color: var(--text-navy);
}

.inst-stat__desc {
  margin: 0;
  font-family: var(--font-body);
  font-size: 15px;
  font-weight: 400;
  line-height: 1.3;
  color: var(--text-muted);
}

.inst-v2__event-card {
  position: relative;
  flex: 1 1 auto;
  min-height: 212px;
  border-radius: 20px 20px 20px 0;
  overflow: hidden;
  background-color: var(--brand-navy-deep);
}

@media (max-width: 960px) {
  .inst-v2__bento {
    grid-template-columns: 1fr;
    min-height: 0;
  }

  .inst-v2__store-card {
    min-height: 300px;
    aspect-ratio: 486 / 416;
  }

  .inst-v2__right-col {
    min-height: 0;
  }

  .inst-v2__event-card {
    min-height: 210px;
  }
}

@media (max-width: 600px) {
  .inst-v2__stats-row {
    grid-template-columns: 1fr;
  }

  .inst-stat {
    min-height: 140px;
    justify-content: flex-start;
  }
}
</style>
