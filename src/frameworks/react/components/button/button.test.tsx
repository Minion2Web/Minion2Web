import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./button.js";

describe("Button", () => {
  it("renders with native button semantics and default type='button'", () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveClass("m2w-button", "m2w-button--primary", "m2w-button--md");
  });

  it("forwards native HTML attributes, ref, style, className, data-*, and aria-*", () => {
    const ref = createRef<HTMLButtonElement>();
    const onClick = vi.fn();

    render(
      <Button
        ref={ref}
        id="save-button"
        type="submit"
        variant="outline"
        size="lg"
        className="rounded-full bg-blue-600"
        style={{ minWidth: 140 }}
        title="Save changes"
        aria-label="Save changes"
        data-testid="save-button"
        onClick={onClick}
      >
        Save
      </Button>,
    );

    const button = screen.getByTestId("save-button");
    expect(ref.current).toBe(button);
    expect(button).toHaveAttribute("id", "save-button");
    expect(button).toHaveAttribute("type", "submit");
    expect(button).toHaveAttribute("title", "Save changes");
    expect(button).toHaveAttribute("aria-label", "Save changes");
    expect(button).toHaveStyle({ minWidth: "140px" });
    expect(button).toHaveClass(
      "m2w-button--outline",
      "m2w-button--lg",
      "rounded-full",
      "bg-blue-600",
    );

    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("sets aria-busy and disables interaction when loading is true", () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Saving
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Saving" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("data-loading", "");
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});
