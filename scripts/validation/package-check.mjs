import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = resolve(__dirname, "../..");

function collectFiles(dir, result = []) {
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      collectFiles(fullPath, result);
    } else {
      result.push(fullPath);
    }
  }
  return result;
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(`[package:check] FAILED: ${message}`);
  }
}

function getPackageNameFromImport(specifier) {
  if (specifier.startsWith(".") || specifier.startsWith("/") || specifier.startsWith("node:")) {
    return null;
  }
  if (specifier.startsWith("@")) {
    const parts = specifier.split("/");
    return parts.length >= 2 ? `${parts[0]}/${parts[1]}` : specifier;
  }
  return specifier.split("/")[0] ?? null;
}

function startStaticServer(rootDir) {
  const mimeTypes = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".svg": "image/svg+xml",
    ".json": "application/json",
  };

  return new Promise((resolvePromise) => {
    const server = createServer((req, res) => {
      const reqPath = (req.url || "/").split("?")[0];
      const filePath = join(rootDir, reqPath === "/" ? "index.html" : reqPath);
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

async function runPackageCheck() {
  const pkg = JSON.parse(readFileSync(resolve(repoRoot, "package.json"), "utf8"));
  const tempRoot = mkdtempSync(join(tmpdir(), "minion2web-pkg-check-"));

  try {
    console.log("[package:check] 1. Building library...");
    execFileSync("node", [resolve(repoRoot, "scripts/build/build-lib.mjs")], {
      cwd: repoRoot,
      stdio: "inherit",
    });

    console.log("[package:check] 2. Packing distributable archive...");
    const packDir = join(tempRoot, "pack");
    mkdirSync(packDir, { recursive: true });
    const packJsonRaw = execFileSync("npm", ["pack", "--json", "--pack-destination", packDir], {
      cwd: repoRoot,
      encoding: "utf8",
      env: {
        ...process.env,
        npm_config_cache: join(tmpdir(), "minion2web-npm-cache"),
        npm_config_logs_dir: join(tmpdir(), "minion2web-npm-logs"),
      },
    });
    const packInfo = JSON.parse(packJsonRaw)[0];
    const tarballPath = join(packDir, packInfo.filename);
    const archivedPaths = packInfo.files.map((file) => file.path);

    console.log(
      `[package:check] 3. Validating archive contents (${archivedPaths.length} files, ${packInfo.size} bytes)...`,
    );
    const forbiddenPrefixes = [
      "dev/",
      "tests/",
      "benchmarks/",
      "scripts/",
      "context/",
      ".github/",
      ".changeset/",
      "src/",
    ];
    for (const filePath of archivedPaths) {
      for (const prefix of forbiddenPrefixes) {
        assert(!filePath.startsWith(prefix), `Forbidden file included in tarball: ${filePath}`);
      }
      assert(!filePath.includes(".test."), `Test file included in tarball: ${filePath}`);
    }

    const archivedSet = new Set(archivedPaths);
    for (const [exportKey, exportTarget] of Object.entries(pkg.exports)) {
      if (typeof exportTarget === "string") {
        const clean = exportTarget.replace(/^\.\//, "");
        assert(archivedSet.has(clean), `Export "${exportKey}" target missing in tarball: ${clean}`);
      } else if (exportTarget && typeof exportTarget === "object") {
        for (const [cond, targetPath] of Object.entries(exportTarget)) {
          const clean = String(targetPath).replace(/^\.\//, "");
          assert(
            archivedSet.has(clean),
            `Export "${exportKey}" (${cond}) target missing in tarball: ${clean}`,
          );
        }
      }
    }

    assert(archivedSet.has("dist/styles.css"), "Compiled dist/styles.css missing from tarball");
    assert(archivedSet.has("dist/tokens.css"), "Compiled dist/tokens.css missing from tarball");
    assert(
      archivedSet.has("dist/cli/index.js"),
      "CLI entry dist/cli/index.js missing from tarball",
    );
    assert(
      archivedSet.has("dist/registry/manifest.json"),
      "Registry manifest dist/registry/manifest.json missing from tarball",
    );

    console.log("[package:check] 4. Checking runtime dependencies and core boundary...");
    const allowedExternals = new Set([
      ...Object.keys(pkg.dependencies || {}),
      ...Object.keys(pkg.peerDependencies || {}),
    ]);
    const distFiles = collectFiles(resolve(repoRoot, "dist")).filter(
      (f) => f.endsWith(".js") && !f.includes(`${resolve(repoRoot, "dist/registry")}`),
    );
    const importRegex = /^(?:import|export)\s+(?:[^"']+from\s+)?["']([^"']+)["']/gm;

    for (const file of distFiles) {
      const content = readFileSync(file, "utf8");
      const isCore = file.includes(`${resolve(repoRoot, "dist/core")}`);
      for (const match of content.matchAll(importRegex)) {
        const spec = match[1];
        if (!spec) {
          continue;
        }
        const pkgName = getPackageNameFromImport(spec);
        if (pkgName) {
          assert(
            allowedExternals.has(pkgName),
            `Undeclared runtime dependency "${pkgName}" imported in ${file}`,
          );
          if (isCore) {
            assert(
              ![
                "react",
                "react-dom",
                "sonner",
                "@radix-ui/react-dialog",
                "@radix-ui/react-dropdown-menu",
              ].includes(pkgName),
              `Framework dependency "${pkgName}" leaked into dist/core: ${file}`,
            );
          }
        }
      }
    }

    console.log("[package:check] 5. Installing packed archive into isolated React consumer app...");
    const consumerDir = join(tempRoot, "consumer-app");
    const consumerNodeModules = join(consumerDir, "node_modules");
    const installedPkgDir = join(consumerNodeModules, pkg.name);
    mkdirSync(installedPkgDir, { recursive: true });
    mkdirSync(join(consumerDir, "src"), { recursive: true });

    // Extract the actual generated .tgz directly into consumer node_modules/minion2web (no source aliases!)
    execFileSync("tar", ["-xzf", tarballPath, "--strip-components=1", "-C", installedPkgDir], {
      stdio: "inherit",
    });

    // Provide consumer app runtime/build packages from local node_modules (excluding minion2web itself)
    const workspaceNodeModules = resolve(repoRoot, "node_modules");
    for (const entry of readdirSync(workspaceNodeModules)) {
      if (entry === pkg.name || entry === ".bin") {
        continue;
      }
      const sourceEntry = join(workspaceNodeModules, entry);
      const targetEntry = join(consumerNodeModules, entry);
      if (!existsSync(targetEntry)) {
        symlinkSync(sourceEntry, targetEntry, "dir");
      }
    }
    cpSync(join(workspaceNodeModules, ".bin"), join(consumerNodeModules, ".bin"), {
      recursive: true,
    });

    writeFileSync(
      join(consumerDir, "package.json"),
      JSON.stringify(
        {
          name: "isolated-consumer-fixture",
          private: true,
          type: "module",
          dependencies: {
            [pkg.name]: `file:${tarballPath}`,
            react: pkg.devDependencies.react,
            "react-dom": pkg.devDependencies["react-dom"],
          },
        },
        null,
        2,
      ),
    );

    writeFileSync(
      join(consumerDir, "tsconfig.json"),
      JSON.stringify(
        {
          compilerOptions: {
            target: "ES2022",
            lib: ["ES2023", "DOM", "DOM.Iterable"],
            module: "ESNext",
            moduleResolution: "Bundler",
            jsx: "react-jsx",
            strict: true,
            noEmit: true,
            skipLibCheck: true,
          },
          include: ["src/**/*.ts", "src/**/*.tsx"],
        },
        null,
        2,
      ),
    );

    writeFileSync(
      join(consumerDir, "vite.config.ts"),
      `import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
`,
    );

    writeFileSync(
      join(consumerDir, "index.html"),
      `<!doctype html>
<html lang="en">
  <head><meta charset="UTF-8" /><title>Consumer Fixture</title></head>
  <body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body>
</html>
`,
    );

    writeFileSync(
      join(consumerDir, "src/index.css"),
      `@import "tailwindcss";
@import "minion2web/react/styles.css";
`,
    );

    writeFileSync(
      join(consumerDir, "src/App.tsx"),
      `import { cn } from "minion2web/core";
import { Button } from "minion2web/react";
import { Badge } from "minion2web/react/badge";
import { Input } from "minion2web/react/input";
import { Separator } from "minion2web/react/separator";

export function App() {
  return (
    <main className="p-6 space-y-4">
      <Button
        id="consumer-btn"
        variant="primary"
        className={cn("rounded-full px-8 bg-blue-600 text-white")}
        data-testid="consumer-button"
      >
        Continue
      </Button>
      <Input id="consumer-input" placeholder="Consumer input" data-testid="consumer-input" />
      <Badge variant="success" data-testid="consumer-badge">Verified</Badge>
      <Separator decorative={false} data-testid="consumer-separator" />
    </main>
  );
}
`,
    );

    writeFileSync(
      join(consumerDir, "src/main.tsx"),
      `import { createRoot } from "react-dom/client";
import "./index.css";
import { App } from "./App";

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(<App />);
}
`,
    );

    console.log("[package:check] 6. Running TypeScript declaration check in isolated consumer...");
    execFileSync(join(consumerNodeModules, ".bin/tsc"), ["--noEmit"], {
      cwd: consumerDir,
      stdio: "inherit",
    });

    console.log("[package:check] 7. Building isolated consumer bundle with Vite + Tailwind v4...");
    execFileSync(join(consumerNodeModules, ".bin/vite"), ["build"], {
      cwd: consumerDir,
      stdio: "inherit",
    });

    console.log("[package:check] 8. Verifying rendered consumer app in headless Chromium...");
    const { server, url } = await startStaticServer(join(consumerDir, "dist"));
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage();
      await page.goto(url, { waitUntil: "networkidle" });

      const button = page.getByTestId("consumer-button");
      await button.waitFor({ state: "visible" });
      const btnText = await button.textContent();
      assert(btnText?.trim() === "Continue", `Unexpected consumer button text: ${btnText}`);

      const computed = await button.evaluate((el) => {
        const style = window.getComputedStyle(el);
        return {
          backgroundColor: style.backgroundColor,
          borderRadius: style.borderRadius,
          display: style.display,
        };
      });
      // Tailwind v4 rounded-full (9999px) and bg-blue-600 must override library @layer components
      assert(
        computed.display === "inline-flex",
        `Expected library styles.css display inline-flex, got ${computed.display}`,
      );
      assert(
        Number.parseFloat(computed.borderRadius) >= 100,
        `Expected Tailwind rounded-full override, got borderRadius=${computed.borderRadius}`,
      );
      assert(
        computed.backgroundColor !== "rgb(24, 24, 27)",
        `Expected Tailwind bg-blue-600 override over default primary background, got ${computed.backgroundColor}`,
      );

      await page.getByTestId("consumer-input").waitFor({ state: "visible" });
      await page.getByTestId("consumer-badge").waitFor({ state: "visible" });
      await page.getByTestId("consumer-separator").waitFor({ state: "visible" });
    } finally {
      await browser.close();
      server.close();
    }

    console.log("[package:check] All package archive & isolated consumer checks passed.");
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
}

runPackageCheck().catch((error) => {
  console.error(error);
  process.exit(1);
});
