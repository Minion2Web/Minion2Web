import { forwardRef } from "react";
import { cn } from "../../../../core/utilities/cn.js";
import type { SelectProps } from "./select.types.js";
import { selectVariants } from "./select.variants.js";

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, size = "md", invalid = false, "aria-invalid": ariaInvalid, ...props }, ref) => (
    <select
      ref={ref}
      aria-invalid={invalid || ariaInvalid || undefined}
      data-invalid={invalid ? "" : undefined}
      className={cn(selectVariants({ size, invalid }), className)}
      {...props}
    />
  ),
);

Select.displayName = "Select";
