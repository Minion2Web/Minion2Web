import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { platform, release } from "node:os";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { runBundleAnalysis } from "../../benchmarks/scenarios/bundle-analysis.mjs";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = resolve(__dirname, "../..");
const runtimeAppDir = resolve(repoRoot, "benchmarks/scenarios/runtime-app");

function computeStats(samples) {
  const sorted = [...samples].sort((a, b) => a - b);
  const count = sorted.length;
  const sum = sorted.reduce((acc, value) => acc + value, 0);
  const mean = sum / count;
  const median =
    count % 2 === 0
      ? (sorted[count / 2 - 1] + sorted[count / 2]) / 2
      : sorted[Math.floor(count / 2)];
  const p95Index = Math.min(count - 1, Math.floor(count * 0.95));
  const variance = sorted.reduce((acc, value) => acc + (value - mean) ** 2, 0) / count;
  const round = (n) => Number(n.toFixed(3));

  return {
    iterations: count,
    medianMs: round(median),
    meanMs: round(mean),
    p95Ms: round(sorted[p95Index]),
    minMs: round(sorted[0]),
    maxMs: round(sorted[count - 1]),
    stdDevMs: round(Math.sqrt(variance)),
  };
}

function startStaticServer(rootDir) {
  const mimeTypes = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json",
  };
  return new Promise((resolvePromise) => {
    const server = createServer((req, res) => {
      const cleanUrl = (req.url || "/").split("?")[0];
      const filePath = join(rootDir, cleanUrl === "/" ? "index.html" : cleanUrl);
      if (!existsSync(filePath)) {
        res.statusCode = 404;
        res.end("Not Found");
        return;
      }
      res.setHeader("Content-Type", mimeTypes[extname(filePath)] || "application/octet-stream");
      res.end(readFileSync(filePath));
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      const port = typeof addr === "object" && addr ? addr.port : 0;
      resolvePromise({ server, url: `http://127.0.0.1:${port}` });
    });
  });
}

