import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "../button/button.js";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
  DropdownTrigger,
} from "./dropdown.js";

describe("Dropdown", () => {
  it("renders menu items when opened in controlled mode", () => {
    render(
      <Dropdown open>
        <DropdownTrigger asChild>
          <Button>Options</Button>
        </DropdownTrigger>
        <DropdownContent>
          <DropdownLabel>Actions</DropdownLabel>
          <DropdownItem>Inspect</DropdownItem>
          <DropdownSeparator />
          <DropdownItem disabled>Archive</DropdownItem>
        </DropdownContent>
      </Dropdown>,
    );

    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Inspect" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Archive" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });
});
