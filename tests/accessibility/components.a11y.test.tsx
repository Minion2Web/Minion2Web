import { render } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Separator,
} from "../../src/frameworks/react/index.js";

describe("Accessibility audits (axe-core)", () => {
  it("foundation components have zero WCAG AA violations", async () => {
    const { container } = render(
      <main>
        <h1>Component Accessibility Fixture</h1>
        <Button variant="primary">Save changes</Button>
        <Button variant="outline" disabled>
          Disabled action
        </Button>
        <Button variant="secondary" loading>
          Submitting
        </Button>
        <label htmlFor="a11y-input">Workspace name</label>
        <Input id="a11y-input" placeholder="minion2web" />
        <label htmlFor="a11y-invalid">Invalid field</label>
        <Input id="a11y-invalid" invalid defaultValue="bad" />
        <Badge variant="success">Verified</Badge>
        <Separator decorative={false} />
        <Dialog open>
          <DialogTrigger asChild>
            <Button>Open</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Accessible Dialog</DialogTitle>
              <DialogDescription>Includes title and description landmarks.</DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </main>,
    );

    const results = await axe.run(container, {
      rules: {
        // Color contrast is audited in real Chromium via Playwright where computed styles exist.
        "color-contrast": { enabled: false },
      },
    });

    expect(results.violations).toEqual([]);
  });
});
