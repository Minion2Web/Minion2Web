# Agent Instructions (Minion2Web)

Before making architectural or component changes in this repository, read:

- `context/PROJECT_CONTEXT.md`
- `context/ARCHITECTURE.md`
- `context/DECISIONS.md`
- `context/COMPONENT_SPECIFICATION.md`
- `context/DEVELOPMENT_ENVIRONMENT.md`

## Mandatory Rules

1. **Preserve Repository Boundaries & Naming**: This repository is exclusively for the **Minion2Web** component library (npm package `minion2web`, lowercase per npm rules) and its internal development/testing/benchmarking infrastructure. Always write **Minion2Web** in prose, UI, and documentation, while keeping `package.json` `"name"` and npm import paths (`minion2web/...`) lowercase. Never create a public docs website, marketing site, or monorepo workspace here.
2. **Preserve Core Isolation**: Never import React, Angular, Vue, Svelte, Solid, Lit, Radix UI, or Sonner inside `src/core/`.
3. **Keep Development Infrastructure Private**: Never import from `dev/`, `tests/`, or `benchmarks/` inside `src/`, and ensure `package.json` `"files"` only ships `dist`, `README.md`, and `LICENSE`.
4. **Follow Component Conventions**: Place every component in its own folder under `src/frameworks/<framework>/components/<slug>/`, forward native HTML attributes and refs, merge classes with `cn()`, author default styles inside `@layer components` using `--m2w-*` CSS variables, and register in the central component registry.
5. **Protect Public API Compatibility**: Do not break existing exports, prop signatures, or CSS token names without documenting an ADR in `context/DECISIONS.md` and adding a changeset.
6. **Avoid Unnecessary Dependencies**: Prefer native HTML/CSS and minimal dependencies. Wrap any selective primitive behind Minion2Web's public API.
7. **Always Verify Before Finishing**: Run `bun run lint`, `bun run typecheck`, `bun run test`, `bun run build`, and `bun run package:check` (plus `bun run test:browser` when changing UI or workbench behavior).
