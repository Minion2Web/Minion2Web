import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = resolve(__dirname, "../..");
const packDir = resolve(repoRoot, "artifacts/packages");

execFileSync("node", [resolve(repoRoot, "scripts/build/build-lib.mjs")], {
  cwd: repoRoot,
  stdio: "inherit",
});

mkdirSync(packDir, { recursive: true });

const output = execFileSync("npm", ["pack", "--pack-destination", packDir], {
  cwd: repoRoot,
  encoding: "utf8",
  env: {
    ...process.env,
    npm_config_cache: join(tmpdir(), "minion2web-npm-cache"),
    npm_config_logs_dir: join(tmpdir(), "minion2web-npm-logs"),
  },
});

const tarballName = output.trim().split("\n").pop();
console.log(`[pack] Created package archive: artifacts/packages/${tarballName}`);
