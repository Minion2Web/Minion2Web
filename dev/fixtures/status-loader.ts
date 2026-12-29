export interface ComponentTestStatus {
  readonly passed: number;
  readonly failed: number;
  readonly total: number;
  readonly status: "passed" | "failed";
  readonly failureMessages: readonly string[];
}

export interface RecordedTestStatus {
  readonly generatedAt: string;
  readonly totalPassed: number;
  readonly totalFailed: number;
  readonly components: Readonly<Record<string, ComponentTestStatus>>;
}

export interface RecordedBenchmarkEntry {
  readonly component: string;
  readonly framework: string;
  readonly environment: string;
  readonly iterations: number;
  readonly metrics: {
    readonly mountDuration?: number;
    readonly updateDuration?: number;
    readonly domNodes?: number;
    readonly bundleGzipBytes?: number;
  };
}

export interface RecordedBenchmarkStatus {
  readonly generatedAt: string;
  readonly environment: string;
  readonly metadata: {
    readonly browser: string;
    readonly os: string;
    readonly frameworkVersion: string;
    readonly build: string;
  };
  readonly components: readonly RecordedBenchmarkEntry[];
}

const testModules = import.meta.glob<{ default: RecordedTestStatus }>("./test-status.json", {
  eager: true,
});

const benchmarkModules = import.meta.glob<{ default: RecordedBenchmarkStatus }>(
  "../../benchmarks/results/latest.json",
  { eager: true },
);

export function getRecordedTestStatus(): RecordedTestStatus | null {
  const first = Object.values(testModules)[0];
  return first?.default ?? null;
}

export function getComponentTestStatus(slug: string): ComponentTestStatus | null {
  const summary = getRecordedTestStatus();
  return summary?.components[slug] ?? null;
}

export function getRecordedBenchmarkStatus(): RecordedBenchmarkStatus | null {
  const first = Object.values(benchmarkModules)[0];
  return first?.default ?? null;
}

export function getComponentBenchmarkStatus(slug: string): RecordedBenchmarkEntry | null {
  const summary = getRecordedBenchmarkStatus();
  if (!summary) {
    return null;
  }
  return summary.components.find((entry) => entry.component === slug) ?? null;
}
