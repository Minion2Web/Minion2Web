import type { HTMLAttributes } from "react";

export type CodeBlockProps = HTMLAttributes<HTMLDivElement>;
export type CodeBlockHeaderProps = HTMLAttributes<HTMLDivElement>;
export type CodeBlockTitleProps = HTMLAttributes<HTMLSpanElement>;

export interface CodeBlockContentProps extends HTMLAttributes<HTMLPreElement> {
  /**
   * Enables lightweight zero-dependency syntax highlighting for string children.
   * @default true
   */
  highlight?: boolean;
}
