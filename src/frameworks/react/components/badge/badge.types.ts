import type { HTMLAttributes } from "react";
import type { SizeToken } from "../../../../core/types/index.js";

export type BadgeVariant = "default" | "secondary" | "outline" | "success" | "warning" | "danger";

export type BadgeSize = SizeToken;

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /**
   * Semantic visual variant.
   * @default "default"
   */
  variant?: BadgeVariant;
  /**
   * Typography and padding size token.
   * @default "md"
   */
  size?: BadgeSize;
}
