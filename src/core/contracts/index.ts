import type { ComponentCategory } from "../types/index.js";

/**
 * Keyboard interaction contract for a component.
 */
export interface KeyboardInteraction {
  readonly key: string;
  readonly description: string;
}

/**
 * Framework-agnostic accessibility expectations for a component.
 */
export interface AccessibilityContract {
  readonly role: string;
  readonly ariaAttributes: readonly string[];
  readonly keyboardInteractions: readonly KeyboardInteraction[];
  readonly wcagNotes: string;
}

/**
 * Shared component specification contract implemented consistently across frameworks.
 */
export interface ComponentContract {
  readonly slug: string;
  readonly name: string;
  readonly category: ComponentCategory;
  readonly description: string;
  readonly accessibility: AccessibilityContract;
  readonly tokensUsed: readonly string[];
}

export const buttonContract: ComponentContract = {
  slug: "button",
  name: "Button",
  category: "General",
  description:
    "Interactive button element supporting semantic variants, sizes, loading state, and native HTML button attributes.",
  accessibility: {
    role: "button (native <button>)",
    ariaAttributes: ["aria-busy", "aria-disabled", "aria-label", "aria-pressed"],
    keyboardInteractions: [
      { key: "Enter", description: "Activates the button when focused." },
      { key: "Space", description: "Activates the button on key release when focused." },
      { key: "Tab", description: "Moves keyboard focus to and from the button." },
    ],
    wcagNotes:
      "Preserves native <button> semantics with default type='button', visible focus-visible ring, and >= 4.5:1 foreground contrast across variants.",
  },
  tokensUsed: [
    "--m2w-primary",
    "--m2w-primary-foreground",
    "--m2w-secondary",
    "--m2w-secondary-foreground",
    "--m2w-danger",
    "--m2w-danger-foreground",
    "--m2w-border",
    "--m2w-radius-md",
    "--m2w-focus-ring",
  ],
};

export const inputContract: ComponentContract = {
  slug: "input",
  name: "Input",
  category: "Inputs",
  description:
    "Single-line text input control with size tokens, invalid state synchronization, and full native HTML input attribute forwarding.",
  accessibility: {
    role: "textbox (native <input>)",
    ariaAttributes: ["aria-invalid", "aria-describedby", "aria-label", "aria-labelledby"],
    keyboardInteractions: [
      { key: "Tab", description: "Moves focus into or out of the input field." },
      { key: "Character keys", description: "Inserts text when editable and enabled." },
    ],
    wcagNotes:
      "Always pair with a visible <label htmlFor> or aria-label. Synchronizes invalid prop with aria-invalid for assistive technologies.",
  },
  tokensUsed: [
    "--m2w-surface",
    "--m2w-foreground",
    "--m2w-muted-foreground",
    "--m2w-border",
    "--m2w-border-strong",
    "--m2w-danger",
    "--m2w-radius-md",
    "--m2w-focus-ring",
  ],
};

export const badgeContract: ComponentContract = {
  slug: "badge",
  name: "Badge",
  category: "Data Display",
  description:
    "Compact status and metadata label supporting semantic color variants and size tokens.",
  accessibility: {
    role: "inline text (native <span>)",
    ariaAttributes: ["aria-label", "role='status' (optional when live)"],
    keyboardInteractions: [],
    wcagNotes:
      "Non-interactive by default; never convey status by color alone—pair with clear text.",
  },
  tokensUsed: [
    "--m2w-primary",
    "--m2w-secondary",
    "--m2w-success-surface",
    "--m2w-warning-surface",
    "--m2w-danger-surface",
    "--m2w-radius-full",
  ],
};

export const separatorContract: ComponentContract = {
  slug: "separator",
  name: "Separator",
  category: "Layout",
  description:
    "Visual and optional semantic divider between sections or toolbar controls in horizontal or vertical orientation.",
  accessibility: {
    role: "none (when decorative) or separator (when semantic)",
    ariaAttributes: ["role", "aria-orientation"],
    keyboardInteractions: [],
    wcagNotes:
      "Set decorative={false} when the separator conveys a meaningful structural boundary to screen readers.",
  },
  tokensUsed: ["--m2w-border"],
};

