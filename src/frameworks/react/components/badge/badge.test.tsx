import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import { Badge } from "./badge.js";

describe("Badge", () => {
  it("renders semantic variants, sizes, and forwards native span attributes", () => {
    const ref = createRef<HTMLSpanElement>();
    render(
      <Badge
        ref={ref}
        id="release-badge"
        variant="success"
        size="sm"
        className="tracking-wide"
        data-testid="release-badge"
      >
        Stable
      </Badge>,
    );

    const badge = screen.getByTestId("release-badge");
    expect(ref.current).toBe(badge);
    expect(badge).toHaveTextContent("Stable");
    expect(badge).toHaveClass("m2w-badge", "m2w-badge--success", "m2w-badge--sm", "tracking-wide");
  });
});
