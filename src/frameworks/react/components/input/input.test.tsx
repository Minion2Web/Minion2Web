import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { Input } from "./input.js";

describe("Input", () => {
  it("renders with default classes and forwards ref and native attributes", () => {
    const ref = createRef<HTMLInputElement>();
    const onChange = vi.fn();

    render(
      <Input
        ref={ref}
        id="email-input"
        type="email"
        size="lg"
        htmlSize={32}
        placeholder="name@example.com"
        className="rounded-none"
        aria-label="Email address"
        data-testid="email-input"
        onChange={onChange}
      />,
    );

    const input = screen.getByTestId("email-input");
    expect(ref.current).toBe(input);
    expect(input).toHaveAttribute("id", "email-input");
    expect(input).toHaveAttribute("type", "email");
    expect(input).toHaveAttribute("size", "32");
    expect(input).toHaveClass("m2w-input", "m2w-input--lg", "rounded-none");

    fireEvent.change(input, { target: { value: "dev@example.com" } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("synchronizes invalid prop with aria-invalid and data-invalid", () => {
    render(<Input aria-label="Username" invalid readOnly />);
    const input = screen.getByRole("textbox", { name: "Username" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("data-invalid", "");
    expect(input).toHaveAttribute("readonly");
  });
});
