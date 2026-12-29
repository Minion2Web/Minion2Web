import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const repoRoot = process.cwd();
const cliPath = resolve(repoRoot, "dist/cli/index.js");

function runCli(args: string[]): string {
  return execFileSync("node", [cliPath, ...args], {
    cwd: repoRoot,
    encoding: "utf8",
  });
}

describe("Minion2Web CLI & source registry", () => {
  it("lists available components and per-component dependencies", () => {
    const output = runCli(["list"]);
    expect(output).toContain("button");
    expect(output).toContain("dialog");
    expect(output).toContain("@radix-ui/react-dialog");
    expect(output).toContain("sonner");
  });

  it("initializes m2w.config.json and copies only requested components with minimal deps", () => {
    const tempDir = mkdtempSync(join(tmpdir(), "m2w-cli-test-"));
    try {
      writeFileSync(
        join(tempDir, "package.json"),
        JSON.stringify({ name: "temp-app", dependencies: { react: "^19.0.0" } }, null, 2),
      );

      runCli(["init", "--cwd", tempDir, "--skip-install"]);

      const configPath = join(tempDir, "m2w.config.json");
      expect(existsSync(configPath)).toBe(true);
      const config = JSON.parse(readFileSync(configPath, "utf8"));
      expect(config.framework).toBe("react");
      expect(config.componentsDir).toBe("src/components/m2w");
      expect(existsSync(join(tempDir, "src/lib/m2w/cn.ts"))).toBe(true);
      expect(existsSync(join(tempDir, "src/styles/m2w/m2w.css"))).toBe(true);

      // Adding button must NOT require Radix or Sonner
      const addButtonOutput = runCli(["add", "button", "--cwd", tempDir, "--skip-install"]);
      expect(existsSync(join(tempDir, "src/components/m2w/button/button.tsx"))).toBe(true);
      expect(existsSync(join(tempDir, "src/components/m2w/dialog/dialog.tsx"))).toBe(false);
      expect(addButtonOutput).toContain("class-variance-authority, clsx, tailwind-merge");
      expect(addButtonOutput).not.toContain("@radix-ui/react-dialog");
      expect(addButtonOutput).not.toContain("sonner");

      const buttonSource = readFileSync(
        join(tempDir, "src/components/m2w/button/button.tsx"),
        "utf8",
      );
      expect(buttonSource).not.toContain("../../../../core/");
      expect(buttonSource).toContain("lib/m2w/cn");

      // CSS entry includes tokens and button styles only
      const cssEntry = readFileSync(join(tempDir, "src/styles/m2w/m2w.css"), "utf8");
      expect(cssEntry).toContain("button.styles.css");
      expect(cssEntry).not.toContain("dialog.styles.css");

      // Adding dialog pulls in only @radix-ui/react-dialog (not sonner)
      const addDialogOutput = runCli(["add", "dialog", "--cwd", tempDir, "--skip-install"]);
      expect(existsSync(join(tempDir, "src/components/m2w/dialog/dialog.tsx"))).toBe(true);
      expect(addDialogOutput).toContain("@radix-ui/react-dialog");
      expect(addDialogOutput).not.toContain("sonner");
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });
});
