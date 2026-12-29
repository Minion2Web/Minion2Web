/**
 * Framework identifiers supported by the Minion2Web architecture.
 * React is the initial implemented target; others are architectural extension targets.
 */
export type FrameworkId = "react" | "angular" | "vue" | "svelte" | "solid" | "elements" | "vanilla";

/**
 * Availability state of a framework integration in the repository.
 */
export type AvailabilityStatus = "available" | "planned" | "experimental";

/**
 * Implementation maturity of an individual component.
 */
export type ComponentStatus = "stable" | "experimental" | "planned";

/**
 * Standard component taxonomy shared across framework integrations.
 */
export type ComponentCategory =
  "General" | "Inputs" | "Navigation" | "Overlays" | "Feedback" | "Data Display" | "Layout";

/**
 * Common size scale shared across interactive and display components.
 */
export type SizeToken = "sm" | "md" | "lg";

/**
 * Orientation token shared by linear layout and navigation components.
 */
export type Orientation = "horizontal" | "vertical";

/**
 * Theme preference modes supported by token stylesheets and providers.
 */
export type ThemeMode = "light" | "dark" | "system";

/**
 * Resolved concrete color scheme.
 */
export type ResolvedTheme = "light" | "dark";
