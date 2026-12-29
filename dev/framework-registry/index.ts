import type { AvailabilityStatus, FrameworkId } from "../../src/core/types/index.js";

export interface FrameworkRegistryEntry {
  readonly id: FrameworkId;
  readonly name: string;
  readonly status: AvailabilityStatus;
  readonly route: string | null;
  readonly versionCompatibility: string;
  readonly summary: string;
  readonly architectureNote: string;
}

export const FRAMEWORK_REGISTRY: readonly FrameworkRegistryEntry[] = [
  {
    id: "react",
    name: "React",
    status: "available",
    route: "/react",
    versionCompatibility: "^18.2.0 || ^19.0.0",
    summary:
      "Initial production implementation with React 19 compatibility, native attribute forwarding, CSS token theming, and Tailwind CSS v4 interoperability.",
    architectureNote: "Implemented in src/frameworks/react/ with subpath tree-shakeable exports.",
  },
  {
    id: "angular",
    name: "Angular",
    status: "planned",
    route: null,
    versionCompatibility: ">=19.0.0 (planned)",
    summary:
      "Standalone directive and component primitives aligned with shared Minion2Web contracts and CSS tokens.",
    architectureNote:
      "Target location: src/frameworks/angular/ using Angular-native signals and CDK/Aria where appropriate.",
  },
  {
    id: "vue",
    name: "Vue",
    status: "planned",
    route: null,
    versionCompatibility: ">=3.5.0 (planned)",
    summary:
      "Idiomatic Vue 3 SFC/Composition API components consuming shared core contracts and compiled CSS.",
    architectureNote: "Target location: src/frameworks/vue/.",
  },
  {
    id: "svelte",
    name: "Svelte",
    status: "planned",
    route: null,
    versionCompatibility: ">=5.0.0 (planned)",
    summary:
      "Idiomatic Svelte 5 runes-based components sharing tokens and accessibility contracts.",
    architectureNote: "Target location: src/frameworks/svelte/.",
  },
  {
    id: "solid",
    name: "Solid",
    status: "planned",
    route: null,
    versionCompatibility: ">=1.9.0 (planned)",
    summary: "Fine-grained reactive SolidJS primitives using native JSX attribute forwarding.",
    architectureNote: "Target location: src/frameworks/solid/.",
  },
  {
    id: "elements",
    name: "Lit / Web Components",
    status: "planned",
    route: null,
    versionCompatibility: "Lit >=3.2.0 (planned)",
    summary: "Framework-neutral custom elements for universal HTML and micro-frontend consumption.",
    architectureNote: "Target location: src/frameworks/elements/.",
  },
  {
    id: "vanilla",
    name: "Vanilla TypeScript",
    status: "planned",
    route: null,
    versionCompatibility: "ES2022+ (planned)",
    summary:
      "Zero-framework headless DOM behavior controllers paired with Minion2Web token stylesheets.",
    architectureNote: "Shared utilities and contracts are already available via minion2web/core.",
  },
] as const;

export function getFrameworkById(id: FrameworkId): FrameworkRegistryEntry | undefined {
  return FRAMEWORK_REGISTRY.find((entry) => entry.id === id);
}
