import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import { Separator } from "./separator.js";

describe("Separator", () => {
  it("renders decorative horizontal divider by default", () => {
    const ref = createRef<HTMLDivElement>();
    render(<Separator ref={ref} data-testid="sep" />);
    const sep = screen.getByTestId("sep");
    expect(ref.current).toBe(sep);
    expect(sep).toHaveAttribute("role", "none");
    expect(sep).toHaveAttribute("data-orientation", "horizontal");
  });

  it("exposes semantic separator role and aria-orientation when decorative is false", () => {
    render(<Separator orientation="vertical" decorative={false} />);
    const sep = screen.getByRole("separator");
    expect(sep).toHaveAttribute("aria-orientation", "vertical");
    expect(sep).toHaveAttribute("data-orientation", "vertical");
  });
});
