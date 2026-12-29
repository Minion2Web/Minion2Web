import { useCallback, useEffect, useState } from "react";
import type { ThemeMode } from "../../src/core/types/index.js";
import { Badge, Button, Separator } from "../../src/frameworks/react/index.js";
import { ThemeProvider, useTheme } from "../../src/frameworks/react/providers/theme-provider.js";
import { diagnosticsStore } from "../diagnostics/diagnostics-store.js";
import { ComponentLabPage } from "./ComponentLabPage.js";
import { ComponentPreviewPage } from "./ComponentPreviewPage.js";
import { FrameworkSelectionPage } from "./FrameworkSelectionPage.js";
import { BrandMark, ChevronRightIcon, MoonIcon, SunIcon } from "./icons.js";
import { ReactExplorerPage } from "./ReactExplorerPage.js";
import { useWorkbenchRouter } from "./router.js";

const THEME_STORAGE_KEY = "m2w-workbench-theme";

function readStoredTheme(): ThemeMode {
  if (typeof window === "undefined") {
    return "light";
  }
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted browsing contexts.
  }
  return "light";
}

function WorkbenchShell() {
  const { route, navigate } = useWorkbenchRouter();
  const { resolvedTheme, toggleTheme } = useTheme();

  useEffect(() => {
    return diagnosticsStore.installGlobalInstrumentation();
  }, []);

  if (route.kind === "react-component-preview") {
    return <ComponentPreviewPage slug={route.slug} onNavigate={navigate} />;
  }

  return (
    <div className="wb-shell">
      <header className="wb-topbar">
        <div className="wb-topbar-left">
          <nav aria-label="Breadcrumb" className="wb-breadcrumbs">
            <Button
              variant="ghost"
              size="sm"
              className="wb-brand-link"
              onClick={() => navigate("/")}
            >
              <BrandMark size={18} />
              <span>Minion2Web</span>
            </Button>
            <Badge variant="outline" size="sm" className="wb-lab-tag">
              Dev Lab
            </Badge>
            {route.kind === "react-explorer" ? (
              <>
                <Separator orientation="vertical" style={{ height: 14, marginInline: 2 }} />
                <span className="wb-crumb-current">react</span>
              </>
            ) : null}
            {route.kind === "react-component" ? (
              <>
                <span className="wb-crumb-sep" aria-hidden="true">
                  <ChevronRightIcon />
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="wb-crumb-link"
                  onClick={() => navigate("/react")}
                >
                  react
                </Button>
                <span className="wb-crumb-sep" aria-hidden="true">
                  <ChevronRightIcon />
                </span>
                <span className="wb-crumb-current">{route.slug}</span>
              </>
            ) : null}
          </nav>
        </div>

        <div className="wb-topbar-actions">
          <Button
            variant="secondary"
            size="sm"
            onClick={toggleTheme}
            data-testid="theme-toggle"
            aria-label={`Switch theme (currently ${resolvedTheme})`}
          >
            {resolvedTheme === "dark" ? <SunIcon /> : <MoonIcon />}
            <span>{resolvedTheme === "dark" ? "Light" : "Dark"}</span>
          </Button>
        </div>
      </header>

      {route.kind === "frameworks" ? <FrameworkSelectionPage onNavigate={navigate} /> : null}
      {route.kind === "react-explorer" ? <ReactExplorerPage onNavigate={navigate} /> : null}
      {route.kind === "react-component" ? (
        <ComponentLabPage slug={route.slug} onNavigate={navigate} />
      ) : null}
      {route.kind === "not-found" ? (
        <main className="wb-page">
          <header className="wb-page-header">
            <span className="wb-page-eyebrow">404</span>
            <h1 className="wb-title">Route not found</h1>
            <p className="wb-subtitle">
              The route <span className="wb-code-chip">{route.pathname}</span> does not correspond
              to a development laboratory view.
            </p>
          </header>
          <Button variant="outline" size="sm" onClick={() => navigate("/")}>
            Go to framework selection
          </Button>
        </main>
      ) : null}
    </div>
  );
}

export function App() {
  const [themeMode, setThemeMode] = useState<ThemeMode>(readStoredTheme);

  const handleModeChange = useCallback((nextMode: ThemeMode) => {
    setThemeMode(nextMode);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextMode);
    } catch {
      // Ignore storage access errors in restricted browsing contexts.
    }
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY) {
        return;
      }
      if (event.newValue === "light" || event.newValue === "dark") {
        setThemeMode(event.newValue);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return (
    <ThemeProvider mode={themeMode} onModeChange={handleModeChange}>
      <WorkbenchShell />
    </ThemeProvider>
  );
}
