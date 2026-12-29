import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { brotliCompressSync, gzipSync } from "node:zlib";
import { build } from "vite";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = resolve(__dirname, "../..");

function measureBytes(buffer) {
  const raw = buffer.byteLength;
  const gzip = gzipSync(buffer, { level: 9 }).byteLength;
  const brotli = brotliCompressSync(buffer).byteLength;
  return { rawBytes: raw, gzipBytes: gzip, brotliBytes: brotli };
}

export async function runBundleAnalysis() {
  const tempDir = mkdtempSync(join(tmpdir(), "minion2web-bundle-bench-"));
  const targets = [
    {
      name: "react-barrel-all",
      code: `export * from "${resolve(repoRoot, "dist/frameworks/react/index.js").replaceAll("\\", "/")}";`,
    },
    {
      name: "button-from-barrel",
      code: `export { Button } from "${resolve(repoRoot, "dist/frameworks/react/index.js").replaceAll("\\", "/")}";`,
    },
    {
      name: "button",
      code: `export { Button } from "${resolve(repoRoot, "dist/frameworks/react/components/button/index.js").replaceAll("\\", "/")}";`,
    },
    {
      name: "input",
      code: `export { Input } from "${resolve(repoRoot, "dist/frameworks/react/components/input/index.js").replaceAll("\\", "/")}";`,
    },
    {
      name: "badge",
      code: `export { Badge } from "${resolve(repoRoot, "dist/frameworks/react/components/badge/index.js").replaceAll("\\", "/")}";`,
    },
    {
      name: "separator",
      code: `export { Separator } from "${resolve(repoRoot, "dist/frameworks/react/components/separator/index.js").replaceAll("\\", "/")}";`,
    },
    {
      name: "dialog",
      code: `export { Dialog, DialogTrigger, DialogContent, DialogTitle } from "${resolve(repoRoot, "dist/frameworks/react/components/dialog/index.js").replaceAll("\\", "/")}";`,
    },
    {
      name: "dropdown",
      code: `export { Dropdown, DropdownTrigger, DropdownContent, DropdownItem } from "${resolve(repoRoot, "dist/frameworks/react/components/dropdown/index.js").replaceAll("\\", "/")}";`,
    },
    {
      name: "toast",
      code: `export { Toaster, toast } from "${resolve(repoRoot, "dist/frameworks/react/components/toast/index.js").replaceAll("\\", "/")}";`,
    },
    {
      name: "core",
      code: `export * from "${resolve(repoRoot, "dist/core/index.js").replaceAll("\\", "/")}";`,
    },
  ];

  const results = {};

  try {
    const ownExternalDeps = [
      "react",
      "react-dom",
      "react/jsx-runtime",
      "clsx",
      "tailwind-merge",
      "class-variance-authority",
      "sonner",
      "@radix-ui/react-dialog",
      "@radix-ui/react-dropdown-menu",
    ];

    for (const target of targets) {
      const entryFile = join(tempDir, `${target.name}.js`);
      const outDir = join(tempDir, `out-${target.name}`);
      const ownOutDir = join(tempDir, `out-own-${target.name}`);
      writeFileSync(entryFile, target.code, "utf8");

      const output = await build({
        configFile: false,
        logLevel: "silent",
        mode: "production",
        build: {
          outDir,
          emptyOutDir: true,
          minify: "esbuild",
          sourcemap: false,
          lib: {
            entry: entryFile,
            formats: ["es"],
            fileName: () => "bundle.js",
          },
          rollupOptions: {
            external: ["react", "react-dom", "react/jsx-runtime"],
          },
        },
      });

      await build({
        configFile: false,
        logLevel: "silent",
        mode: "production",
        build: {
          outDir: ownOutDir,
          emptyOutDir: true,
          minify: "esbuild",
          sourcemap: false,
          lib: {
            entry: entryFile,
            formats: ["es"],
            fileName: () => "own.js",
          },
          rollupOptions: {
            external: (id) => ownExternalDeps.some((pkg) => id === pkg || id.startsWith(`${pkg}/`)),
          },
        },
      });

      const bundleCode = readFileSync(join(outDir, "bundle.js"));
      const ownCode = readFileSync(join(ownOutDir, "own.js"));
      const metrics = measureBytes(bundleCode);
      const ownMetrics = measureBytes(ownCode);
      const codeStr = bundleCode.toString("utf8");

      results[target.name] = {
        ownGzipBytes: ownMetrics.gzipBytes,
        minifiedBytes: metrics.rawBytes,
        gzipBytes: metrics.gzipBytes,
        brotliBytes: metrics.brotliBytes,
        containsSonner: codeStr.includes("sonner") || codeStr.includes("data-sonner-toaster"),
        containsRadixDialog: codeStr.includes("DialogOverlay") || codeStr.includes("radix-dialog"),
        chunks: Array.isArray(output) ? output.length : 1,
      };
    }

    const stylesCss = readFileSync(resolve(repoRoot, "dist/styles.css"));
    const tokensCss = readFileSync(resolve(repoRoot, "dist/tokens.css"));

    results["styles.css"] = {
      minifiedBytes: stylesCss.byteLength,
      gzipBytes: gzipSync(stylesCss, { level: 9 }).byteLength,
      brotliBytes: brotliCompressSync(stylesCss).byteLength,
    };

    results["tokens.css"] = {
      minifiedBytes: tokensCss.byteLength,
      gzipBytes: gzipSync(tokensCss, { level: 9 }).byteLength,
      brotliBytes: brotliCompressSync(tokensCss).byteLength,
    };

    const treeShakingVerified =
      results["button-from-barrel"].gzipBytes < results["react-barrel-all"].gzipBytes &&
      !results["button-from-barrel"].containsSonner &&
      !results["button-from-barrel"].containsRadixDialog;

    return {
      targets: results,
      treeShakingVerified,
    };
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
}
