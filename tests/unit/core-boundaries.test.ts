import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

function walkTsFiles(dir: string, files: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      walkTsFiles(fullPath, files);
    } else if (fullPath.endsWith(".ts") || fullPath.endsWith(".tsx")) {
      files.push(fullPath);
    }
  }
  return files;
}

const FORBIDDEN_IMPORTS = [
  "react",
  "react-dom",
  "@angular/",
  "vue",
  "svelte",
  "solid-js",
  "lit",
  "sonner",
  "@radix-ui/",
];

describe("Core architecture boundary", () => {
  it("src/core never imports any UI framework or framework-specific primitive", () => {
    const coreDir = resolve(process.cwd(), "src/core");
    const files = walkTsFiles(coreDir);
    expect(files.length).toBeGreaterThan(0);

    const importPattern = /(?:import|export)\s+(?:[^"']+from\s+)?["']([^"']+)["']/g;

    for (const file of files) {
      const content = readFileSync(file, "utf8");
      for (const match of content.matchAll(importPattern)) {
        const specifier = match[1] ?? "";
        for (const forbidden of FORBIDDEN_IMPORTS) {
          const violates =
            specifier === forbidden ||
            specifier.startsWith(`${forbidden}/`) ||
            (forbidden.endsWith("/") && specifier.startsWith(forbidden));
          expect(
            violates,
            `Forbidden framework import "${specifier}" found in core file ${file}`,
          ).toBe(false);
        }
      }
    }
  });
});
