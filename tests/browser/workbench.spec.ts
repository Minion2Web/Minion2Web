import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";

const axeSource = readFileSync(resolve(process.cwd(), "node_modules/axe-core/axe.min.js"), "utf8");

test.describe("Internal Development Laboratory E2E", () => {
  test("navigates from framework selection (/) to React explorer (/react) and component lab (/react/button)", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: "Minion2Web Development Laboratory" }),
    ).toBeVisible();
    await expect(page.getByTestId("framework-card-react")).toBeVisible();
    await expect(page.getByTestId("framework-card-angular")).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await expect(page.getByTestId("framework-card-vue")).toHaveAttribute("aria-disabled", "true");

    await page.getByTestId("framework-card-react").click();
    await expect(page).toHaveURL(/\/react$/);
    await expect(page.getByRole("heading", { name: "React Component Explorer" })).toBeVisible();

    // Search filters components live
    await page.getByTestId("explorer-search").fill("separator");
    await expect(page.getByTestId("explorer-row-separator")).toBeVisible();
    await expect(page.getByTestId("explorer-row-button")).toHaveCount(0);

    await page.getByTestId("explorer-search").fill("");
    await page.getByRole("button", { name: "Button" }).click();
    await expect(page).toHaveURL(/\/react\/button$/);
    await expect(page.getByTestId("lab-preview-button")).toBeVisible();
  });

  test("interactive controls update live component preview, code snippet, and Tailwind v4 overrides", async ({
    page,
  }) => {
    await page.goto("/react/button");

    const previewButton = page.getByTestId("lab-preview-button");
    await expect(previewButton).toHaveText("Save changes");

    // Mutate label, variant, and Tailwind override className
    await page.getByTestId("control-label").fill("Continue");
    await page.getByTestId("control-variant").selectOption("outline");
    await page.getByTestId("control-className").fill("rounded-full px-8 bg-blue-600 text-white");

    await expect(previewButton).toHaveText("Continue");
    await expect(previewButton).toHaveClass(/m2w-button--outline/);

    const computed = await previewButton.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return {
        borderRadius: Number.parseFloat(style.borderRadius),
        backgroundColor: style.backgroundColor,
      };
    });
    expect(computed.borderRadius).toBeGreaterThanOrEqual(100);
    expect(computed.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");

    // Code tab reflects active props
    await page.getByTestId("inspector-tab-code").click();
    await expect(page.getByTestId("live-code-snippet")).toContainText('variant="outline"');
    await expect(page.getByTestId("live-code-snippet")).toContainText("Continue");
  });

  test("captures React render errors in Diagnostics panel and clears them cleanly", async ({
    page,
  }) => {
    await page.goto("/react/input");

    await page.getByTestId("inspector-tab-diagnostics").click();
    await expect(page.getByTestId("diagnostics-empty")).toBeVisible();

    await page.getByTestId("diagnostics-trigger-fault").click();
    await expect(page.getByTestId("component-error-fallback")).toBeVisible();
    await expect(page.getByTestId("diagnostics-list")).toContainText(
      "Simulated component render error",
    );

    await page.getByTestId("diagnostics-clear").click();
    await expect(page.getByTestId("lab-preview-input")).toBeVisible();
  });

  test("passes real-browser axe-core accessibility & color contrast audit in light and dark themes", async ({
    page,
  }) => {
    await page.goto("/react/button");
    await page.getByTestId("inspector-tab-states").click();

    await page.addScriptTag({ content: axeSource });
    const lightAudit = await page.evaluate(async () => {
      const axeGlobal = (
        window as unknown as { axe: { run: (ctx: Element) => Promise<{ violations: unknown[] }> } }
      ).axe;
      const stage = document.querySelector(".wb-inspector-body");
      return axeGlobal.run(stage ?? document.body);
    });
    expect(lightAudit.violations).toEqual([]);

    await page.getByTestId("theme-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.locator(".wb-inspector-body .m2w-button--outline")).toHaveCSS(
      "color",
      "rgb(244, 244, 245)",
    );

    const darkAudit = await page.evaluate(async () => {
      const axeGlobal = (
        window as unknown as { axe: { run: (ctx: Element) => Promise<{ violations: unknown[] }> } }
      ).axe;
      const stage = document.querySelector(".wb-inspector-body");
      return axeGlobal.run(stage ?? document.body);
    });
    expect(darkAudit.violations).toEqual([]);
  });
});
