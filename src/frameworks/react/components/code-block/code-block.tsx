import { forwardRef, type ReactNode } from "react";
import { cn } from "../../../../core/utilities/cn.js";
import type {
  CodeBlockContentProps,
  CodeBlockHeaderProps,
  CodeBlockProps,
  CodeBlockTitleProps,
} from "./code-block.types.js";

type TokenKind = "comment" | "string" | "keyword" | "tag" | "attr" | "number" | "punct" | "plain";

interface Token {
  kind: TokenKind;
  text: string;
}

const TOKEN_PATTERN =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(<\/?[A-Za-z][A-Za-z0-9._-]*)|(\b(?:import|export|from|const|let|var|function|return|type|interface|extends|true|false|null|undefined|default|as|new|async|await)\b)|([A-Za-z_:][A-Za-z0-9_.:-]*(?=\s*=))|(\b\d+(?:\.\d+)?\b)|(\/>|[{}()[\]<>:=;,])/g;

function tokenizeCode(source: string): Token[] {
  const tokens: Token[] = [];
  let lastIndex = 0;

  for (const match of source.matchAll(TOKEN_PATTERN)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      tokens.push({ kind: "plain", text: source.slice(lastIndex, index) });
    }

    const [full, comment, str, tag, keyword, attr, num, punct] = match;
    if (comment) {
      tokens.push({ kind: "comment", text: full });
    } else if (str) {
      tokens.push({ kind: "string", text: full });
    } else if (tag) {
      tokens.push({ kind: "tag", text: full });
    } else if (keyword) {
      tokens.push({ kind: "keyword", text: full });
    } else if (attr) {
      tokens.push({ kind: "attr", text: full });
    } else if (num) {
      tokens.push({ kind: "number", text: full });
    } else if (punct) {
      tokens.push({ kind: "punct", text: full });
    } else {
      tokens.push({ kind: "plain", text: full });
    }

    lastIndex = index + full.length;
  }

  if (lastIndex < source.length) {
    tokens.push({ kind: "plain", text: source.slice(lastIndex) });
  }

  return tokens;
}

function renderHighlighted(children: ReactNode): ReactNode {
  if (typeof children !== "string") {
    return children;
  }

  const tokens = tokenizeCode(children);
  let offset = 0;
  return tokens.map((token) => {
    const key = `${token.kind}-${offset}`;
    offset += token.text.length;
    if (token.kind === "plain") {
      return token.text;
    }
    return (
      <span key={key} className={`m2w-tok--${token.kind}`}>
        {token.text}
      </span>
    );
  });
}

export const CodeBlock = forwardRef<HTMLDivElement, CodeBlockProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("m2w-code-block", className)} {...props} />
  ),
);
CodeBlock.displayName = "CodeBlock";

export const CodeBlockHeader = forwardRef<HTMLDivElement, CodeBlockHeaderProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("m2w-code-block__header", className)} {...props} />
  ),
);
CodeBlockHeader.displayName = "CodeBlockHeader";

export const CodeBlockTitle = forwardRef<HTMLSpanElement, CodeBlockTitleProps>(
  ({ className, ...props }, ref) => (
    <span ref={ref} className={cn("m2w-code-block__title", className)} {...props} />
  ),
);
CodeBlockTitle.displayName = "CodeBlockTitle";

export const CodeBlockContent = forwardRef<HTMLPreElement, CodeBlockContentProps>(
  ({ className, children, highlight = true, ...props }, ref) => (
    <pre ref={ref} className={cn("m2w-code-block__pre", className)} {...props}>
      <code className="m2w-code-block__code">
        {highlight ? renderHighlighted(children) : children}
      </code>
    </pre>
  ),
);
CodeBlockContent.displayName = "CodeBlockContent";
