import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Switch } from "./index.js";

describe("Switch", () => {
  it("exposes switch role and toggles state", () => {
    const onChange = vi.fn();
    render(<Switch aria-label="Notifications" onChange={onChange} />);

    const toggle = screen.getByRole("switch", { name: "Notifications" });
    expect(toggle).not.toBeChecked();

    fireEvent.click(toggle);
    expect(toggle).toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
