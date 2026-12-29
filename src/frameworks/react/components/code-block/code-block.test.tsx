import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockTitle } from "./index.js";

describe("CodeBlock", () => {
  it("renders header title and highlights code tokens", () => {
    const { container } = render(
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>Snippet</CodeBlockTitle>
        </CodeBlockHeader>
        <CodeBlockContent>{'import { Button } from "minion2web/react/button";'}</CodeBlockContent>
      </CodeBlock>,
    );

    expect(screen.getByText("Snippet")).toBeInTheDocument();
    expect(container.querySelector(".m2w-tok--keyword")?.textContent).toBe("import");
    expect(container.querySelector(".m2w-tok--string")?.textContent).toBe(
      '"minion2web/react/button"',
    );
  });

  it("supports opting out of syntax highlighting", () => {
    const { container } = render(
      <CodeBlock>
        <CodeBlockContent highlight={false}>{"const x = 1;"}</CodeBlockContent>
      </CodeBlock>,
    );

    expect(container.querySelector(".m2w-tok--keyword")).toBeNull();
    expect(screen.getByText("const x = 1;").tagName).toBe("CODE");
  });
});
