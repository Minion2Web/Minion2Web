import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { diagnosticsStore } from "../../dev/diagnostics/diagnostics-store.js";
import { ComponentErrorBoundary } from "../../dev/diagnostics/error-boundary.js";
import {
  Badge,
  Button,
  Input,
  Separator,
  ThemeProvider,
  useTheme,
} from "../../src/frameworks/react/index.js";

function ThemeToggleHarness() {
  const { resolvedTheme, toggleTheme } = useTheme();
  return (
    <div>
      <Badge data-testid="active-theme">{resolvedTheme}</Badge>
      <Button onClick={toggleTheme}>Toggle theme</Button>
    </div>
  );
}

function AlwaysThrows(): never {
  throw new Error("Intentional boundary test failure");
}

describe("Integration: providers, composition, and diagnostics", () => {
  it("composes form components and switches ThemeProvider data-theme", () => {
    render(
      <ThemeProvider defaultMode="light">
        <ThemeToggleHarness />
        <Separator />
        <Input aria-label="Project name" defaultValue="minion2web" />
      </ThemeProvider>,
    );

    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(screen.getByTestId("active-theme")).toHaveTextContent("light");

    fireEvent.click(screen.getByRole("button", { name: "Toggle theme" }));
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(screen.getByTestId("active-theme")).toHaveTextContent("dark");
  });

  it("captures React render errors in ComponentErrorBoundary and records them in diagnosticsStore", () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    diagnosticsStore.clear();

    try {
      render(
        <ComponentErrorBoundary componentSlug="button" resetKey="k1">
          <AlwaysThrows />
        </ComponentErrorBoundary>,
      );

      expect(screen.getByTestId("component-error-fallback")).toHaveTextContent(
        "Intentional boundary test failure",
      );

      const events = diagnosticsStore.getSnapshot();
      const boundaryEvent = events.find(
        (event) =>
          event.source === "error-boundary" &&
          event.componentSlug === "button" &&
          event.message.includes("Intentional boundary test failure"),
      );
      expect(boundaryEvent).toBeDefined();
      expect(boundaryEvent?.severity).toBe("error");
      expect(boundaryEvent?.timestamp).toBeTruthy();

      diagnosticsStore.clear("button");
      expect(
        diagnosticsStore.getSnapshot().filter((event) => event.componentSlug === "button"),
      ).toHaveLength(0);
    } finally {
      consoleSpy.mockRestore();
    }
  });
});
