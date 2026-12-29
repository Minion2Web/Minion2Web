import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ResolvedTheme, ThemeMode } from "../../../core/types/index.js";
import { resolveTheme } from "../../../core/utilities/tokens.js";

export interface ThemeContextValue {
  mode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  children: ReactNode;
  /**
   * Initial theme mode when uncontrolled.
   * @default "light"
   */
  defaultMode?: ThemeMode;
  /**
   * Controlled theme mode.
   */
  mode?: ThemeMode;
  /**
   * Callback invoked when mode changes.
   */
  onModeChange?: (mode: ThemeMode) => void;
  /**
   * When true, synchronizes data-theme on document.documentElement.
   * @default true
   */
  syncDocumentRoot?: boolean;
}

function getSystemPrefersDark(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function ThemeProvider({
  children,
  defaultMode = "light",
  mode: controlledMode,
  onModeChange,
  syncDocumentRoot = true,
}: ThemeProviderProps) {
  const [uncontrolledMode, setUncontrolledMode] = useState<ThemeMode>(defaultMode);
  const [prefersDark, setPrefersDark] = useState<boolean>(getSystemPrefersDark);

  const mode = controlledMode ?? uncontrolledMode;
  const resolvedTheme = resolveTheme(mode, prefersDark);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = (event: MediaQueryListEvent) => setPrefersDark(event.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, []);

  useEffect(() => {
    if (!syncDocumentRoot || typeof document === "undefined") {
      return;
    }
    document.documentElement.setAttribute("data-theme", resolvedTheme);
  }, [resolvedTheme, syncDocumentRoot]);

  const setMode = useCallback(
    (nextMode: ThemeMode) => {
      if (controlledMode === undefined) {
        setUncontrolledMode(nextMode);
      }
      onModeChange?.(nextMode);
    },
    [controlledMode, onModeChange],
  );

  const toggleTheme = useCallback(() => {
    setMode(resolvedTheme === "dark" ? "light" : "dark");
  }, [resolvedTheme, setMode]);

  const contextValue = useMemo<ThemeContextValue>(
    () => ({
      mode,
      resolvedTheme,
      setMode,
      toggleTheme,
    }),
    [mode, resolvedTheme, setMode, toggleTheme],
  );

  return <ThemeContext.Provider value={contextValue}>{children}</ThemeContext.Provider>;
}

ThemeProvider.displayName = "ThemeProvider";

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider.");
  }
  return context;
}
