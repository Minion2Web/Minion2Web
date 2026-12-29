# Component Specification: Minion2Web

Every component added to `src/frameworks/react/components/<slug>/` must adhere to this specification.

## Folder Structure

```text
src/frameworks/react/components/<slug>/
├── <slug>.tsx          # Component implementation (forwardRef + displayName)
├── <slug>.types.ts     # Public TypeScript prop & variant types
├── <slug>.variants.ts  # CVA variant definitions (when component has variants)
├── <slug>.styles.css   # Component CSS inside @layer components using --m2w-* tokens
├── <slug>.test.tsx     # React Testing Library unit/behavior tests
└── index.ts            # Public barrel export
```

## Public API Rules

1. **Native HTML Attributes**: Extend the appropriate native React HTML attribute interface (e.g., `ButtonHTMLAttributes<HTMLButtonElement>`, `Omit<InputHTMLAttributes<HTMLInputElement>, "size">`).
2. **Attribute & Ref Forwarding**: Always forward `ref`, `id`, `className`, `style`, `data-*`, `aria-*`, and native event handlers.
3. **Class Merging**: Compose base/variant classes with consumer `className` using `cn(...)` from `src/core/utilities/cn.ts`.
4. **Native Semantics**: Preserve native element semantics (e.g., `Button` defaults to `type="button"`). Do not expose invalid DOM attributes.
5. **Styling**: Place default styles inside `@layer components` using `:where(.m2w-<slug>...)` selectors and `--m2w-*` CSS custom properties. Never rely on `!important`.

## Accessibility Requirements

- Define a shared `ComponentContract` in `src/core/contracts/index.ts`.
- Verify zero `axe-core` WCAG AA violations in both Vitest (`tests/accessibility/`) and real Chromium light/dark themes (`tests/browser/`).
- Document keyboard interactions and ARIA attribute expectations.

## Registration & Export Checklist

1. Import `<slug>.styles.css` in `src/styles/index.css`.
2. Re-export from `src/frameworks/react/index.ts`.
3. Add build entry in `vite.config.ts` and subpath export in `package.json` (`./react/<slug>`).
4. Register the component in `dev/components/react-registry.tsx`.
5. Add unit/component tests and verify `bun run test`, `bun run build`, and `bun run package:check`.
