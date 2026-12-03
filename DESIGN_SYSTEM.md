# Toaí Telecom: Design System v4 (Gemini Frontend Design)

> **Diretriz Mestra v4:** Arquitetura editorial e comercial de telecomunicações guiada por `gemini-frontend-design/SKILL.md`: carrossel multi-banner de altura 100% fixa na Hero, banners fotográficos amplos de campanha (`Toaí Móvel`, `Frota Própria` e `Empresas & Eventos`), disciplina estrita de **3 tamanhos tipográficos abaixo da Hero**, **zero eyebrows ou chips decorativos**, geometria limpa (`20px–24px`) e higiene total de copy e transições.

---

## 1. Disciplina Tipográfica Estrita (`SKILL.md` §1 & §5)

- **Máximo de 2 famílias tipográficas** (ambas com `font-variant-numeric: tabular-nums`; **zero 3ª fonte monospace** para preços, cronômetros ou protocolos):
  - `--font-display: 'Rubik'` (`400;500;600;700;800`)
  - `--font-body: 'Instrument Sans'` (`400;500;600;700`)
- **Exatamente 3 degraus de tamanho abaixo da Hero (`src/design-system/tokens.css`):**
  1. `--text-heading: clamp(1.85rem, 3.1vw, 2.75rem)` (`line-height: 1.08`, `letter-spacing: -0.03em`) para `<h2>` de seção e números protagonistas de velocidade/preço.
  2. `--text-body: 1rem` (`16px`, `line-height: 1.55`) para **todos** os parágrafos, **todas** as listas de benefícios, **todos** os `<h3>` (diferenciados por peso `Rubik 700` e cor `--brand-navy`, nunca por tamanhos intermediários), **todos** os botões e **todos** os inputs (`16px`).
  3. `--text-sm: 0.875rem` (`14px`, `line-height: 1.45`) para metadados compactos, unidades (`R$`, `/mês`), notas e rodapé (**zero texto `< 13px` em toda a página**).
- **Token isento exclusivo para a 1ª dobra:**
  - `--text-hero: clamp(3.25rem, 8.2vw, 7.25rem)` (`line-height: 0.94`, `letter-spacing: -0.04em`) para os títulos monumentais da Hero.
- **Sentence case obrigatório:** Todos os rótulos de navegação, tabelas, controles e botões usam *sentence case* (`Planos`, `Toaí Móvel`, `Atendimento`, `Empresas`, `Dúvidas`, `Área do cliente`). **Proibido** usar micro-rótulos `ALL CAPS` espaçados.

---

## 2. Paleta, Geometria Limpa e Movimento (`SKILL.md` §2, §3 & §4)

1. **Proporção cromática 75 / 20 / 5 + Submarca Toaí Móvel:**
   - **75% Superfícies claras:** `--surface-primary: #FFFFFF`, `--surface-secondary: #F5F7FB`, `--surface-tint: #E8F2FF`.
   - **20% Autoridade institucional:** `--brand-navy: #041984`, `--brand-navy-deep: #020F53`, `--brand-blue: #1584E8`, `--brand-blue-soft: #9ED0FF`.
   - **Submarca Toaí Móvel:** `--brand-green: #16A34A`, `--brand-green-bright: #22C55E`, `--brand-green-soft: #4ADE80`.
   - **5% Conversão exclusiva:** `--cta-orange: #ED6306` (`--cta-orange-hover: #D95800`) exclusivo para o CTA principal de cada seção.
2. **Geometria arquitetural limpa (zero ornamentos repetitivos):**
   - Cards e molduras fotográficas com `--radius-lg: 20px` e banners/containers de destaque com `--radius-xl: 24px` (`--radius-banner: 24px`).
   - Rodapé institucional escuro com corte superior reto (`border-radius: 0`), sem marcas d'água decorativas gigantes e sem arcos ornamentais repetidos sob títulos.
3. **Movimento calibrado e explícito:**
   - **Zero** uso de transições genéricas não-explícitas. Sempre declarar propriedades explícitas (`transform`, `opacity`, `background-color`, `border-color`, `color`, `box-shadow`) em `160ms–220ms cubic-bezier(0.22, 1, 0.36, 1)` e respeitar `@media (prefers-reduced-motion: reduce)`.
4. **Higiene estrita de copy:**
   - Português natural, direto e profissional, sem coloquialismos informais soltos e sem travessões no HTML ou JS gerado.
   - Planos residenciais (`100`, `300`, `600 Mega`) sem aplicativos inclusos, com 3 benefícios reais e equilibrados por card, e workflow de adesão integrado ao bureau **`TEIAH`**.

---

## 3. Ativos Oficiais Prontos (`public/`)

- **Marca Toaí (`public/brand/`):**
  - `/brand/logo-completa.svg` e `/brand/logo-completa-white.svg` (`viewBox="0 0 968 327"`).
  - `/brand/logo-wordmark.svg` e `/brand/logo-wordmark-white.svg`.
  - `/brand/favicon.svg` e `/brand/favicon.png`.
- **Fotografias de Campanha em WebP (`public/images/`):**
  - `/images/hero-casal.webp` (`940×571`, slide 1 da Hero: `Fibra em casa`, e `og:image` oficial).
  - `/images/hero-movel-cafe.webp` (`1024×571`, slide 2 da Hero: `Toaí Móvel`).
  - `/images/hero-homeoffice.webp` (`1024×571`, slide 3 da Hero: `Home office`).
  - `/images/banner-movel-chip.webp` (`1024×571`, banner de campanha `Toaí Móvel` em `#movel`).
  - `/images/banner-frota-strada.webp` (`1024×571`, seção `Frota Própria & Atendimento` em `#atendimento`).
  - `/images/banner-empresas-studio.webp` (`1024×571`, banner corporativo `Empresas & Eventos` em `#empresas`).

---

## 4. Contratos Estáveis em `src/App.vue` e `src/data/siteData.js`

- Exports oficiais em `src/data/siteData.js`: `BRAND_INFO`, `CHANNELS`, `NAV_LINKS`, `RESIDENTIAL_PLANS`, `PLAN_COMPARISON_ROWS`, `MOBILE_OFFER`, `BUSINESS_PLANS`, `BUSINESS_SOLUTIONS`, `SUPPORT_CENTER`, `FAQ_ITEMS`, `ADHESION_WORKFLOW_CONFIG`, `publicAsset`, `buildWhatsAppUrl`, `formatCep` e `generateToaiProtocol`.
