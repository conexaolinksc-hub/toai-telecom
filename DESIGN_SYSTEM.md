# Toaí Telecom — Design System v2 (Padrão Estúdio Autoral)

> **Diretriz Criativa v2:** Sair definitivamente da aparência de *"dashboard SaaS cheio de caixinhas e texto"* e elevar o site da **Toaí Telecom** ao padrão dos melhores estúdios autorais brasileiros (**3D Telecom**, **Total Plast**, **Vitta Laranja**, **Açosul** e **Aventa**), preservando o DNA oficial da marca (`#041984`, `#020F53`, `#1584E8`, `#ED6306`) e a moldura de 5 etapas da **Assinatura Assistida**.

---

## 1. Os 6 Pilares da Direção de Arte v2

1. **Tipografia com Personalidade da Marca (`Rubik` + `Instrument Sans`):**
   - `--font-display: 'Rubik'` (`400`, `500`, `600`, `700`, `800`) — herda os cantos *squircle* sutilmente arredondados e o `a` de dois andares da logomarca `toaí`, entregando algarismos monumentais (`100` / `300` / `600 Mega`, `R$ 99,90`) sem parecer infantil nem clichê de IA.
   - `--font-body: 'Instrument Sans'` (`400`, `500`, `600`, `700`) — a mesma família limpa e contemporânea da referência de telecom **3D Telecom**.
   - **Contraste interno de peso nas manchetes (`.heading-editorial`):** Títulos em `400 Regular` com palavras-chave em `<strong>` (`700 Bold`) ou `<em>` (`700 Bold` em `--brand-blue` / `--brand-blue-soft`), criando ritmo visual imediato.
2. **Logo Limpa no Header (`/brand/logo-wordmark.svg`):**
   - Regra expressa do usuário: no cabeçalho principal usar **apenas a palavra estilizada `toaí`** (`/brand/logo-wordmark.svg`), sem caixa ao redor e sem o subtítulo `Telecom`, com altura generosa e respiro.
3. **Formas Proprietárias Derivadas da Marca (*Brand Shapes*):**
   - O **arco do sorriso** (`/brand/smile-arc.svg`) e o **squircle** da Toaí viram arquitetura de página: banner principal emoldurado (`--radius-banner: clamp(28px, 3.8vw, 48px)`), cantos assimétricos (`--radius-asymmetric: 48px 16px 48px 16px`, `--radius-smile-card: 24px 24px 24px 64px`) e aberturas/fechamentos curvos de seção (`--radius-arch-top: 48px 48px 0 0`, `--radius-arch-bottom: 0 0 48px 48px`).
4. **Quebra de Moldura (`Pop-out`) com a Embaixadora 4K em Alfa:**
   - Recortes transparentes de estúdio (`/images/embaixadora-hero.webp` e `/images/embaixadora-b2b.webp`) prontos para emergir por cima de arcos concêntricos e bordas superiores de banners/cards (`.card--popout`), exatamente como na **3D Telecom** e **Açosul**.
5. **Fim das "Caixinhas com Borda Cinza":**
   - Grid amplo `--container-max: 1320px` e respiro vertical `--section-space: clamp(80px, 8.5vw, 120px)`.
   - Cards flutuam por **puro contraste tonal de superfície** (`#F3F6FC` sobre `#FFFFFF` e `#FFFFFF` sobre `#F3F6FC`, `border: 0`). Listas e FAQs usam divisores finos abertos (`.hairline-list` / `.hairline-row`) em vez de pilhas de retângulos engessados.
   - **Hierarquia rigorosa de conversão:** **NO MÁXIMO 1 botão `--cta-orange` (`.btn--cta`) visível por dobra!** Demais ações usam `.btn--navy`, `.btn--outline` ou `.circle-arrow`.
6. **Metade do Texto, Dobro do Impacto (450–700 palavras na home):**
   - Máx. 4 itens curtos por plano (sem repetir Download/Upload/Wi-Fi em dois lugares), títulos diretos de 4 a 7 palavras e seção **"Sinergia: 04 → 01"** exibindo as **4 logomarcas oficiais reais** sobre cápsulas brancas padronizadas (`.founder-pill`).

---

## 2. Tokens Principais (`src/design-system/tokens.css`)

- **Superfícies (75%):** `--surface-primary: #FFFFFF` · `--surface-secondary: #F3F6FC` · `--surface-tint: #E8F2FF` · `--surface-warm: #FFF6F0`
- **Marca (20%):** `--brand-navy: #041984` (`--brand-navy-hover: #092B9E`) · `--brand-navy-deep: #020F53` · `--brand-blue: #1584E8` · `--brand-blue-soft: #8DC9FF`
- **Conversão Exclusiva (5% — máx. 1 por dobra):** `--cta-orange: #ED6306` (`--cta-orange-hover: #D95800`)
- **Escala Tipográfica (Piso estrito `12px` / `0.75rem`):**
  - `--text-h1: clamp(2.35rem, 4.6vw, 4.05rem)` (`lh: 1.05`, `-0.025em`)
  - `--text-h2: clamp(2rem, 3.6vw, 3.25rem)` (`lh: 1.10`, `-0.02em`)
  - Inputs `.field-input`: sempre `1rem` (`16px`).
