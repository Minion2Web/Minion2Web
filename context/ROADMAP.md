# Roadmap: Minion2Web

## Phase 1: Foundation (Completed)

- Single-repository architecture with framework-agnostic `src/core/` and `--m2w-*` CSS token system.
- React 19 component foundation: `Button`, `Input`, `Badge`, `Separator`, `Dialog`, `Dropdown`, `Toast`, and `ThemeProvider`.
- Internal Development Laboratory (`/`, `/react`, `/react/:slug`) with live controls, state showcase, code inspection, and diagnostics.
- Verified ESM + `.d.ts` + CSS distribution pipeline with isolated `.tgz` consumer validation.
- Production bundle analysis and 8-scenario Chromium runtime benchmark harness.

## Phase 2: Expanded React Component Coverage (Planned)

- **Inputs**: `Checkbox`, `Switch`, `Select`, `Textarea`, `RadioGroup`.
- **Navigation**: `Tabs`, `Breadcrumb`, `Pagination`.
- **Feedback & Overlays**: `Tooltip`, `Popover`, `Alert`, `Progress`.
- **Data Display**: `Table`, `Avatar`, `Skeleton`.

## Phase 3: Multi-Framework Expansion (Planned)

Each new framework integration will live in `src/frameworks/<framework>/`, reuse `src/core/`, `src/tokens/`, and `src/styles/`, register in `dev/framework-registry/`, and publish under its own subpath export (`minion2web/<framework>`):

- **Lit / Web Components** (`src/frameworks/elements/`) — universal HTML distribution.
- **Vue 3** (`src/frameworks/vue/`) — idiomatic Composition API components.
- **Svelte 5** (`src/frameworks/svelte/`) — idiomatic runes-based components.
- **Solid** (`src/frameworks/solid/`) — fine-grained reactive JSX components.
- **Angular** (`src/frameworks/angular/`) — standalone components evaluating Angular CDK / Angular Aria.
- **Vanilla TypeScript** (`src/frameworks/vanilla/`) — headless DOM controllers.
