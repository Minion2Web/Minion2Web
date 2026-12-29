import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  createThemeVariables,
  cssVar,
  resolveTheme,
  TOKEN_PREFIX,
} from "../../src/core/utilities/tokens.js";

describe("Token utilities and stylesheets", () => {
  it("formats CSS custom property names consistently with --m2w- prefix", () => {
    expect(TOKEN_PREFIX).toBe("m2w");
    expect(cssVar("primary")).toBe("var(--m2w-primary)");
    expect(cssVar("radius-md", "7px")).toBe("var(--m2w-radius-md, 7px)");
    expect(cssVar("--custom-token")).toBe("var(--custom-token)");

    expect(createThemeVariables({ primary: "#1d4ed8", "--custom": 12 })).toEqual({
      "--m2w-primary": "#1d4ed8",
      "--custom": "12",
    });
  });

  it("resolves theme modes deterministically", () => {
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
  });

  it("declares matching core semantic color tokens for both light and dark themes", () => {
    const css = readFileSync(resolve(process.cwd(), "src/tokens/colors.css"), "utf8");
    const [lightSection, darkSection] = css.split('[data-theme="dark"]');
    expect(lightSection).toBeDefined();
    expect(darkSection).toBeDefined();

    const extractVars = (block: string) =>
      Array.from(block.matchAll(/--m2w-[a-z0-9-]+(?=:)/g), (m) => m[0]).sort();

    expect(extractVars(darkSection ?? "")).toEqual(extractVars(lightSection ?? ""));
  });
});
