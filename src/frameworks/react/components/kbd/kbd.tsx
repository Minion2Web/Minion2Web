import { forwardRef } from "react";
import { cn } from "../../../../core/utilities/cn.js";
import type { KbdProps } from "./kbd.types.js";

export const Kbd = forwardRef<HTMLElement, KbdProps>(({ className, ...props }, ref) => (
  <kbd ref={ref} className={cn("m2w-kbd", className)} {...props} />
));

Kbd.displayName = "Kbd";
