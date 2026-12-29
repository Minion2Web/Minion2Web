import type { ResolvedTheme, ThemeMode } from "../types/index.js";

/**
 * Canonical CSS custom property prefix derived from the Minion2Web identity.
 */
export const TOKEN_PREFIX = "m2w" as const;

/**
 * Formats a semantic token name into a CSS var() expression.
 * Accepts either bare names ("primary") or pre-prefixed names ("--m2w-primary").
 */
export function cssVar(tokenName: string, fallback?: string): string {
  const normalized = tokenName.startsWith("--")
    ? tokenName
    : `--${TOKEN_PREFIX}-${tokenName.replace(/^m2w-/, "")}`;

  return fallback ? `var(${normalized}, ${fallback})` : `var(${normalized})`;
}

/**
 * Normalizes a map of token overrides into CSS custom property key/value pairs
 * suitable for inline style props or root style assignment.
 */
export function createThemeVariables(
  overrides: Readonly<Record<string, string | number>>,
): Record<string, string> {
  const variables: Record<string, string> = {};

  for (const [key, value] of Object.entries(overrides)) {
    const normalizedKey = key.startsWith("--")
      ? key
      : `--${TOKEN_PREFIX}-${key.replace(/^m2w-/, "")}`;
    variables[normalizedKey] = String(value);
  }

  return variables;
}

/**
 * Resolves a ThemeMode ("light" | "dark" | "system") to a concrete theme.
 */
export function resolveTheme(mode: ThemeMode, prefersDark = false): ResolvedTheme {
  if (mode === "system") {
    return prefersDark ? "dark" : "light";
  }
  return mode;
}
