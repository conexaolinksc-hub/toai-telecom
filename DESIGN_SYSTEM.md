# Toaí Telecom: Design System v3 (Gemini Frontend Design)

> **Diretriz Mestra v3:** Evolução integral guiada por `gemini-frontend-design/SKILL.md`: abertura arquitetural sem template 50/50 engessado, disciplina estrita de **3 tamanhos tipográficos abaixo da Hero**, **zero eyebrows ou chips decorativos**, separação arquitetural por espaço/hairlines/superfícies tonais e higiene total de copy e transições.

---

## 1. Disciplina Tipográfica Estrita (`SKILL.md` §1 & §5)

- **Máximo de 2 famílias tipográficas** (ambas com `font-variant-numeric: tabular-nums`; **zero 3ª fonte monospace** para preços, cronômetros ou protocolos):
  - `--font-display: 'Rubik'` (`400;500;600;700;800`)
  - `--font-body: 'Instrument Sans'` (`400;500;600;700`)
- **Exatamente 3 degraus de tamanho abaixo da Hero (`src/design-system/tokens.css`):**
  1. `--text-heading: clamp(2rem, 3.6vw, 3.25rem)` (`line-height: 1.08`, `letter-spacing: -0.03em`) para `<h2>` de seção e números protagonistas de velocidade/preço.
  2. `--text-body: 1rem` (`16px`, `line-height: 1.55`) para **todos** os parágrafos, **todas** as listas de benefícios, **todos** os `<h3>` (diferenciados por peso `Rubik 700` e cor `--brand-navy`, nunca por tamanhos `18px–24px`), **todos** os botões e **todos** os inputs (`16px`).
  3. `--text-sm: 0.875rem` (`14px`, `line-height: 1.45`) para metadados compactos, unidades (`R$`, `/mês`), notas e rodapé (**zero texto `< 13px` em toda a página**).
- **Token isento exclusivo para a 1ª dobra:**
  - `--text-hero: clamp(3.25rem, 8.2vw, 7.25rem)` (`line-height: 0.94`, `letter-spacing: -0.04em`) para o `<h1>` monumental da Hero.
- **Sentence case obrigatório:** Todos os rótulos de navegação, tabelas, controles e botões usam *sentence case* (`Planos`, `Sinergia`, `Atendimento`, `Empresas`, `Dúvidas`, `Área do cliente`). **Proibido** usar micro-rótulos `ALL CAPS` espaçados.

---

## 2. Higiene de UI, Separação Arquitetural e Movimento (`SKILL.md` §2, §3 & §4)

1. **Zero poluição decorativa pré-título:**
   - Seções começam **diretamente pelo `<h1>` ou `<h2>`**.
   - **Proibidos** `.eyebrow` / `.kicker` acima de títulos, **proibidos** chips/badges decorativos não-interativos (arredondados ou retangulares) sobre fotos ou dentro de cards, **proibida** numeração decorativa (`01`, `02`, `[01 / 02]`) em seções não-sequenciais e **proibidas** barras de KPI/especificações no rodapé da Hero.
2. **Zero "button walls" e zero gaiolas aninhadas ("card-in-card"):**
   - **No máximo 1 botão CTA primário por seção de conteúdo** (`--cta-orange: #ED6306`).
   - Para alternar modos ou segmentos (ex.: `Para sua casa` / `Para sua empresa`), usar controle de seleção conectado não-botão (`.segmented-control` + `.segmented-control__option` com `role="tablist"` / `role="tab"`).
   - Agrupar informações por espaço em branco, divisores finos de `1px` (`.hairline-list` / `.hairline-row`) e contraste de superfície tonal (`#FFFFFF` vs `#F3F6FC`), sem aninhar caixas com borda dentro de outras caixas.
3. **Movimento calibrado e explícito:**
   - **Zero `transition: all`** em todo o projeto. Sempre declarar propriedades explícitas (`transform`, `opacity`, `background-color`, `border-color`, `color`, `box-shadow`) em `160ms–220ms cubic-bezier(0.22, 1, 0.36, 1)` e respeitar `@media (prefers-reduced-motion: reduce)`.
4. **Higiene estrita de copy:**
   - Títulos (`<h1>` a `<h3>`) inteiros (sem quebras `<br><em>`), diretos e liderados pelo benefício ao cliente (não por especificações brutas).
   - **Zero travessões (`—`) ou en-dashes espaçados (` – `)** em todo o HTML e JS gerado.
   - Preservação literal de **`Sinergia = 1>4`**, das 4 marcas reais (`NV7`, `Conect Mais`, `Conexão Link`, `WVN Fibra` via `.founder-tile`), dos 3 planos (`100`, `300`, `600 Mega`) e do bureau **`TEIAH`** no workflow de adesão.

---

## 3. Ativos Oficiais Prontos (`public/`)

- **Marca Toaí (`public/brand/`):**
  - `/brand/logo-completa.svg` e `/brand/logo-completa-white.svg` (`viewBox="0 0 968 327"`, derivados diretamente de `referencias/Logmarcas/Toai/Logo completa.svg`: assinatura principal do `SiteHeader` tanto em `y = 0` sobre o fundo escuro quanto após rolar sobre `#FFFFFF`, além de Sinergia `1>4`, Rodapé e Sidebar do Modal).
  - `/brand/logo-wordmark.svg` e `/brand/logo-wordmark-white.svg` (variante auxiliar somente com `toaí`).
  - `/brand/smile-arc.svg` (`viewBox="38 132 170 70"` sem corte) e `/brand/symbol-smile*.svg` (`viewBox="-4 -4 214 240"`).
- **Marcas Formadoras (`public/brand/founders/`):**
  - `/brand/founders/nv7.webp`, `/brand/founders/conect-mais.webp`, `/brand/founders/conexao-link.svg`, `/brand/founders/wvn-fibra.webp` (exibidas em `.founder-tile`).
- **Fotografias e Recortes 4K (`public/images/`):**
  - `/images/embaixadora-hero.webp` (`808×1260` RGBA), `/images/embaixadora-b2b.webp` (`778×1260` RGBA), `/images/atendimento-toai.webp` (`1024×776`), `/images/casa-conectada.webp`, `/images/empresas-operacao.webp`, `/images/eventos-conexao.webp`, `/images/hero-familia.webp`.

---

## 4. Contratos Estáveis em `src/App.vue` e `src/data/siteData.js`

- Todos os exports de `src/data/siteData.js` (`BRAND_INFO`, `CHANNELS`, `NAV_LINKS`, `RESIDENTIAL_PLANS`, `PLAN_COMPARISON_ROWS`, `BUSINESS_PLANS`, `BUSINESS_SOLUTIONS`, `ORIGIN_STORY`, `CONSTELLATION_CARDS`, `SUPPORT_CENTER`, `FAQ_ITEMS`, `ADHESION_WORKFLOW_CONFIG`, `publicAsset`, `buildWhatsAppUrl`, `formatCep`, `generateToaiProtocol`) e todos os contratos `props`/`emits` em `src/App.vue` permanecem 100% compatíveis.
