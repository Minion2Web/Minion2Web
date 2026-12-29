import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = resolve(__dirname, "../..");
const latestPath = resolve(repoRoot, "benchmarks/results/latest.json");

if (!existsSync(latestPath)) {
  console.error("[benchmark:report] No benchmark results found. Run `bun run benchmark` first.");
  process.exit(1);
}

const data = JSON.parse(readFileSync(latestPath, "utf8"));
const formatKb = (bytes) => `${(bytes / 1024).toFixed(2)} kB`;

const bundleRows = Object.entries(data.bundle.targets)
  .map(
    ([name, info]) =>
      `| \`${name}\` | ${typeof info.ownGzipBytes === "number" ? formatKb(info.ownGzipBytes) : "—"} | ${formatKb(info.minifiedBytes)} | ${formatKb(info.gzipBytes)} | ${formatKb(info.brotliBytes)} |`,
  )
  .join("\n");

const scenarioRows = [
  [
    "Single component render (Button)",
    data.scenarios["single-component-render"].browserTiming.iterations,
    `${data.scenarios["single-component-render"].browserTiming.medianMs} ms`,
    `${data.scenarios["single-component-render"].browserTiming.p95Ms} ms`,
    `${data.scenarios["single-component-render"].reactProfilerActualMs.medianMs} ms`,
    String(data.scenarios["single-component-render"].domNodes),
  ],
  [
    "Multiple component instances (60 elements)",
    data.scenarios["multiple-component-instances"].browserTiming.iterations,
    `${data.scenarios["multiple-component-instances"].browserTiming.medianMs} ms`,
    `${data.scenarios["multiple-component-instances"].browserTiming.p95Ms} ms`,
    `${data.scenarios["multiple-component-instances"].reactProfilerActualMs.medianMs} ms`,
    String(data.scenarios["multiple-component-instances"].domNodes),
  ],
  [
    "Large component list (500 rows)",
    data.scenarios["large-component-list"].browserTiming.iterations,
    `${data.scenarios["large-component-list"].browserTiming.medianMs} ms`,
    `${data.scenarios["large-component-list"].browserTiming.p95Ms} ms`,
    `${data.scenarios["large-component-list"].reactProfilerActualMs.medianMs} ms`,
    String(data.scenarios["large-component-list"].domNodes),
  ],
  [
    "Repeated state updates (100 updates)",
    data.scenarios["repeated-state-updates"].browserUpdateTiming.iterations,
    `${data.scenarios["repeated-state-updates"].browserUpdateTiming.medianMs} ms`,
    `${data.scenarios["repeated-state-updates"].browserUpdateTiming.p95Ms} ms`,
    `${data.scenarios["repeated-state-updates"].reactProfilerActualMs.medianMs} ms`,
    String(data.scenarios["repeated-state-updates"].domNodes),
  ],
  [
    "Interactive click latency",
    data.scenarios["interactive-components"].interactionLatency.iterations,
    `${data.scenarios["interactive-components"].interactionLatency.medianMs} ms`,
    `${data.scenarios["interactive-components"].interactionLatency.p95Ms} ms`,
    "n/a",
    "n/a",
  ],
  [
    "Dialog open and close cycle",
    data.scenarios["dialog-open-close"].cycleLatency.iterations,
    `${data.scenarios["dialog-open-close"].cycleLatency.medianMs} ms`,
    `${data.scenarios["dialog-open-close"].cycleLatency.p95Ms} ms`,
    "n/a",
    "n/a",
  ],
  [
    "Dropdown open, navigate & select",
    data.scenarios["dropdown-interaction"].cycleLatency.iterations,
    `${data.scenarios["dropdown-interaction"].cycleLatency.medianMs} ms`,
    `${data.scenarios["dropdown-interaction"].cycleLatency.p95Ms} ms`,
    "n/a",
    "n/a",
  ],
  [
    "Toast creation and dismissal",
    data.scenarios["toast-creation-dismissal"].cycleLatency.iterations,
    `${data.scenarios["toast-creation-dismissal"].cycleLatency.medianMs} ms`,
    `${data.scenarios["toast-creation-dismissal"].cycleLatency.p95Ms} ms`,
    "n/a",
    "n/a",
  ],
]
  .map((row) => `| ${row.join(" | ")} |`)
  .join("\n");

const report = `# Minion2Web Production Benchmark Report

Generated: \`${data.generatedAt}\`

## Environment & Methodology

- **Build Mode**: \`${data.metadata.build}\`
- **Framework**: \`${data.metadata.frameworkVersion}\`
- **Browser**: \`${data.metadata.browser}\`
- **OS**: \`${data.metadata.os}\`
- **Tree-Shaking Verified**: \`${String(data.bundle.treeShakingVerified)}\`
- **Methodology**: ${data.methodology}

## Production Bundle Sizes

| Target | Own Gzip (excl. deps) | Minified (with deps) | Gzip (with deps) | Brotli (with deps) |
| --- | ---: | ---: | ---: | ---: |
${bundleRows}

## Production Runtime Scenarios

| Scenario | Iterations | Browser Median | Browser p95 | React Profiler Median | DOM Nodes |
| --- | ---: | ---: | ---: | ---: | ---: |
${scenarioRows}
`;

const reportsDir = resolve(repoRoot, "benchmarks/reports");
mkdirSync(reportsDir, { recursive: true });
writeFileSync(resolve(reportsDir, "latest.md"), report, "utf8");
console.log("[benchmark:report] Generated benchmarks/reports/latest.md");
