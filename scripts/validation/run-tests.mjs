import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = resolve(__dirname, "../..");
const reportPath = join(tmpdir(), `minion2web-vitest-${process.pid}.json`);
const vitestBin = resolve(repoRoot, "node_modules/.bin/vitest");

const result = spawnSync(
  vitestBin,
  ["run", "--reporter=default", "--reporter=json", `--outputFile=${reportPath}`],
  {
    cwd: repoRoot,
    stdio: "inherit",
  },
);

if (existsSync(reportPath)) {
  try {
    const raw = JSON.parse(readFileSync(reportPath, "utf8"));
    const components = {};

    for (const suite of raw.testResults || []) {
      const normalizedName = String(suite.name || "").replaceAll("\\", "/");
      const match = normalizedName.match(
        /src\/frameworks\/react\/components\/([^/]+)\/[^/]+\.test\.tsx$/,
      );
      if (!match) {
        continue;
      }
      const slug = match[1];
      const assertions = suite.assertionResults || [];
      const passed = assertions.filter((a) => a.status === "passed").length;
      const failedAssertions = assertions.filter((a) => a.status === "failed");
      components[slug] = {
        passed,
        failed: failedAssertions.length,
        total: assertions.length,
        status: failedAssertions.length === 0 ? "passed" : "failed",
        failureMessages: failedAssertions.flatMap((a) => a.failureMessages || []),
      };
    }

    const outDir = resolve(repoRoot, "dev/fixtures");
    mkdirSync(outDir, { recursive: true });
    writeFileSync(
      resolve(outDir, "test-status.json"),
      `${JSON.stringify(
        {
          generatedAt: new Date().toISOString(),
          totalPassed: raw.numPassedTests ?? 0,
          totalFailed: raw.numFailedTests ?? 0,
          components,
        },
        null,
        2,
      )}\n`,
      "utf8",
    );
  } finally {
    unlinkSync(reportPath);
  }
}

process.exit(result.status ?? 1);
