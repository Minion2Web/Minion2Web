import { describe, expect, it } from "vitest";
import { cn } from "../../src/core/utilities/cn.js";

describe("cn utility", () => {
  it("merges conditional classes and resolves conflicting Tailwind utilities", () => {
    expect(cn("px-4 py-2", false && "hidden", "px-8")).toBe("py-2 px-8");
    expect(cn("bg-zinc-900 rounded-md", "bg-blue-600 rounded-full")).toBe(
      "bg-blue-600 rounded-full",
    );
  });
});
