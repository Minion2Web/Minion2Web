import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * Visual hierarchy variant.
   * @default "primary"
   */
  variant?: ButtonVariant;
  /**
   * Control size token.
   * @default "md"
   */
  size?: ButtonSize;
  /**
   * Displays an inline spinner, sets aria-busy, and prevents duplicate activation.
   * @default false
   */
  loading?: boolean;
}