async function runBenchmarks() {
  const pkg = JSON.parse(readFileSync(resolve(repoRoot, "package.json"), "utf8"));

  console.log("[benchmark] 1. Ensuring production library build...");
  execFileSync("node", [resolve(repoRoot, "scripts/build/build-lib.mjs")], {
    cwd: repoRoot,
    stdio: "inherit",
  });

  console.log("[benchmark] 2. Measuring production bundle sizes and tree-shaking...");
  const bundle = await runBundleAnalysis();

  console.log("[benchmark] 3. Building production benchmark fixture...");
  const viteBin = resolve(repoRoot, "node_modules/.bin/vite");
  execFileSync(viteBin, ["build", "--config", resolve(runtimeAppDir, "vite.bench.config.ts")], {
    cwd: repoRoot,
    stdio: "inherit",
  });

  console.log("[benchmark] 4. Running production browser benchmarks in headless Chromium...");
  const { server, url } = await startStaticServer(resolve(runtimeAppDir, "dist"));
  const browser = await chromium.launch({
    args: ["--enable-precise-memory-info"],
  });

  const browserVersion = `Chromium ${browser.version()}`;
  const osInfo = `${platform()} ${release()}`;

  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(url, { waitUntil: "networkidle" });

    // Scenario 1: Single component render (5 warmup + 30 measured)
    for (let i = 0; i < 5; i += 1) {
      await page.evaluate(() => window.__M2W_BENCH__.runMountScenario("single"));
    }
    const singleSamples = [];
    for (let i = 0; i < 30; i += 1) {
      singleSamples.push(
        await page.evaluate(() => window.__M2W_BENCH__.runMountScenario("single")),
      );
    }

    // Scenario 2: Multiple component instances (3 warmup + 20 measured)
    for (let i = 0; i < 3; i += 1) {
      await page.evaluate(() => window.__M2W_BENCH__.runMountScenario("multiple"));
    }
    const multipleSamples = [];
    for (let i = 0; i < 20; i += 1) {
      multipleSamples.push(
        await page.evaluate(() => window.__M2W_BENCH__.runMountScenario("multiple")),
      );
    }

    // Scenario 3: Large component list (500 rows; 2 warmup + 10 measured)
    for (let i = 0; i < 2; i += 1) {
      await page.evaluate(() => window.__M2W_BENCH__.runMountScenario("large-list"));
    }
    const largeListSamples = [];
    for (let i = 0; i < 10; i += 1) {
      largeListSamples.push(
        await page.evaluate(() => window.__M2W_BENCH__.runMountScenario("large-list")),
      );
    }

    // Scenario 4: Repeated state updates (100 updates per iteration; 2 warmup + 10 measured)
    for (let i = 0; i < 2; i += 1) {
      await page.evaluate(() => window.__M2W_BENCH__.runRepeatedUpdates(100));
    }
    const updateSamples = [];
    for (let i = 0; i < 10; i += 1) {
      updateSamples.push(await page.evaluate(() => window.__M2W_BENCH__.runRepeatedUpdates(100)));
    }

    // Scenario 5: Interactive components (click + typing latency; 20 iterations)
    await page.evaluate(() => window.__M2W_BENCH__.mountInteractiveFixture());
    const interactionSamples = [];
    for (let i = 0; i < 20; i += 1) {
      const start = performance.now();
      await page.getByTestId("bench-click-btn").click();
      interactionSamples.push(performance.now() - start);
    }
    await page.evaluate(() => window.__M2W_BENCH__.unmountFixture());

    // Scenario 6: Dialog open & close (15 cycles)
    await page.evaluate(() => window.__M2W_BENCH__.mountDialogFixture());
    const dialogSamples = [];
    for (let i = 0; i < 15; i += 1) {
      const start = performance.now();
      await page.getByTestId("bench-dialog-trigger").click();
      await page.getByTestId("bench-dialog-content").waitFor({ state: "visible" });
      await page.getByTestId("bench-dialog-close").click();
      await page.getByTestId("bench-dialog-content").waitFor({ state: "hidden" });
      dialogSamples.push(performance.now() - start);
    }
    await page.evaluate(() => window.__M2W_BENCH__.unmountFixture());

    // Scenario 7: Dropdown interaction (15 cycles)
    await page.evaluate(() => window.__M2W_BENCH__.mountDropdownFixture());
    const dropdownSamples = [];
    for (let i = 0; i < 15; i += 1) {
      const start = performance.now();
      await page.getByTestId("bench-dropdown-trigger").click();
      await page.getByTestId("bench-dropdown-content").waitFor({ state: "visible" });
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");
      await page.getByTestId("bench-dropdown-content").waitFor({ state: "hidden" });
      dropdownSamples.push(performance.now() - start);
    }
    await page.evaluate(() => window.__M2W_BENCH__.unmountFixture());

    // Scenario 8: Toast creation & dismissal (15 cycles)
    await page.evaluate(() => window.__M2W_BENCH__.mountToastFixture());
    const toastSamples = [];
    for (let i = 0; i < 15; i += 1) {
      toastSamples.push(await page.evaluate(() => window.__M2W_BENCH__.triggerToastAndDismiss()));
    }
    await page.evaluate(() => window.__M2W_BENCH__.unmountFixture());

    const scenarios = {
      "single-component-render": {
        browserTiming: computeStats(singleSamples.map((s) => s.mountDurationMs)),
        unmountTiming: computeStats(singleSamples.map((s) => s.unmountDurationMs)),
        reactProfilerActualMs: computeStats(
          singleSamples.map((s) => s.reactProfiler.actualDuration),
        ),
        domNodes: singleSamples[0].domNodes,
      },
      "multiple-component-instances": {
        browserTiming: computeStats(multipleSamples.map((s) => s.mountDurationMs)),
        unmountTiming: computeStats(multipleSamples.map((s) => s.unmountDurationMs)),
        reactProfilerActualMs: computeStats(
          multipleSamples.map((s) => s.reactProfiler.actualDuration),
        ),
        domNodes: multipleSamples[0].domNodes,
      },
      "large-component-list": {
        browserTiming: computeStats(largeListSamples.map((s) => s.mountDurationMs)),
        unmountTiming: computeStats(largeListSamples.map((s) => s.unmountDurationMs)),
        reactProfilerActualMs: computeStats(
          largeListSamples.map((s) => s.reactProfiler.actualDuration),
        ),
        domNodes: largeListSamples[0].domNodes,
        longTaskBlockingMs: Number(
          (
            largeListSamples.reduce((a, b) => a + b.longTaskBlockingMs, 0) / largeListSamples.length
          ).toFixed(3),
        ),
        usedJsHeapBytes: largeListSamples[largeListSamples.length - 1].usedJsHeapBytes,
      },
      "repeated-state-updates": {
        browserUpdateTiming: computeStats(updateSamples.map((s) => s.updateDurationMs ?? 0)),
        reactProfilerActualMs: computeStats(
          updateSamples.map((s) => s.reactProfiler.actualDuration),
        ),
        renderCountPerIteration: updateSamples[0].reactProfiler.renderCount,
        domNodes: updateSamples[0].domNodes,
      },
      "interactive-components": {
        interactionLatency: computeStats(interactionSamples),
      },
      "dialog-open-close": {
        cycleLatency: computeStats(dialogSamples),
      },
      "dropdown-interaction": {
        cycleLatency: computeStats(dropdownSamples),
      },
      "toast-creation-dismissal": {
        cycleLatency: computeStats(toastSamples),
      },
    };

    const metadata = {
      browser: browserVersion,
      os: osInfo,
      frameworkVersion: `react@${pkg.devDependencies.react}`,
      build: "vite production (esbuild minify)",
    };

    const componentsSummary = [
      "button",
      "input",
      "badge",
      "separator",
      "dialog",
      "dropdown",
      "toast",
    ].map((slug) => ({
      component: slug,
      framework: "react",
      environment: "production",
      iterations:
        slug === "button"
          ? scenarios["single-component-render"].browserTiming.iterations
          : slug === "dialog"
            ? scenarios["dialog-open-close"].cycleLatency.iterations
            : slug === "dropdown"
              ? scenarios["dropdown-interaction"].cycleLatency.iterations
              : slug === "toast"
                ? scenarios["toast-creation-dismissal"].cycleLatency.iterations
                : scenarios["multiple-component-instances"].browserTiming.iterations,
      metrics: {
        mountDuration:
          slug === "button"
            ? scenarios["single-component-render"].browserTiming.medianMs
            : slug === "dialog"
              ? scenarios["dialog-open-close"].cycleLatency.medianMs
              : slug === "dropdown"
                ? scenarios["dropdown-interaction"].cycleLatency.medianMs
                : slug === "toast"
                  ? scenarios["toast-creation-dismissal"].cycleLatency.medianMs
                  : scenarios["multiple-component-instances"].browserTiming.medianMs,
        updateDuration: scenarios["repeated-state-updates"].browserUpdateTiming.medianMs,
        domNodes:
          slug === "button"
            ? scenarios["single-component-render"].domNodes
            : scenarios["multiple-component-instances"].domNodes,
        bundleGzipBytes: bundle.targets[slug]?.gzipBytes ?? 0,
      },
      metadata,
    }));

    const resultPayload = {
      generatedAt: new Date().toISOString(),
      environment: "production",
      methodology:
        "Production Vite/esbuild bundle rendered in isolated Playwright Chromium context. Browser Performance API wall-clock timings (including paint frame commit) are recorded separately from React Profiler actualDuration.",
      metadata,
      bundle,
      scenarios,
      components: componentsSummary,
    };

    const resultsDir = resolve(repoRoot, "benchmarks/results");
    const baselinesDir = resolve(repoRoot, "benchmarks/baselines");
    mkdirSync(resultsDir, { recursive: true });
    mkdirSync(baselinesDir, { recursive: true });

    writeFileSync(
      resolve(resultsDir, "latest.json"),
      `${JSON.stringify(resultPayload, null, 2)}\n`,
      "utf8",
    );

    const baselinePath = resolve(baselinesDir, "baseline.json");
    if (!existsSync(baselinePath)) {
      const baseline = {
        createdAt: resultPayload.generatedAt,
        budgets: {
          bundleGzipMaxBytes: {
            button: Math.max(20_000, Math.ceil(bundle.targets.button.gzipBytes * 1.15)),
            input: Math.max(20_000, Math.ceil(bundle.targets.input.gzipBytes * 1.15)),
            badge: Math.max(20_000, Math.ceil(bundle.targets.badge.gzipBytes * 1.15)),
            separator: Math.max(20_000, Math.ceil(bundle.targets.separator.gzipBytes * 1.15)),
            "styles.css": Math.max(4_096, Math.ceil(bundle.targets["styles.css"].gzipBytes * 1.2)),
          },
          treeShakingRequired: true,
        },
        referenceMetrics: {
          singleMountMedianMs: scenarios["single-component-render"].browserTiming.medianMs,
          largeListMountMedianMs: scenarios["large-component-list"].browserTiming.medianMs,
          repeatedUpdatesMedianMs: scenarios["repeated-state-updates"].browserUpdateTiming.medianMs,
        },
      };
      writeFileSync(baselinePath, `${JSON.stringify(baseline, null, 2)}\n`, "utf8");
    } else {
      const baseline = JSON.parse(readFileSync(baselinePath, "utf8"));
      if (baseline.budgets?.treeShakingRequired && !bundle.treeShakingVerified) {
        throw new Error("[benchmark] Regression: tree-shaking check failed.");
      }
      for (const [key, maxBytes] of Object.entries(baseline.budgets?.bundleGzipMaxBytes || {})) {
        const actual = bundle.targets[key]?.gzipBytes;
        if (typeof actual === "number" && actual > maxBytes) {
          throw new Error(
            `[benchmark] Bundle size regression for "${key}": ${actual} bytes > budget ${maxBytes} bytes.`,
          );
        }
      }
    }

    await context.close();
  } finally {
    await browser.close();
    server.close();
  }

  execFileSync("node", [resolve(repoRoot, "scripts/validation/generate-benchmark-report.mjs")], {
    cwd: repoRoot,
    stdio: "inherit",
  });

  console.log(
    "[benchmark] Completed production benchmarks and updated benchmarks/results/latest.json",
  );
}

runBenchmarks().catch((error) => {
  console.error(error);
  process.exit(1);
});
