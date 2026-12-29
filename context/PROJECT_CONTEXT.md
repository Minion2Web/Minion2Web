# Project Context: Minion2Web

## Identity

- **Product Name**: **Minion2Web**
- **npm Package Name / Repository Basename**: `minion2web` (lowercase per npm package naming requirements)
- **Repository Type**: Single-repository (non-monorepo) component library and internal engineering infrastructure.
- **Public Scope Boundary**: This repository contains ONLY the component library source, shared design-system foundation, build/packaging pipeline, internal development laboratory, test suite, production performance benchmarks, and engineering documentation. Public documentation sites, marketing websites, and community portals belong in separate repositories.

## Vision

Build a production-grade, performance-oriented, accessible, tree-shakeable, multi-framework component library.

- **Implemented Framework**: React (React 19 compatible, supporting `^18.2.0 || ^19.0.0`).
- **Planned Future Frameworks**: Angular, Vue, Svelte, Solid, Lit / Web Components, Vanilla TypeScript.

## Current Implementation Status

- **Shared Core (`src/core/`)**: Pure TypeScript types, component accessibility contracts, `cn()` (`clsx` + `tailwind-merge`), and CSS token helpers (`--m2w-*`). Zero UI framework dependencies.
- **Design Tokens & Styles (`src/tokens/`, `src/styles/`)**: Native CSS custom properties with light/dark themes organized in CSS Cascade Layers (`@layer theme, base, components, utilities;`) for seamless standalone CSS and Tailwind CSS v4 compatibility.
- **React Components (`src/frameworks/react/`)**: `Button`, `Input`, `Badge`, `Separator`, `Dialog`, `Dropdown`, `Toast`, `ThemeProvider`, and `useTheme`.
- **Internal Development Laboratory (`dev/`)**: Private Vite workbench with routes `/`, `/react`, and `/react/:componentName`, live interactive controls, state showcase, live code inspection, and development-only diagnostics.
- **Distribution & Benchmarks**: Multi-entry ESM + `.d.ts` + compiled CSS build (`dist/`), tarball inspection and isolated consumer verification (`package:check`), and production Chromium + Rollup bundle benchmark suite (`benchmark`).

## Non-Negotiable Architectural Constraints

1. `src/core/` must never import any UI framework or framework-specific primitive.
2. `dev/`, `tests/`, `benchmarks/`, `scripts/`, and `context/` must never be included in published package archives.
3. All components must forward native HTML attributes, refs, `className`, `id`, `style`, `data-*`, and `aria-*` attributes.
4. Consumers must not be forced to install Tailwind CSS to use compiled styles, while Tailwind CSS v4 utilities must cleanly override defaults without `!important`.
