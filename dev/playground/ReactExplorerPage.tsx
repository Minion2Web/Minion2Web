import { useEffect, useMemo, useRef, useState } from "react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  Input,
  Kbd,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../src/frameworks/react/index.js";
import { getReactCategories, REACT_COMPONENT_REGISTRY } from "../components/react-registry.js";
import { getComponentBenchmarkStatus, getComponentTestStatus } from "../fixtures/status-loader.js";
import { ArrowRightIcon, ClearIcon, SearchIcon } from "./icons.js";

export interface ReactExplorerPageProps {
  onNavigate: (to: string) => void;
}

export function ReactExplorerPage({ onNavigate }: ReactExplorerPageProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const searchRef = useRef<HTMLInputElement>(null);

  const allCategories = useMemo(() => getReactCategories(), []);
  const stableCount = useMemo(
    () => REACT_COMPONENT_REGISTRY.filter((entry) => entry.status === "stable").length,
    [],
  );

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
    return REACT_COMPONENT_REGISTRY.filter((entry) => {
      if (selectedCategory !== "All" && entry.category !== selectedCategory) {
        return false;
      }
      if (!needle) {
        return true;
      }
      return (
        entry.name.toLowerCase().includes(needle) ||
        entry.slug.toLowerCase().includes(needle) ||
        entry.category.toLowerCase().includes(needle) ||
        entry.description.toLowerCase().includes(needle)
      );
    });
  }, [query, selectedCategory]);

  const categories = useMemo(
    () => allCategories.filter((cat) => filtered.some((item) => item.category === cat)),
    [allCategories, filtered],
  );

  return (
    <main className="wb-page">
      <header className="wb-page-header">
        <span className="wb-page-eyebrow">minion2web / react</span>
        <h1 className="wb-title">React Component Explorer</h1>
        <p className="wb-subtitle">
          Registered React components sourced directly from{" "}
          <span className="wb-code-chip">src/frameworks/react/components</span>. Press <Kbd>/</Kbd>{" "}
          to filter by component name, slug, or category.
        </p>
        <div className="wb-stat-strip">
          <Badge variant="outline" size="sm">
            {REACT_COMPONENT_REGISTRY.length} components
          </Badge>
          <Badge variant="success" size="sm">
            {stableCount} stable
          </Badge>
          <Badge variant="outline" size="sm">
            {allCategories.length} categories
          </Badge>
        </div>
      </header>

      <div className="wb-explorer-toolbar">
        <div className="wb-search-wrap">
          <span className="wb-search-icon">
            <SearchIcon />
          </span>
          <Input
            ref={searchRef}
            type="search"
            aria-label="Search React components"
            placeholder="Filter components (e.g. button, input, overlay)..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="wb-search-input"
            data-testid="explorer-search"
          />
          {query ? (
            <button
              type="button"
              className="wb-search-clear"
              aria-label="Clear search"
              onClick={() => setQuery("")}
            >
              <ClearIcon />
            </button>
          ) : (
            <Kbd className="wb-search-hint">/</Kbd>
          )}
        </div>
        <span className="wb-mono wb-muted">
          {filtered.length} of {REACT_COMPONENT_REGISTRY.length} shown
        </span>
      </div>

      <fieldset className="wb-filter-pills" aria-label="Filter by category">
        {["All", ...allCategories].map((category) => (
          <Button
            key={category}
            size="sm"
            variant={selectedCategory === category ? "primary" : "outline"}
            className="wb-filter-pill-btn"
            aria-pressed={selectedCategory === category}
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </Button>
        ))}
      </fieldset>

      {categories.length === 0 ? (
        <Card variant="outline">
          <CardContent className="wb-empty-panel">
            <p className="wb-muted">No registered components match &ldquo;{query}&rdquo;.</p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setQuery("");
                setSelectedCategory("All");
              }}
            >
              Reset filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        categories.map((category) => {
          const items = filtered.filter((entry) => entry.category === category);
          return (
            <section key={category} className="wb-category-section">
              <div className="wb-category-header-row">
                <h2 className="wb-category-heading">{category}</h2>
                <Badge variant="default" size="sm">
                  {items.length}
                </Badge>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Component</TableHead>
                    <TableHead>Import</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Tests</TableHead>
                    <TableHead>Benchmark</TableHead>
                    <TableHead aria-label="Open" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => {
                    const testStatus = getComponentTestStatus(item.slug);
                    const bench = getComponentBenchmarkStatus(item.slug);
                    return (
                      <TableRow key={item.slug} data-testid={`explorer-row-${item.slug}`}>
                        <TableCell>
                          <div className="wb-component-name-cell">
                            <button
                              type="button"
                              className="wb-component-link"
                              onClick={() => onNavigate(`/react/${item.slug}`)}
                            >
                              {item.name}
                            </button>
                            <p className="wb-muted">{item.description}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="wb-code-chip">{item.importPath}</span>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={item.status === "stable" ? "success" : "default"}
                            size="sm"
                          >
                            {item.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {testStatus ? (
                            <Badge
                              variant={testStatus.status === "passed" ? "success" : "danger"}
                              size="sm"
                            >
                              {testStatus.passed}/{testStatus.total} {testStatus.status}
                            </Badge>
                          ) : (
                            <Badge variant="default" size="sm">
                              unrecorded
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="wb-mono">
                          {bench ? (
                            <span>
                              {bench.metrics.bundleGzipBytes
                                ? `${(bench.metrics.bundleGzipBytes / 1024).toFixed(2)} kB gz`
                                : "recorded"}
                            </span>
                          ) : (
                            <Badge variant="default" size="sm">
                              unrecorded
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell style={{ textAlign: "right", width: 40 }}>
                          <span className="wb-row-arrow" aria-hidden="true">
                            <ArrowRightIcon />
                          </span>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </section>
          );
        })
      )}
    </main>
  );
}