- **Botões Pill & Microinterações (`src/design-system/components.css`):**
  - `.btn`: `border-radius: 9999px`, `min-height: 50px`, `padding: 0 28px`, curva `cubic-bezier(0.22, 1, 0.36, 1)` (`250ms`).
  - No `:hover` de `.btn`, ícones `.btn__arrow` / `.lucide-arrow-right` deslizam `translateX(4px)` e ícones `.btn__arrow-diag` / `.lucide-arrow-up-right` rotacionam `-45deg`.
  - `.circle-arrow`: botão/indicador circular `44x44px` cuja seta `↗` rotaciona `-45deg` e preenche em `--brand-blue` no hover do card/linha.

---

## 3. Manifesto Completo de Ativos v2 (`public/`)

> **Regra Vite (`base: './'`):** Em tags estáticas `<template>`, use `src="/brand/..."` ou `src="/images/..."`. Em binds JS/CSS dinâmicos, use `publicAsset('...')` de `src/data/siteData.js`.

### 3.1. Marca Toaí (`public/brand/`)
| Arquivo | Uso Recomendado |
| :--- | :--- |
| `/brand/logo-wordmark.svg` | **Obrigatório no `SiteHeader`** — apenas `toaí` estilizado (`to` `#041984` + `aí` `#1584E8`), sem caixa e sem `Telecom`. |
| `/brand/logo-wordmark-white.svg` | Wordmark `toaí` negativo (`to` `#FFFFFF` + `aí` `#1584E8`) para rodapé/superfícies escuras. |
| `/brand/symbol-smile.svg` / `/brand/symbol-smile-white.svg` | Símbolo isolado (`t` + sorriso, sem moldura) nas versões positiva e negativa para selos e marcas d'água. |
| `/brand/smile-arc.svg` | **Assinatura gráfica pura:** apenas o arco do sorriso azul (`#1584E8`) em curvas Bézier perfeitas para sublinhados curvos e arcos monumentais em camadas atrás da embaixadora. |
| `/brand/logo-positive.svg` / `/brand/logo-negative.svg` | Assinaturas horizontais completas com `TELECOM` (quando necessário em documentos/modal). |
| `/brand/favicon.svg` / `/brand/favicon.png` | Favicon oficial squircle. |

### 3.2. As 4 Logos Oficiais das Marcas Formadoras (`public/brand/founders/`)
Sempre renderizar sobre `.founder-pill` (`#FFFFFF`, `height: 82px`, `border-radius: 20px`) na seção **"Sinergia: 04 → 01"**:
| Marca | Arquivo Principal | Formato / Tratamento |
| :--- | :--- | :--- |
| **NV7 Telecom** | `/brand/founders/nv7.webp` (`.png`) | Oficial transparente recortada no bbox exato (`25.5 KB`). |
| **Conect Mais Telecom** | `/brand/founders/conect-mais.webp` (`.png`) | Oficial grafite + vermelho com desmixagem subpixel em alfa puro sem halo (`12.9 KB`). |
| **Conexão Link** | `/brand/founders/conexao-link.svg` | Vetorial oficial 100% transparente (`12.6 KB`). |
| **WVN Fibra** | `/brand/founders/wvn-fibra.webp` (`.png`) | Oficial transparente recortada no bbox exato (`17.2 KB`). |

### 3.3. Embaixadora 4K em Alfa & Fotografias (`public/images/`)
| Arquivo | Dimensões | Peso | Papel Editorial |
| :--- | :---: | :---: | :--- |
| `/images/embaixadora-hero.webp` | `808×1260` (RGBA) | `146.2 KB` | **Protagonista pop-out da Hero** — sorriso espontâneo segurando óculos azuis, base reta pronta para ancorar sobre arcos da Toaí. |
| `/images/embaixadora-b2b.webp` | `778×1260` (RGBA) | `164.5 KB` | **Protagonista pop-out B2B / CTA** — olhar confiante sobre os óculos azuis, recorte de estúdio sem fundo. |
| `/images/atendimento-toai.webp` | `1024×776` | `116.8 KB` | Foto real da central de atendimento Toaí Telecom (`96% satisfação`, `02:18 espera`). |
| `/images/casa-conectada.webp` | `1280×960` | `142.6 KB` | Cena residencial luminosa sem artefatos. |
| `/images/empresas-operacao.webp` | `900×1202` | `153.9 KB` | Operação empresarial em estúdio. |
| `/images/eventos-conexao.webp` | `1440×636` | `149.7 KB` | Transmissão e conectividade ao vivo para eventos. |
| `/images/hero-familia.webp` | `1520×760` | `134.3 KB` | Foto lifestyle complementar. |

---

## 4. Contratos de Dados (`src/data/siteData.js`) & Componentes (`src/App.vue`)

- **`ORIGIN_STORY`:** Contém `conceptTitle: 'Sinergia: 04 → 01'`, `headline`, `description` enxuta e `founders` (array com os 4 objetos `{ id, name, logo, logoFallback, aspect }`).
- **`ADHESION_WORKFLOW_CONFIG`:** Atualizado conforme `Diagrama wizard TOAI.drawio.pdf`, adotando o bureau **`TEIAH`** (`creditBureau: 'TEIAH'`, `creditCheckLabel: 'Consultar crédito na TEIAH'`).
- **Contratos `props`/`emits` em `src/App.vue`:** Mantidos 100% estáveis (`SiteHeader`, `HeroSection`, `PlansSection`, `ServiceConstellation`, `SupportSection`, `BusinessSection`, `FaqSection`, `SiteFooter`, `SubscriptionAssistant`, `B2bModal`).
