import { useEffect } from "react";
import { ThemeProvider, useTheme } from "../../src/frameworks/react/providers/theme-provider.js";
import { diagnosticsStore } from "../diagnostics/diagnostics-store.js";
import { ComponentLabPage } from "./ComponentLabPage.js";
import { FrameworkSelectionPage } from "./FrameworkSelectionPage.js";
import { ReactExplorerPage } from "./ReactExplorerPage.js";
import { useWorkbenchRouter } from "./router.js";

function WorkbenchShell() {
  const { route, navigate } = useWorkbenchRouter();
  const { resolvedTheme, toggleTheme } = useTheme();

  useEffect(() => {
    return diagnosticsStore.installGlobalInstrumentation();
  }, []);

  return (
    <div className="wb-shell">
      <header className="wb-topbar">
        <nav aria-label="Breadcrumb" className="wb-breadcrumbs">
          <button type="button" className="wb-crumb-link" onClick={() => navigate("/")}>
            Minion2Web
          </button>
          {route.kind === "react-explorer" ? (
            <>
              <span className="wb-crumb-sep">/</span>
              <span className="wb-crumb-current">react</span>
            </>
          ) : null}
          {route.kind === "react-component" ? (
            <>
              <span className="wb-crumb-sep">/</span>
              <button type="button" className="wb-crumb-link" onClick={() => navigate("/react")}>
                react
              </button>
              <span className="wb-crumb-sep">/</span>
              <span className="wb-crumb-current">{route.slug}</span>
            </>
          ) : null}
        </nav>

        <div className="wb-topbar-actions">
          <button type="button" className="wb-btn" onClick={toggleTheme} data-testid="theme-toggle">
            Theme: {resolvedTheme}
          </button>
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
            <h1 className="wb-title">Route not found</h1>
            <p className="wb-subtitle">
              The route <span className="wb-mono">{route.pathname}</span> does not correspond to a
              development laboratory view.
            </p>
          </header>
          <button type="button" className="wb-btn" onClick={() => navigate("/")}>
            Go to framework selection
          </button>
        </main>
      ) : null}
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider defaultMode="light">
      <WorkbenchShell />
    </ThemeProvider>
  );
}
