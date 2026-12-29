# Internal Development Environment (`dev/`)

The `dev/` directory implements the private local-first component development laboratory for Minion2Web. It is strictly excluded from published npm packages and is not a public documentation website.

## Starting the Laboratory

```bash
bun run dev
# or
npm run dev
```

Options:

- `HOST` / `--host <host>` (default `localhost`)
- `PORT` / `--port <port>` (default `5173`; automatically falls back to the next available port if busy)
- `--no-open` / `BROWSER=none` to suppress automatic browser launch

## Routes

- `/` — **Framework Selection**: Lists all target frameworks from `dev/framework-registry/index.ts`. Only frameworks with `status: "available"` (currently React) navigate into an explorer.
- `/react` — **React Component Explorer**: Searchable (`/` shortcut) directory grouped by category, displaying implementation status, recorded test status (`dev/fixtures/test-status.json`), and recorded benchmark metrics (`benchmarks/results/latest.json`).
- `/react/:componentName` — **Component Laboratory**: Dedicated workbench with live component preview canvas, interactive prop controls, state showcase matrix, live JSX & props reference inspection, development diagnostics, and component metadata.

## Diagnostics Architecture

`dev/diagnostics/` is development-only and never imported by `src/`:

- `ComponentErrorBoundary` isolates preview rendering failures and displays recovery controls.
- `diagnosticsStore` records boundary errors, `console.error`/`console.warn` (always forwarding to native console), `window` `error` and `unhandledrejection` events, Vite HMR `vite:error` payloads, and recorded test failures.
- Each entry displays severity, source, message, stack trace, source location, component slug, and ISO timestamp, with a one-click clear control.

## Benchmarks Integration

Run `bun run benchmark` to measure production bundle sizes, tree-shaking effectiveness, and 8 production Chromium runtime scenarios, writing `benchmarks/results/latest.json` and `benchmarks/reports/latest.md`.
