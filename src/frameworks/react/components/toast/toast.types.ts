import type { ReactNode } from "react";
import type { ToasterProps as SonnerToasterProps } from "sonner";

export type ToastPosition =
  "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";

export interface ToasterProps extends Omit<SonnerToasterProps, "theme"> {
  /**
   * Theme mode applied to the toast container.
   * @default "system"
   */
  theme?: "light" | "dark" | "system";
  /**
   * Viewport anchor position.
   * @default "bottom-right"
   */
  position?: ToastPosition;
}

export interface ToastOptions {
  id?: string | number;
  description?: ReactNode;
  duration?: number;
}
