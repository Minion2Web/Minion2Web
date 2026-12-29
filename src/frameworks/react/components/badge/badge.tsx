import { forwardRef } from "react";
import { cn } from "../../../../core/utilities/cn.js";
import type { BadgeProps } from "./badge.types.js";
import { badgeVariants } from "./badge.variants.js";

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "default", size = "md", ...props }, ref) => {
    return (
      <span ref={ref} className={cn(badgeVariants({ variant, size }), className)} {...props} />
    );
  },
);

Badge.displayName = "Badge";