export const dialogContract: ComponentContract = {
  slug: "dialog",
  name: "Dialog",
  category: "Overlays",
  description:
    "Accessible modal dialog window with backdrop, focus management, keyboard dismissal, and composable header/footer primitives.",
  accessibility: {
    role: "dialog",
    ariaAttributes: ["aria-modal", "aria-labelledby", "aria-describedby"],
    keyboardInteractions: [
      { key: "Escape", description: "Closes the open dialog and restores focus to trigger." },
      { key: "Tab / Shift+Tab", description: "Cycles focus within the dialog focus scope." },
    ],
    wcagNotes:
      "Requires a DialogTitle for accessible naming and traps focus while open, restoring focus to the invoking trigger on close.",
  },
  tokensUsed: [
    "--m2w-surface",
    "--m2w-foreground",
    "--m2w-border",
    "--m2w-backdrop",
    "--m2w-radius-lg",
    "--m2w-shadow-overlay",
  ],
};

export const dropdownContract: ComponentContract = {
  slug: "dropdown",
  name: "Dropdown",
  category: "Overlays",
  description:
    "Accessible contextual menu triggered by a button with keyboard navigation, separators, labels, and automatic positioning.",
  accessibility: {
    role: "menu / menuitem",
    ariaAttributes: ["aria-expanded", "aria-haspopup", "aria-disabled"],
    keyboardInteractions: [
      { key: "Enter / Space / ArrowDown", description: "Opens menu from trigger." },
      { key: "ArrowDown / ArrowUp", description: "Moves highlight between menu items." },
      { key: "Escape", description: "Closes the menu and returns focus to the trigger." },
    ],
    wcagNotes:
      "Follows WAI-ARIA Menu Button pattern with roving focus and automatic focus restoration.",
  },
  tokensUsed: [
    "--m2w-surface",
    "--m2w-foreground",
    "--m2w-muted",
    "--m2w-border",
    "--m2w-radius-md",
    "--m2w-shadow-overlay",
  ],
};

export const toastContract: ComponentContract = {
  slug: "toast",
  name: "Toast",
  category: "Feedback",
  description:
    "Transient status notification system wrapped behind the Minion2Web public API for non-blocking feedback.",
  accessibility: {
    role: "status / region (live region)",
    ariaAttributes: ["aria-live", "aria-atomic", "aria-label"],
    keyboardInteractions: [
      { key: "Alt+T", description: "Focuses the active toast viewport when supported." },
      { key: "Escape", description: "Dismisses the focused toast." },
    ],
    wcagNotes:
      "Use for non-critical transient feedback. Avoid putting essential actions solely inside auto-dismissing toasts.",
  },
  tokensUsed: [
    "--m2w-surface",
    "--m2w-foreground",
    "--m2w-border",
    "--m2w-radius-md",
    "--m2w-shadow-sm",
  ],
};

export const cardContract: ComponentContract = {
  slug: "card",
  name: "Card",
  category: "Layout",
  description:
    "Surface container primitive with composable header, title, description, content, and footer slots.",
  accessibility: {
    role: "generic container (native <div>)",
    ariaAttributes: ["aria-label", "aria-labelledby"],
    keyboardInteractions: [],
    wcagNotes:
      "Use semantic headings inside CardTitle and preserve clear foreground contrast against --m2w-surface.",
  },
  tokensUsed: ["--m2w-surface", "--m2w-border", "--m2w-border-strong", "--m2w-radius-lg"],
};

export const switchContract: ComponentContract = {
  slug: "switch",
  name: "Switch",
  category: "Inputs",
  description:
    "Accessible binary toggle switch built on a native checkbox input with role='switch' semantics.",
  accessibility: {
    role: "switch (native <input type='checkbox' role='switch'>)",
    ariaAttributes: ["aria-checked", "aria-label", "aria-labelledby", "aria-describedby"],
    keyboardInteractions: [
      { key: "Space", description: "Toggles the switch state when focused." },
      { key: "Tab", description: "Moves focus to and from the switch control." },
    ],
    wcagNotes:
      "Always pair with a visible <label htmlFor> or aria-label. Provides a clear focus-visible ring and state contrast.",
  },
  tokensUsed: [
    "--m2w-primary",
    "--m2w-primary-foreground",
    "--m2w-border-strong",
    "--m2w-focus-ring",
  ],
};

export const selectContract: ComponentContract = {
  slug: "select",
  name: "Select",
  category: "Inputs",
  description:
    "Styled native select dropdown supporting size tokens, invalid state synchronization, and full HTML select forwarding.",
  accessibility: {
    role: "combobox (native <select>)",
    ariaAttributes: ["aria-invalid", "aria-label", "aria-labelledby", "aria-describedby"],
    keyboardInteractions: [
      { key: "ArrowUp / ArrowDown", description: "Changes or navigates the selected option." },
      { key: "Space / Enter", description: "Opens the native option menu when focused." },
      { key: "Tab", description: "Moves focus to and from the select control." },
    ],
    wcagNotes:
      "Always pair with a visible <label htmlFor> or aria-label. Retains native OS/mobile accessibility behavior.",
  },
  tokensUsed: [
    "--m2w-surface",
    "--m2w-foreground",
    "--m2w-border-strong",
    "--m2w-danger",
    "--m2w-radius-md",
    "--m2w-focus-ring",
  ],
};

