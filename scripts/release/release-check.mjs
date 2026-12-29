import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = resolve(__dirname, "../..");

function assert(condition, message) {
  if (!condition) {
    throw new Error(`[release:check] FAILED: ${message}`);
  }
}

const pkg = JSON.parse(readFileSync(resolve(repoRoot, "package.json"), "utf8"));
assert(pkg.name === "minion2web", `Expected package name "minion2web", got "${pkg.name}"`);
assert(/^\d+\.\d+\.\d+/.test(pkg.version), `Invalid semver version: ${pkg.version}`);
assert(existsSync(resolve(repoRoot, ".changeset/config.json")), "Missing .changeset/config.json");
assert(existsSync(resolve(repoRoot, "LICENSE")), "Missing LICENSE file");
assert(existsSync(resolve(repoRoot, "README.md")), "Missing README.md");

const changesetConfig = JSON.parse(
  readFileSync(resolve(repoRoot, ".changeset/config.json"), "utf8"),
);
assert(changesetConfig.baseBranch === "main", "Changesets baseBranch must be main");

const checks = [
  ["bun", ["run", "lint"]],
  ["bun", ["run", "typecheck"]],
  ["bun", ["run", "test"]],
  ["bun", ["run", "build"]],
  ["bun", ["run", "package:check"]],
];

for (const [cmd, args] of checks) {
  console.log(`[release:check] Running: ${cmd} ${args.join(" ")}`);
  execFileSync(cmd, args, { cwd: repoRoot, stdio: "inherit" });
}

console.log("[release:check] Release readiness verification passed.");
