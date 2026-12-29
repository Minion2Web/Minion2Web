import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Select } from "./index.js";

describe("Select", () => {
  it("forwards options, size variant, and aria-invalid", () => {
    render(
      <Select aria-label="Framework" size="sm" invalid defaultValue="react">
        <option value="react">React</option>
        <option value="vue">Vue</option>
      </Select>,
    );

    const select = screen.getByLabelText("Framework");
    expect(select).toHaveClass("m2w-select", "m2w-select--sm", "m2w-select--invalid");
    expect(select).toHaveAttribute("aria-invalid", "true");
    expect(select).toHaveValue("react");
  });
});
