import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
} from "./index.js";

describe("Sidebar", () => {
  it("marks active item with aria-current page", () => {
    render(
      <Sidebar aria-label="Main nav">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>General</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem active>Button</SidebarMenuItem>
              <SidebarMenuItem>Input</SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>,
    );

    expect(screen.getByRole("button", { name: "Button" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Input" })).not.toHaveAttribute("aria-current");
  });
});
