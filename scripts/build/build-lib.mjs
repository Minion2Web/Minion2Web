import { execFileSync } from "node:child_process";
import { chmodSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildRegistry } from "./build-registry.mjs";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = resolve(__dirname, "../..");
const distDir = resolve(repoRoot, "dist");

function bundleCssFile(entryPath, visited = new Set()) {
  const absolutePath = resolve(entryPath);
  if (visited.has(absolutePath)) {
    return "";
  }
  visited.add(absolutePath);

  const source = readFileSync(absolutePath, "utf8");
  const importRegex = /@import\s+["']([^"']+)["'];?/g;

  return source.replace(importRegex, (_match, specifier) => {
    const targetPath = resolve(dirname(absolutePath), specifier);
    return bundleCssFile(targetPath, visited);
  });
}

function runBin(binName, args) {
  const binPath = resolve(repoRoot, "node_modules/.bin", binName);
  execFileSync(binPath, args, {
    cwd: repoRoot,
    stdio: "inherit",
  });
}

console.log("[build] Cleaning dist/...");
rmSync(distDir, { recursive: true, force: true });

console.log("[build] Building ESM library modules with Vite/Rollup...");
runBin("vite", ["build", "--config", "vite.config.ts"]);

console.log("[build] Emitting TypeScript declarations...");
runBin("tsc", ["-p", "tsconfig.build.json", "--emitDeclarationOnly"]);

console.log("[build] Compiling standalone native CSS bundles...");
mkdirSync(distDir, { recursive: true });

const compiledStyles = bundleCssFile(resolve(repoRoot, "src/styles/index.css"));
writeFileSync(resolve(distDir, "styles.css"), `${compiledStyles.trim()}\n`, "utf8");

const compiledTokens = bundleCssFile(resolve(repoRoot, "src/tokens/index.css"));
writeFileSync(resolve(distDir, "tokens.css"), `${compiledTokens.trim()}\n`, "utf8");

console.log("[build] Building CLI and component source registry...");
const cliOutDir = resolve(distDir, "cli");
mkdirSync(cliOutDir, { recursive: true });
const cliOutPath = resolve(cliOutDir, "index.js");
cpSync(resolve(repoRoot, "scripts/cli/index.mjs"), cliOutPath);
chmodSync(cliOutPath, 0o755);
buildRegistry();

console.log(
  "[build] Library build complete: dist/styles.css, dist/tokens.css, dist/cli, dist/registry, ESM modules & .d.ts",
);
