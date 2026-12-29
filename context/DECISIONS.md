# Architectural Decision Records (Minion2Web)

## ADR-001: Single-Repository Non-Monorepo with Package Subpath Exports

- **Decision**: Maintain a single repository with clear internal directories (`src/core`, `src/frameworks/react`, `dev`, `tests`, `benchmarks`) and expose framework/component entry points via `package.json` `exports` (`minion2web/core`, `minion2web/react`, `minion2web/react/button`, `minion2web/react/styles.css`).
- **Rationale**: Avoids unnecessary monorepo workspace tooling overhead while preserving strict module boundaries and per-component tree-shakeable entry points.

## ADR-002: Framework-Agnostic Shared Core

- **Decision**: `src/core/` contains only pure TypeScript types, component accessibility contracts, `cn()`, and token utilities. It must never import React or any UI framework.
- **Rationale**: Allows future Angular, Vue, Svelte, Solid, and Lit implementations to share design tokens, CSS, contracts, and utilities without rewriting the foundation. Enforced automatically by `tests/unit/core-boundaries.test.ts` and `scripts/validation/package-check.mjs`.

## ADR-003: CSS Custom Properties + Cascade Layers for Native CSS & Tailwind v4

- **Decision**: Author all styling using `--m2w-*` CSS custom properties inside `@layer theme, base, components, utilities;` with low-specificity `:where(...)` selectors, and ship compiled standalone CSS (`dist/styles.css`, `dist/tokens.css`).
- **Rationale**: Consumers do not need Tailwind installed to get full light/dark styling, yet Tailwind v4 `@layer utilities` classes override default component styles cleanly without `!important`.

## ADR-004: Selective Third-Party Primitives Behind Public Library API

- **Decision**: Keep core leaf components (`Button`, `Input`, `Badge`, `Separator`) dependency-free on native HTML elements. Wrap `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, and `sonner` selectively behind Minion2Web's own public APIs for complex modal focus-trap, roving-menu, and toast systems.
- **Rationale**: Avoids reinventing subtle accessibility focus/dismissal edge cases while preventing consumer lock-in to third-party internals and keeping leaf components lightweight via Rollup `preserveModules` tree-shaking.

## ADR-005: Production-Only Performance Benchmarking

- **Decision**: Run all runtime and bundle benchmarks against production minified builds (`dist/` + Vite production fixture) in an isolated Playwright Chromium context, reporting Browser Performance API timings separately from React Profiler metrics.
- **Rationale**: Development-mode React timings do not represent production performance, and React Profiler durations exclude browser layout/paint overhead.

## ADR-006: Dual Distribution Mode & Optional Peer Dependencies

- **Decision**: Support both compiled npm imports (`minion2web/react/*`) and a shadcn-style source-copy CLI (`minion2web init` / `minion2web add <component>` configured via `m2w.config.json`), backed by a generated `dist/registry/` manifest built from `src/`. Move heavy component-specific primitives (`@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `sonner`) into optional `peerDependencies` (`peerDependenciesMeta`).
- **Rationale**: Prevents `node_modules` bloat for consumers who only need leaf components (or future non-React frameworks), lets teams own and customize copied component source directly, and keeps compiled package mode available without duplicating component source.
