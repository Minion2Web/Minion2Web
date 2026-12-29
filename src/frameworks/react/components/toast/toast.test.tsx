import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Toaster, toast } from "./toast.js";

describe("Toast", () => {
  it("mounts Toaster and exposes imperative toast helpers", () => {
    const { container } = render(<Toaster position="bottom-right" />);
    expect(container).toBeTruthy();

    const id = toast.success("Saved configuration");
    expect(id).toBeDefined();
    toast.dismiss(id);
  });
});
