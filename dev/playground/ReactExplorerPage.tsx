import { useEffect, useMemo, useRef, useState } from "react";
import { getReactCategories, REACT_COMPONENT_REGISTRY } from "../components/react-registry.js";
import { getComponentBenchmarkStatus, getComponentTestStatus } from "../fixtures/status-loader.js";

export interface ReactExplorerPageProps {
  onNavigate: (to: string) => void;
}

export function ReactExplorerPage({ onNavigate }: ReactExplorerPageProps) {
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) {
      return REACT_COMPONENT_REGISTRY;
    }
    return REACT_COMPONENT_REGISTRY.filter(
      (entry) =>
        entry.name.toLowerCase().includes(needle) ||
        entry.slug.toLowerCase().includes(needle) ||
        entry.category.toLowerCase().includes(needle) ||
        entry.description.toLowerCase().includes(needle),
    );
  }, [query]);

  const categories = useMemo(() => {
    const all = getReactCategories();
    return all.filter((cat) => filtered.some((item) => item.category === cat));
  }, [filtered]);

  return (
    <main className="wb-page">
      <header className="wb-page-header">
        <h1 className="wb-title">React Component Explorer</h1>
        <p className="wb-subtitle">
          Registered React components sourced directly from src/frameworks/react/components. Press{" "}
          <kbd className="wb-mono">/</kbd> to filter by component name, slug, or category.
        </p>
      </header>

      <div className="wb-search-bar">
        <input
          ref={searchRef}
          type="search"
          aria-label="Search React components"
          placeholder="Filter components (e.g. button, input, overlay)..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="wb-search-input"
          data-testid="explorer-search"
        />
        <span className="wb-mono wb-muted">
          {filtered.length} / {REACT_COMPONENT_REGISTRY.length} shown
        </span>
      </div>

      {categories.length === 0 ? (
        <p className="wb-muted">No registered components match &ldquo;{query}&rdquo;.</p>
      ) : (
        categories.map((category) => {
          const items = filtered.filter((entry) => entry.category === category);
          return (
            <section key={category} className="wb-category-section">
              <h2 className="wb-category-heading">{category}</h2>
              <table className="wb-component-table">
                <thead>
                  <tr>
                    <th>Component</th>
                    <th>Import</th>
                    <th>Status</th>
                    <th>Tests</th>
                    <th>Benchmark</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => {
                    const testStatus = getComponentTestStatus(item.slug);
                    const bench = getComponentBenchmarkStatus(item.slug);
                    return (
                      <tr key={item.slug} data-testid={`explorer-row-${item.slug}`}>
                        <td>
                          <div>
                            <button
                              type="button"
                              className="wb-component-link"
                              onClick={() => onNavigate(`/react/${item.slug}`)}
                            >
                              {item.name}
                            </button>
                          </div>
                          <p className="wb-muted">{item.description}</p>
                        </td>
                        <td className="wb-mono">{item.importPath}</td>
                        <td>
                          <span className={`wb-pill wb-pill--${item.status}`}>{item.status}</span>
                        </td>
                        <td>
                          {testStatus ? (
                            <span className={`wb-pill wb-pill--${testStatus.status}`}>
                              {testStatus.passed}/{testStatus.total} {testStatus.status}
                            </span>
                          ) : (
                            <span className="wb-pill wb-pill--unrecorded">unrecorded</span>
                          )}
                        </td>
                        <td className="wb-mono">
                          {bench ? (
                            <span>
                              {bench.metrics.bundleGzipBytes
                                ? `${(bench.metrics.bundleGzipBytes / 1024).toFixed(2)} kB gz`
                                : "recorded"}
                            </span>
                          ) : (
                            <span className="wb-pill wb-pill--unrecorded">unrecorded</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </section>
          );
        })
      )}
    </main>
  );
}
