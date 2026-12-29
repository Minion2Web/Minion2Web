import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CodeBlock,
  CodeBlockContent,
  CodeBlockHeader,
  CodeBlockTitle,
  Input,
  Select,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../src/frameworks/react/index.js";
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
import {
  AlertIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  ClearIcon,
  CopyButton,
  ExternalLinkIcon,
  ResetIcon,
  SearchIcon,
} from "./icons.js";

type StageBackground = "dots" | "surface" | "plain";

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
  const [activeTab, setActiveTab] = useState("props");
  const [stageBackground, setStageBackground] = useState<StageBackground>("dots");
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

  const hasDiagnosticErrors = useMemo(
    () => componentDiagnostics.some((item) => item.severity === "error"),
    [componentDiagnostics],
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
          <span className="wb-page-eyebrow">Unknown slug</span>
          <h1 className="wb-title">Component not found</h1>
          <p className="wb-subtitle">
            No React component with slug <span className="wb-code-chip">{slug}</span> is registered
            in REACT_COMPONENT_REGISTRY.
          </p>
        </header>
        <Button variant="outline" size="sm" onClick={() => onNavigate("/react")}>
          Return to React explorer
        </Button>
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
      <Sidebar className="wb-sidebar" aria-label="React components navigation">
        <SidebarHeader>
          <Button
            variant="ghost"
            size="sm"
            className="wb-sidebar-back"
            onClick={() => onNavigate("/react")}
          >
            <ArrowLeftIcon size={13} />
            <span>All React components</span>
          </Button>

          <div className="wb-sidebar-search-wrap">
            <span className="wb-search-icon" style={{ left: 9 }}>
              <SearchIcon size={13} />
            </span>
            <Input
              type="search"
              size="sm"
              aria-label="Filter sidebar components"
              placeholder="Filter components..."
              value={sidebarQuery}
              onChange={(event) => setSidebarQuery(event.target.value)}
              className="wb-sidebar-search-input"
              data-testid="sidebar-search"
            />
            {sidebarQuery ? (
              <button
                type="button"
                className="wb-search-clear"
                aria-label="Clear sidebar filter"
                onClick={() => setSidebarQuery("")}
              >
                <ClearIcon size={11} />
              </button>
            ) : null}
          </div>
        </SidebarHeader>

        <SidebarContent>
          {categories.map((category) => (
            <SidebarGroup key={category}>
              <SidebarGroupLabel>{category}</SidebarGroupLabel>
              <SidebarMenu>
                {filteredSidebar
                  .filter((item) => item.category === category)
                  .map((item) => (
                    <div key={item.slug} className="wb-sidebar-item-row">
                      <SidebarMenuItem
                        active={item.slug === entry.slug}
                        onClick={() => onNavigate(`/react/${item.slug}`)}
                      >
                        <span>{item.name}</span>
                        <span
                          className={`wb-status-dot wb-status-dot--${item.status}`}
                          title={item.status}
                          aria-hidden="true"
                        />
                      </SidebarMenuItem>
                      <a
                        href={`/react/${item.slug}/preview`}
                        target="_blank"
                        rel="noreferrer"
                        className="wb-sidebar-open-link"
                        title={`Open ${item.name} in full view`}
                        aria-label={`Open ${item.name} in full view`}
                      >
                        <ExternalLinkIcon size={12} />
                      </a>
                    </div>
                  ))}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </SidebarContent>
      </Sidebar>

      <main className="wb-workspace">
        <header className="wb-canvas-header">
          <div className="wb-canvas-title-block">
            <div className="wb-canvas-title-row">
              <h1 className="wb-canvas-title">{entry.name}</h1>
              <Badge variant={entry.status === "stable" ? "success" : "default"} size="sm">
                {entry.status}
              </Badge>
              <Badge variant="outline" size="sm">
                {entry.category}
              </Badge>
            </div>
            <p className="wb-muted">{entry.description}</p>
            <div className="wb-canvas-meta-row">
              <span className="wb-code-chip">{entry.importPath}</span>
              <CopyButton
                value={`import { ${entry.name} } from "${entry.importPath}";`}
                label="Copy import"
                ariaLabel={`Copy ${entry.name} import statement`}
              />
            </div>
          </div>

          <div className="wb-topbar-actions">
            <CopyButton
              value={codeExamples.basic}
              label="Copy JSX"
              className="wb-btn wb-btn--secondary"
              ariaLabel={`Copy active ${entry.name} JSX`}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setPropValues({ ...entry.defaultProps });
                setSimulateFault(false);
              }}
            >
              <ResetIcon />
              <span>Reset props</span>
            </Button>
          </div>
        </header>

        <section className="wb-stage-wrapper" aria-label={`${entry.name} live preview`}>
          <div className="wb-stage-toolbar">
            <span className="wb-stage-label">Live Preview</span>
            <div className="wb-topbar-actions">
              <a
                href={`/react/${entry.slug}/preview`}
                target="_blank"
                rel="noreferrer"
                className="wb-open-full-link"
                data-testid="open-full-preview"
              >
                <ExternalLinkIcon size={12} />
                <span>Open full view</span>
              </a>
              <fieldset className="wb-segmented" aria-label="Preview stage background">
                {(
                  [
                    ["dots", "Dots"],
                    ["surface", "Surface"],
                    ["plain", "Plain"],
                  ] as const
                ).map(([bgKey, label]) => (
                  <button
                    key={bgKey}
                    type="button"
                    className={`wb-segmented-btn ${
                      stageBackground === bgKey ? "wb-segmented-btn--active" : ""
                    }`}
                    aria-pressed={stageBackground === bgKey}
                    onClick={() => setStageBackground(bgKey)}
                  >
                    {label}
                  </button>
                ))}
              </fieldset>
            </div>
          </div>

          <div
            className={`wb-preview-stage wb-preview-stage--${stageBackground}`}
            data-testid="lab-preview-stage"
          >
            <ComponentErrorBoundary
              componentSlug={entry.slug}
              resetKey={`${entry.slug}-${String(simulateFault)}-${JSON.stringify(propValues)}`}
            >
              <FaultProbe shouldThrow={simulateFault} />
              {entry.renderPreview(propValues)}
            </ComponentErrorBoundary>
          </div>
        </section>

        <section className="wb-inspector" aria-label="Component inspector">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList aria-label="Inspector views">
              <TabsTrigger value="props" data-testid="inspector-tab-props">
                Props
              </TabsTrigger>
              <TabsTrigger value="states" data-testid="inspector-tab-states">
                States
              </TabsTrigger>
              <TabsTrigger value="code" data-testid="inspector-tab-code">
                Code
              </TabsTrigger>
              <TabsTrigger value="diagnostics" data-testid="inspector-tab-diagnostics">
                <span>Diagnostics</span>
                <Badge
                  variant={hasDiagnosticErrors ? "danger" : "default"}
                  size="sm"
                  style={{ minWidth: 20, justifyContent: "center" }}
                >
                  {componentDiagnostics.length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="metadata" data-testid="inspector-tab-metadata">
                Metadata
              </TabsTrigger>
            </TabsList>

            <TabsContent value="props" className="wb-inspector-body">
              {entry.controls.length === 0 ? (
                <Card>
                  <CardContent className="wb-diag-empty">
                    <p className="wb-muted">
                      This component is purely composable and has no scalar prop controls.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="wb-controls-grid">
                  {entry.controls.map((control) => {
                    const currentValue = propValues[control.name];
                    const controlId = `control-${entry.slug}-${control.name}`;

                    if (control.kind === "select") {
                      return (
                        <Card key={control.name} className="wb-control">
                          <div className="wb-control-head">
                            <label htmlFor={controlId} className="wb-control-label">
                              {control.label}
                            </label>
                            <span className="wb-control-type">enum</span>
                          </div>
                          <Select
                            id={controlId}
                            size="sm"
                            value={typeof currentValue === "string" ? currentValue : ""}
                            onChange={(event) => updateProp(control.name, event.target.value)}
                            data-testid={`control-${control.name}`}
                          >
                            {control.options.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </Select>
                        </Card>
                      );
                    }

                    if (control.kind === "boolean") {
                      return (
                        <Card key={control.name} className="wb-control">
                          <div className="wb-control-head">
                            <span className="wb-control-label">{control.label}</span>
                            <span className="wb-control-type">boolean</span>
                          </div>
                          <label htmlFor={controlId} className="wb-control-checkbox">
                            <Switch
                              id={controlId}
                              checked={Boolean(currentValue)}
                              onChange={(event) => updateProp(control.name, event.target.checked)}
                              data-testid={`control-${control.name}`}
                            />
                            <span>{currentValue ? "true" : "false"}</span>
                          </label>
                        </Card>
                      );
                    }

                    return (
                      <Card key={control.name} className="wb-control">
                        <div className="wb-control-head">
                          <label htmlFor={controlId} className="wb-control-label">
                            {control.label}
                          </label>
                          <span className="wb-control-type">string</span>
                        </div>
                        <Input
                          id={controlId}
                          type="text"
                          size="sm"
                          placeholder={control.placeholder}
                          value={typeof currentValue === "string" ? currentValue : ""}
                          onChange={(event) => updateProp(control.name, event.target.value)}
                          data-testid={`control-${control.name}`}
                        />
                      </Card>
                    );
                  })}
                </div>
              )}
            </TabsContent>

            <TabsContent value="states" className="wb-inspector-body">
              {entry.renderStates()}
            </TabsContent>

            <TabsContent value="code" className="wb-inspector-body">
              <div className="wb-stack">
                <CodeBlock>
                  <CodeBlockHeader>
                    <CodeBlockTitle>Imports</CodeBlockTitle>
                    <CopyButton value={codeExamples.importPaths.join("\n")} />
                  </CodeBlockHeader>
                  <CodeBlockContent>{codeExamples.importPaths.join("\n")}</CodeBlockContent>
                </CodeBlock>

                <CodeBlock>
                  <CodeBlockHeader>
                    <CodeBlockTitle>Active JSX</CodeBlockTitle>
                    <CopyButton value={codeExamples.basic} />
                  </CodeBlockHeader>
                  <CodeBlockContent data-testid="live-code-snippet">
                    {codeExamples.basic}
                  </CodeBlockContent>
                </CodeBlock>

                <CodeBlock>
                  <CodeBlockHeader>
                    <CodeBlockTitle>Tailwind / CSS Customization Example</CodeBlockTitle>
                    <CopyButton value={codeExamples.customized} />
                  </CodeBlockHeader>
                  <CodeBlockContent>{codeExamples.customized}</CodeBlockContent>
                </CodeBlock>

                <div>
                  <h2 className="wb-category-heading" style={{ marginBottom: 10 }}>
                    Props Reference
                  </h2>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Prop</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Default</TableHead>
                        <TableHead>Description</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {codeExamples.propsReference.map((row) => (
                        <TableRow key={row.name}>
                          <TableCell>
                            <span className="wb-code-chip">{row.name}</span>
                          </TableCell>
                          <TableCell className="wb-mono">{row.type}</TableCell>
                          <TableCell className="wb-mono">{row.defaultValue}</TableCell>
                          <TableCell>{row.description}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="diagnostics" className="wb-inspector-body">
              <div className="wb-stack">
                <Card>
                  <CardContent className="wb-diag-toolbar">
                    <p className="wb-muted" style={{ maxWidth: "56ch" }}>
                      Captures React error boundary failures, console warnings/errors, runtime
                      exceptions, unhandled promise rejections, and HMR failures for{" "}
                      <span className="wb-code-chip">{entry.slug}</span>.
                    </p>
                    <div className="wb-topbar-actions">
                      <Button
                        variant="secondary"
                        size="sm"
                        data-testid="diagnostics-trigger-fault"
                        onClick={() => setSimulateFault(true)}
                      >
                        <AlertIcon />
                        <span>Trigger boundary probe</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        data-testid="diagnostics-clear"
                        onClick={() => {
                          setSimulateFault(false);
                          diagnosticsStore.clear(entry.slug);
                        }}
                      >
                        Clear diagnostics
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {testStatus && testStatus.failed > 0 ? (
                  <Card className="wb-diag-item--error">
                    <CardContent className="wb-stack" style={{ gap: 8 }}>
                      <strong>Recorded test failures ({testStatus.failed})</strong>
                      <CodeBlock>
                        <CodeBlockContent highlight={false}>
                          {testStatus.failureMessages.join("\n")}
                        </CodeBlockContent>
                      </CodeBlock>
                    </CardContent>
                  </Card>
                ) : null}

                {componentDiagnostics.length === 0 ? (
                  <Card data-testid="diagnostics-empty">
                    <CardContent className="wb-diag-empty">
                      <span className="wb-diag-empty-icon">
                        <CheckCircleIcon size={18} />
                      </span>
                      <p className="wb-muted">
                        No diagnostics recorded for {entry.name} in this session.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="wb-diag-list" data-testid="diagnostics-list">
                    {componentDiagnostics.map((item) => (
                      <Card
                        key={item.id}
                        className={item.severity === "error" ? "wb-diag-item--error" : ""}
                      >
                        <CardContent className="wb-diag-item-body">
                          <div className="wb-row-between">
                            <div
                              style={{
                                display: "flex",
                                gap: 8,
                                alignItems: "center",
                                flexWrap: "wrap",
                              }}
                            >
                              <Badge
                                variant={
                                  item.severity === "error"
                                    ? "danger"
                                    : item.severity === "warning"
                                      ? "warning"
                                      : "default"
                                }
                                size="sm"
                              >
                                {item.severity}
                              </Badge>
                              <span className="wb-code-chip">{item.source}</span>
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
                          {item.stack ? (
                            <CodeBlock>
                              <CodeBlockContent highlight={false}>{item.stack}</CodeBlockContent>
                            </CodeBlock>
                          ) : null}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="metadata" className="wb-inspector-body">
              <div className="wb-stack">
                <Table className="wb-spec-table">
                  <TableBody>
                    <TableRow>
                      <TableHead>Component</TableHead>
                      <TableCell>
                        <strong>{entry.name}</strong>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableHead>Category</TableHead>
                      <TableCell>{entry.category}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableHead>Implementation Status</TableHead>
                      <TableCell>
                        <Badge
                          variant={entry.status === "stable" ? "success" : "default"}
                          size="sm"
                        >
                          {entry.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableHead>ARIA Role</TableHead>
                      <TableCell>
                        <span className="wb-code-chip">{entry.contract.accessibility.role}</span>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableHead>Accessibility Notes</TableHead>
                      <TableCell>{entry.contract.accessibility.wcagNotes}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableHead>CSS Tokens</TableHead>
                      <TableCell>
                        <div className="wb-token-list">
                          {entry.contract.tokensUsed.map((token) => (
                            <span key={token} className="wb-code-chip">
                              {token}
                            </span>
                          ))}
                        </div>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableHead>Recorded Test Status</TableHead>
                      <TableCell>
                        {testStatus ? (
                          <Badge
                            variant={testStatus.status === "passed" ? "success" : "danger"}
                            size="sm"
                          >
                            {testStatus.passed}/{testStatus.total} passed
                          </Badge>
                        ) : (
                          <Badge variant="default" size="sm">
                            Not yet recorded — run bun run test
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableHead>Recorded Benchmark</TableHead>
                      <TableCell className="wb-mono">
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
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </section>
      </main>
    </div>
  );
}