export const kbdContract: ComponentContract = {
  slug: "kbd",
  name: "Kbd",
  category: "Data Display",
  description: "Inline physical keycap element for displaying keyboard shortcuts.",
  accessibility: {
    role: "native <kbd>",
    ariaAttributes: ["aria-label"],
    keyboardInteractions: [],
    wcagNotes: "Uses the native <kbd> element for semantic keyboard shortcut hints.",
  },
  tokensUsed: [
    "--m2w-surface-subtle",
    "--m2w-foreground",
    "--m2w-border-strong",
    "--m2w-font-mono",
    "--m2w-radius-sm",
  ],
};

export const tabsContract: ComponentContract = {
  slug: "tabs",
  name: "Tabs",
  category: "Navigation",
  description:
    "Accessible tabbed interface built in-house with roving tabindex and full Arrow/Home/End keyboard navigation.",
  accessibility: {
    role: "tablist / tab / tabpanel",
    ariaAttributes: ["aria-selected", "aria-controls", "aria-labelledby", "aria-orientation"],
    keyboardInteractions: [
      { key: "ArrowRight / ArrowLeft", description: "Moves focus between tab triggers." },
      { key: "Home / End", description: "Moves focus to the first or last tab trigger." },
      { key: "Tab", description: "Moves focus from the active tab into its tab panel." },
    ],
    wcagNotes:
      "Links triggers and panels with deterministic IDs and supports both controlled and uncontrolled usage.",
  },
  tokensUsed: ["--m2w-surface", "--m2w-foreground", "--m2w-muted-foreground", "--m2w-border"],
};

export const sidebarContract: ComponentContract = {
  slug: "sidebar",
  name: "Sidebar",
  category: "Navigation",
  description:
    "Composable vertical navigation rail primitives for application layouts and component explorers.",
  accessibility: {
    role: "complementary / navigation (native <aside>)",
    ariaAttributes: ["aria-label", "aria-current"],
    keyboardInteractions: [
      { key: "Tab", description: "Moves focus sequentially through sidebar items." },
      { key: "Enter / Space", description: "Activates the focused navigation item." },
    ],
    wcagNotes:
      "Provide an accessible aria-label on Sidebar; active items automatically emit aria-current='page'.",
  },
  tokensUsed: [
    "--m2w-surface",
    "--m2w-surface-subtle",
    "--m2w-foreground",
    "--m2w-muted-foreground",
    "--m2w-border",
  ],
};

export const tableContract: ComponentContract = {
  slug: "table",
  name: "Table",
  category: "Data Display",
  description:
    "Responsive semantic data table primitives with crisp borders, header hierarchy, and subtle row hover.",
  accessibility: {
    role: "table / row / columnheader / cell (native HTML table)",
    ariaAttributes: ["aria-label", "aria-labelledby"],
    keyboardInteractions: [],
    wcagNotes:
      "Uses native <table>, <thead>, <tbody>, <th>, and <td> elements with horizontal scroll containment.",
  },
  tokensUsed: [
    "--m2w-surface",
    "--m2w-surface-subtle",
    "--m2w-foreground",
    "--m2w-muted-foreground",
    "--m2w-border",
    "--m2w-radius-lg",
  ],
};

export const codeBlockContract: ComponentContract = {
  slug: "code-block",
  name: "CodeBlock",
  category: "Data Display",
  description:
    "Structured monospace code panel with optional header bar, title label, and action slot.",
  accessibility: {
    role: "figure / preformatted code (<pre><code>)",
    ariaAttributes: ["aria-label"],
    keyboardInteractions: [],
    wcagNotes:
      "Renders scrollable monospace code inside <pre><code> while preserving keyboard scroll access.",
  },
  tokensUsed: [
    "--m2w-surface",
    "--m2w-surface-subtle",
    "--m2w-foreground",
    "--m2w-border",
    "--m2w-font-mono",
    "--m2w-radius-lg",
  ],
};

export const COMPONENT_CONTRACTS: Readonly<Record<string, ComponentContract>> = {
  button: buttonContract,
  input: inputContract,
  badge: badgeContract,
  separator: separatorContract,
  dialog: dialogContract,
  dropdown: dropdownContract,
  toast: toastContract,
  card: cardContract,
  switch: switchContract,
  select: selectContract,
  kbd: kbdContract,
  tabs: tabsContract,
  sidebar: sidebarContract,
  table: tableContract,
  "code-block": codeBlockContract,
};
