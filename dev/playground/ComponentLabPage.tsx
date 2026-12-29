import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  type ComponentRegistryEntry,
  type ControlValue,
  getReactCategories,
  getReactComponentBySlug,
  REACT_COMPONENT_REGISTRY,
} from "../components/react-registry.js";
import { diagnosticsStore } from "../diagnostics/diagnostics-store.js";
import { ComponentErrorBoundary } from "../diagnostics/error-boundary.js";
import { getComponentBenchmarkStatus, getComponentTestStatus } from "../fixtures/status-loader.js";

type InspectorTab = "props" | "states" | "code" | "diagnostics" | "metadata";

export interface ComponentLabPageProps {
  slug: string;
  onNavigate: (to: string) => void;
}

function FaultProbe({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error("Simulated component render error for diagnostics verification.");
  }
  return null;
}

export function ComponentLabPage({ slug, onNavigate }: ComponentLabPageProps) {
  const entry: ComponentRegistryEntry | undefined = getReactComponentBySlug(slug);
  const [sidebarQuery, setSidebarQuery] = useState("");
  const [activeTab, setActiveTab] = useState<InspectorTab>("props");
  const [propValues, setPropValues] = useState<Record<string, ControlValue>>(() =>
    entry ? { ...entry.defaultProps } : {},
  );
  const [simulateFault, setSimulateFault] = useState(false);

  const allDiagnostics = useSyncExternalStore(
    diagnosticsStore.subscribe,
    diagnosticsStore.getSnapshot,
    diagnosticsStore.getSnapshot,
  );

  useEffect(() => {
    diagnosticsStore.setActiveComponent(slug);
    return () => {
      diagnosticsStore.setActiveComponent(null);
    };
  }, [slug]);

  useEffect(() => {
    if (entry) {
      setPropValues({ ...entry.defaultProps });
      setSimulateFault(false);
    }
  }, [entry]);

  const componentDiagnostics = useMemo(
    () =>
      allDiagnostics.filter(
        (event) => event.componentSlug === slug || event.componentSlug === null,
      ),
    [allDiagnostics, slug],
  );

  const filteredSidebar = useMemo(() => {
    const needle = sidebarQuery.trim().toLowerCase();
    if (!needle) {
      return REACT_COMPONENT_REGISTRY;
    }
    return REACT_COMPONENT_REGISTRY.filter(
      (item) =>
        item.name.toLowerCase().includes(needle) || item.category.toLowerCase().includes(needle),
    );
  }, [sidebarQuery]);

  const categories = useMemo(() => {
    const all = getReactCategories();
    return all.filter((cat) => filteredSidebar.some((item) => item.category === cat));
  }, [filteredSidebar]);

  if (!entry) {
    return (
      <main className="wb-page">
        <header className="wb-page-header">
          <h1 className="wb-title">Component not found</h1>
          <p className="wb-subtitle">
            No React component with slug &ldquo;{slug}&rdquo; is registered in
            REACT_COMPONENT_REGISTRY.
          </p>
        </header>
        <button type="button" className="wb-btn" onClick={() => onNavigate("/react")}>
          Return to React explorer
        </button>
      </main>
    );
  }

  const codeExamples = entry.generateCode(propValues);
  const testStatus = getComponentTestStatus(entry.slug);
  const benchmarkStatus = getComponentBenchmarkStatus(entry.slug);

  const updateProp = (name: string, value: ControlValue) => {
    setPropValues((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="wb-lab-layout">
      <aside className="wb-sidebar" aria-label="React components navigation">
        <input
          type="search"
          aria-label="Filter sidebar components"
          placeholder="Search components..."
          value={sidebarQuery}
          onChange={(event) => setSidebarQuery(event.target.value)}
          className="wb-control-input"
          data-testid="sidebar-search"
        />
        {categories.map((category) => (
          <div key={category} className="wb-sidebar-group">
            <span className="wb-sidebar-label">{category}</span>
            {filteredSidebar
              .filter((item) => item.category === category)
              .map((item) => (
                <button
                  key={item.slug}
                  type="button"
                  className={`wb-sidebar-item ${
                    item.slug === entry.slug ? "wb-sidebar-item--active" : ""
                  }`}
                  aria-current={item.slug === entry.slug ? "page" : undefined}
                  onClick={() => onNavigate(`/react/${item.slug}`)}
                >
                  <span>{item.name}</span>
                  <span className="wb-mono" style={{ fontSize: 11, opacity: 0.65 }}>
                    {item.status}
                  </span>
                </button>
              ))}
          </div>
        ))}
      </aside>

      <main className="wb-workspace">
        <header className="wb-canvas-header">
          <div>
            <h1 className="wb-title" style={{ fontSize: 18 }}>
              {entry.name}
            </h1>
            <p className="wb-muted">{entry.description}</p>
          </div>
          <div className="wb-topbar-actions">
            <button
              type="button"
              className="wb-btn"
              onClick={() => {
                setPropValues({ ...entry.defaultProps });
                setSimulateFault(false);
              }}
            >
              Reset props
            </button>
          </div>
        </header>

        <section
          className="wb-preview-stage"
          aria-label={`${entry.name} live preview`}
          data-testid="lab-preview-stage"
        >
          <ComponentErrorBoundary
            componentSlug={entry.slug}
            resetKey={`${entry.slug}-${String(simulateFault)}-${JSON.stringify(propValues)}`}
          >
            <FaultProbe shouldThrow={simulateFault} />
            {entry.renderPreview(propValues)}
          </ComponentErrorBoundary>
        </section>

        <section className="wb-inspector" aria-label="Component inspector">
          <div className="wb-tabs" role="tablist" aria-label="Inspector views">
            {(
              [
                ["props", "Props"],
                ["states", "States"],
                ["code", "Code"],
                ["diagnostics", `Diagnostics (${componentDiagnostics.length})`],
                ["metadata", "Metadata"],
              ] as const
            ).map(([tabKey, label]) => (
              <button
                key={tabKey}
                type="button"
                role="tab"
                aria-selected={activeTab === tabKey}
                className={`wb-tab ${activeTab === tabKey ? "wb-tab--active" : ""}`}
                data-testid={`inspector-tab-${tabKey}`}
                onClick={() => setActiveTab(tabKey)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="wb-inspector-body" role="tabpanel">
            {activeTab === "props" ? (
              <div className="wb-controls-grid">
                {entry.controls.map((control) => {
                  const currentValue = propValues[control.name];
                  const controlId = `control-${entry.slug}-${control.name}`;

                  if (control.kind === "select") {
                    return (
                      <div key={control.name} className="wb-control">
                        <label htmlFor={controlId} className="wb-control-label">
                          {control.label}
                        </label>
                        <select
                          id={controlId}
                          className="wb-control-select"
                          value={typeof currentValue === "string" ? currentValue : ""}
                          onChange={(event) => updateProp(control.name, event.target.value)}
                          data-testid={`control-${control.name}`}
                        >
                          {control.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  }

                  if (control.kind === "boolean") {
                    return (
                      <div key={control.name} className="wb-control">
                        <span className="wb-control-label">{control.label}</span>
                        <label htmlFor={controlId} className="wb-control-checkbox">
                          <input
                            id={controlId}
                            type="checkbox"
                            checked={Boolean(currentValue)}
                            onChange={(event) => updateProp(control.name, event.target.checked)}
                            data-testid={`control-${control.name}`}
                          />
                          <span>{currentValue ? "true" : "false"}</span>
                        </label>
                      </div>
                    );
                  }

                  return (
                    <div key={control.name} className="wb-control">
                      <label htmlFor={controlId} className="wb-control-label">
                        {control.label}
                      </label>
                      <input
                        id={controlId}
                        type="text"
                        className="wb-control-input"
                        placeholder={control.placeholder}
                        value={typeof currentValue === "string" ? currentValue : ""}
                        onChange={(event) => updateProp(control.name, event.target.value)}
                        data-testid={`control-${control.name}`}
                      />
                    </div>
                  );
                })}
              </div>
            ) : null}

            {activeTab === "states" ? entry.renderStates() : null}

            {activeTab === "code" ? (
              <div className="wb-stack">
                <div>
                  <h2 className="wb-category-heading">Imports</h2>
                  <pre className="wb-code-block">{codeExamples.importPaths.join("\n")}</pre>
                </div>
                <div>
                  <h2 className="wb-category-heading">Active JSX</h2>
                  <pre className="wb-code-block" data-testid="live-code-snippet">
                    {codeExamples.basic}
                  </pre>
                </div>
                <div>
                  <h2 className="wb-category-heading">Tailwind / CSS Customization Example</h2>
                  <pre className="wb-code-block">{codeExamples.customized}</pre>
                </div>
                <div>
                  <h2 className="wb-category-heading">Props Reference</h2>
                  <table className="wb-component-table">
                    <thead>
                      <tr>
                        <th>Prop</th>
                        <th>Type</th>
                        <th>Default</th>
                        <th>Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      {codeExamples.propsReference.map((row) => (
                        <tr key={row.name}>
                          <td className="wb-mono">{row.name}</td>
                          <td className="wb-mono">{row.type}</td>
                          <td className="wb-mono">{row.defaultValue}</td>
                          <td>{row.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}

            {activeTab === "diagnostics" ? (
              <div className="wb-stack">
                <div className="wb-row-between">
                  <p className="wb-muted">
                    Captures React error boundary failures, console warnings/errors, runtime
                    exceptions, unhandled promise rejections, and HMR failures for{" "}
                    <span className="wb-mono">{entry.slug}</span>.
                  </p>
                  <div className="wb-topbar-actions">
                    <button
                      type="button"
                      className="wb-btn"
                      data-testid="diagnostics-trigger-fault"
                      onClick={() => setSimulateFault(true)}
                    >
                      Trigger boundary probe
                    </button>
                    <button
                      type="button"
                      className="wb-btn"
                      data-testid="diagnostics-clear"
                      onClick={() => {
                        setSimulateFault(false);
                        diagnosticsStore.clear(entry.slug);
                      }}
                    >
                      Clear diagnostics
                    </button>
                  </div>
                </div>

                {testStatus && testStatus.failed > 0 ? (
                  <div className="wb-diag-item wb-diag-item--error">
                    <strong>Recorded test failures ({testStatus.failed})</strong>
                    <pre className="wb-code-block">{testStatus.failureMessages.join("\n")}</pre>
                  </div>
                ) : null}

                {componentDiagnostics.length === 0 ? (
                  <p className="wb-muted" data-testid="diagnostics-empty">
                    No diagnostics recorded for {entry.name} in this session.
                  </p>
                ) : (
                  <div className="wb-diag-list" data-testid="diagnostics-list">
                    {componentDiagnostics.map((item) => (
                      <article
                        key={item.id}
                        className={`wb-diag-item ${
                          item.severity === "error" ? "wb-diag-item--error" : ""
                        }`}
                      >
                        <div className="wb-row-between">
                          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                            <span className={`wb-pill wb-pill--${item.severity}`}>
                              {item.severity}
                            </span>
                            <span className="wb-mono">{item.source}</span>
                            {item.componentSlug ? (
                              <span className="wb-mono">component:{item.componentSlug}</span>
                            ) : null}
                          </div>
                          <time className="wb-mono wb-muted">{item.timestamp}</time>
                        </div>
                        <div className="wb-mono">{item.message}</div>
                        {item.sourceLocation ? (
                          <div className="wb-mono wb-muted">Source: {item.sourceLocation}</div>
                        ) : null}
                        {item.stack ? <pre className="wb-code-block">{item.stack}</pre> : null}
                      </article>
                    ))}
                  </div>
                )}
              </div>
            ) : null}

            {activeTab === "metadata" ? (
              <div className="wb-stack">
                <table className="wb-component-table">
                  <tbody>
                    <tr>
                      <th>Component</th>
                      <td>{entry.name}</td>
                    </tr>
                    <tr>
                      <th>Category</th>
                      <td>{entry.category}</td>
                    </tr>
                    <tr>
                      <th>Implementation Status</th>
                      <td>
                        <span className={`wb-pill wb-pill--${entry.status}`}>{entry.status}</span>
                      </td>
                    </tr>
                    <tr>
                      <th>ARIA Role</th>
                      <td className="wb-mono">{entry.contract.accessibility.role}</td>
                    </tr>
                    <tr>
                      <th>Accessibility Notes</th>
                      <td>{entry.contract.accessibility.wcagNotes}</td>
                    </tr>
                    <tr>
                      <th>CSS Tokens</th>
                      <td className="wb-mono">{entry.contract.tokensUsed.join(", ")}</td>
                    </tr>
                    <tr>
                      <th>Recorded Test Status</th>
                      <td>
                        {testStatus ? (
                          <span className={`wb-pill wb-pill--${testStatus.status}`}>
                            {testStatus.passed}/{testStatus.total} passed
                          </span>
                        ) : (
                          <span className="wb-pill wb-pill--unrecorded">
                            Not yet recorded — run bun run test
                          </span>
                        )}
                      </td>
                    </tr>
                    <tr>
                      <th>Recorded Benchmark</th>
                      <td className="wb-mono">
                        {benchmarkStatus ? (
                          <span>
                            mount: {benchmarkStatus.metrics.mountDuration ?? "n/a"} ms | gzip:{" "}
                            {benchmarkStatus.metrics.bundleGzipBytes
                              ? `${(benchmarkStatus.metrics.bundleGzipBytes / 1024).toFixed(2)} kB`
                              : "n/a"}
                          </span>
                        ) : (
                          "Not yet recorded — run bun run benchmark"
                        )}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>
        </section>
      </main>
    </div>
  );
}
