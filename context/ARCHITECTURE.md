# Architecture: Minion2Web

## Conceptual Layers

```mermaid
flowchart TD
  subgraph Core["Shared Core (Zero UI Framework Dependencies)"]
    Types["src/core/types"]
    Contracts["src/core/contracts"]
    Utils["src/core/utilities (cn, tokens)"]
    Tokens["src/tokens/*.css (--m2w-*)"]
    Styles["src/styles/index.css (@layer cascade)"]
  end

  subgraph Frameworks["Framework Integrations"]
    React["src/frameworks/react (Available)"]
    Future["angular / vue / svelte / solid / elements (Planned)"]
  end

  subgraph Distribution["Published Package (dist/)"]
    ESM["Tree-shakeable ESM + .d.ts"]
    CSS["dist/styles.css + dist/tokens.css"]
  end

  subgraph Private["Private Internal Infrastructure (Excluded from Package)"]
    DevLab["dev/ Internal Development Laboratory"]
    Tests["tests/ Unit, Integration, A11y, Browser"]
    Bench["benchmarks/ Production Runtime & Bundle Harness"]
  end

  React --> Core
  Future --> Core
  Core --> Distribution
  React --> Distribution
  DevLab --> React
  Tests --> React
  Bench --> Distribution
```

## Source Structure

- `src/core/`: Framework-agnostic TypeScript types, WAI-ARIA component contracts, `cn()`, and `--m2w-*` token helpers.
- `src/tokens/`: Native CSS custom properties (`colors`, `typography`, `spacing`, `radius`, `shadows`, `motion`) inside `@layer theme`.
- `src/styles/`: Declares `@layer theme, base, components, utilities;` and imports tokens, base rules, utility helpers, and component stylesheets.
- `src/frameworks/react/`: React 19 component suite, `ThemeProvider`, hooks, and component-scoped tests.

## Styling & Tailwind CSS v4 Interoperability

In CSS Cascade Level 5, unlayered rules override `@layer utilities`. To guarantee compatibility with both standalone CSS consumers and Tailwind CSS v4 consumers without `!important`:

1. `dist/styles.css` declares `@layer theme, base, components, utilities;`.
2. Design tokens live in `@layer theme`; component defaults live in `@layer components` using low-specificity `:where(...)` selectors.
3. Standalone CSS consumers override `@layer components` effortlessly using normal stylesheets or inline styles.
4. Tailwind CSS v4 consumers emit utilities in `@layer utilities`, which cleanly wins over `@layer components`, while `cn()` (`clsx` + `tailwind-merge`) resolves conflicting utility classes.

## Build & Distribution Pipeline

```mermaid
flowchart LR
  Src["src/"] --> ViteLib["Vite / Rollup (preserveModules)"]
  Src --> TscDts["tsc --emitDeclarationOnly"]
  SrcCss["src/styles/index.css"] --> NativeCss["dist/styles.css & dist/tokens.css"]
  ViteLib --> Dist["dist/"]
  TscDts --> Dist
  NativeCss --> Dist
  Dist --> Pack["npm pack (.tgz)"]
  Pack --> Check["package:check (Isolated Consumer + Chromium)"]
```

## Internal Development Laboratory Routing

```mermaid
flowchart LR
  Root["/ (Framework Selection)"] -->|"React (Available)"| Explorer["/react (Component Explorer)"]
  Root -.->|"Angular / Vue / Svelte / Solid / Lit / Vanilla (Planned)"| Disabled["Non-navigable until implemented"]
  Explorer --> Lab["/react/:slug (Component Laboratory)"]
  Lab --> Tabs["Props | States | Code | Diagnostics | Metadata"]
```
