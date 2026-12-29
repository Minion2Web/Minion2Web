# Contributing to Minion2Web

Thank you for contributing to Minion2Web.

## Before You Start

1. Read `context/PROJECT_CONTEXT.md`, `context/ARCHITECTURE.md`, and `context/COMPONENT_SPECIFICATION.md`.
2. **Use Bun for development.** `bun` is the repository's canonical package manager, and `bun.lock` is the only accepted lockfile. Do not commit `package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, or `bun.lockb` (consumers installing `minion2web` from npm can still use any package manager).
3. Ensure `bun install` succeeds and `bun run dev` starts the internal development laboratory.

## Adding or Updating a Component

1. Create a folder under `src/frameworks/react/components/<slug>/` following `context/COMPONENT_SPECIFICATION.md`.
2. Define or update the component's accessibility contract in `src/core/contracts/index.ts`.
3. Author default CSS inside `@layer components` using `--m2w-*` CSS variables; never rely on `!important`.
4. Register the component in `dev/components/react-registry.tsx`, `src/frameworks/react/index.ts`, `src/styles/index.css`, `vite.config.ts`, and `package.json` `exports`.
5. Add unit/component tests (`<slug>.test.tsx`) and verify `axe-core` accessibility compliance.

## Pull Request Requirements

All pull requests must pass:

```bash
bun run lint
bun run typecheck
bun run test
bun run build
bun run package:check
```

Include a changeset under `.changeset/` for any user-facing change following Semantic Versioning.
