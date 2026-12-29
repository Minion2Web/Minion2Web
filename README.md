# Minion2Web

A performance-oriented, accessible, tree-shakeable multi-framework component library starting with **React 19**, built on a framework-agnostic TypeScript core and native CSS custom properties.

> **Naming note**: The product name is **Minion2Web**. The npm package name (`minion2web`) and package import paths (`minion2web/react`, `minion2web/core`) are lowercase to satisfy npm package naming rules.

## Architecture Philosophy

- **Framework-Agnostic Core (`src/core/`)**: Pure TypeScript types, accessibility contracts, class merging (`clsx` + `tailwind-merge`), and `--m2w-*` CSS token utilities with zero UI framework imports.
- **Native CSS + Tailwind CSS v4 Compatibility**: Styles ship as standalone compiled CSS (`minion2web/react/styles.css` / `minion2web/styles.css`) inside `@layer theme, base, components, utilities;`. Consumers do not need Tailwind installed, and Tailwind v4 utility classes cleanly override component defaults without `!important`.
- **Modular & Tree-Shakeable**: Built as preserved ESM modules with TypeScript declarations (`.d.ts`) and per-component subpath exports (`minion2web/react/button`, `minion2web/react/input`, etc.).
- **Strict Repository Separation**: This repository contains only the component library and its private internal development/testing/benchmarking infrastructure (`dev/`, `tests/`, `benchmarks/`). Public documentation, marketing, and community websites live in separate repositories.

## Implemented React Components

- `Button` (`minion2web/react/button`)
- `Input` (`minion2web/react/input`)
- `Badge` (`minion2web/react/badge`)
- `Separator` (`minion2web/react/separator`)
- `Dialog` (`minion2web/react/dialog`)
- `Dropdown` (`minion2web/react/dropdown`)
- `Toast` / `Toaster` (`minion2web/react/toast`)
- `ThemeProvider` / `useTheme` (`minion2web/react`)

Planned future frameworks: Angular, Vue, Svelte, Solid, Lit / Web Components, and Vanilla TypeScript.

## Usage

### Option A: Copy-Owned Components via CLI (`m2w.config.json`)

Copy only the components you need into your own project folder and install only their required dependencies:

```bash
bunx minion2web init
bunx minion2web add button input
bunx minion2web list
```

`init` generates `m2w.config.json` in your project root:

```json
{
  "framework": "react",
  "typescript": true,
  "componentsDir": "src/components/m2w",
  "utilsDir": "src/lib/m2w",
  "stylesDir": "src/styles/m2w"
}
```

Adding `button` installs only `clsx`, `tailwind-merge`, and `class-variance-authority`. Heavy primitives (`@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `sonner`) are installed only when you add `dialog`, `dropdown`, or `toast`.

### Option B: Compiled Package Imports

```tsx
import "minion2web/react/styles.css";
import { Button } from "minion2web/react";
import { Input } from "minion2web/react/input";

export function Example() {
  return (
    <form className="flex gap-3">
      <Input id="email" type="email" placeholder="name@example.com" />
      <Button
        variant="primary"
        type="submit"
        className="rounded-full px-8 bg-blue-600 hover:bg-blue-700"
      >
        Continue
      </Button>
    </form>
  );
}
```

## Development Setup

```bash
bun install
bun run dev
# or
npm run dev
```

The internal development laboratory opens at `/` (framework selection), `/react` (React component explorer), and `/react/:componentName` (interactive component laboratory with controls, states, code inspection, and error diagnostics).

## Commands

| Command | Description |
| --- | --- |
| `bun run dev` / `npm run dev` | Start the internal development laboratory with HMR |
| `bun run build` | Build ESM modules, `.d.ts` declarations, and standalone CSS into `dist/` |
| `bun run test` | Run unit, component, integration, and `axe-core` accessibility tests |
| `bun run test:watch` | Run Vitest in interactive watch mode |
| `bun run test:coverage` | Run Vitest with V8 coverage reporting (`c8`) |
| `bun run test:browser` | Run Playwright browser E2E and live Chromium contrast accessibility tests |
| `bun run lint` | Run Biome lint and formatting checks |
| `bun run typecheck` | Type-check repository and library build declarations |
| `bun run format` | Format source files with Biome |
| `bun run benchmark` | Run production bundle analysis and 8 Chromium runtime benchmark scenarios |
| `bun run benchmark:report` | Generate `benchmarks/reports/latest.md` from `benchmarks/results/latest.json` |
| `bun run pack` | Build and create the `.tgz` package archive in `artifacts/packages/` |
| `bun run package:check` | Validate tarball contents, exports, core isolation, and isolated consumer build + render |
| `bun run release:check` | Verify release metadata, changeset config, lint, types, tests, build, and package |

## Engineering Documentation

- [Project Context](context/PROJECT_CONTEXT.md)
- [Architecture](context/ARCHITECTURE.md)
- [Architectural Decisions](context/DECISIONS.md)
- [Component Specification](context/COMPONENT_SPECIFICATION.md)
- [Development Environment](context/DEVELOPMENT_ENVIRONMENT.md)
- [Roadmap](context/ROADMAP.md)
- [Contributing Guide](CONTRIBUTING.md)

## License

MIT — see [LICENSE](LICENSE).
