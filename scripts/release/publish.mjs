import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = resolve(__dirname, "../..");

const steps = [
  ["bun", ["run", "build"]],
  ["bun", ["run", "package:check"]],
  ["npm", ["publish", "--access", "public"]],
];

for (const [cmd, args] of steps) {
  console.log(`[publish] Running: ${cmd} ${args.join(" ")}`);
  execFileSync(cmd, args, {
    cwd: repoRoot,
    stdio: "inherit",
    env: process.env,
  });
}

console.log("[publish] Publish step completed.");
