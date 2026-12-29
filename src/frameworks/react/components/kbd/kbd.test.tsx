import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Kbd } from "./index.js";

describe("Kbd", () => {
  it("renders native kbd element", () => {
    render(<Kbd>/</Kbd>);
    const el = screen.getByText("/");
    expect(el.tagName).toBe("KBD");
    expect(el).toHaveClass("m2w-kbd");
  });
});
