import { forwardRef } from "react";
import { cn } from "../../../../core/utilities/cn.js";
import type { SeparatorProps } from "./separator.types.js";

export const Separator = forwardRef<HTMLDivElement, SeparatorProps>(
  ({ className, orientation = "horizontal", decorative = true, ...props }, ref) => {
    const semanticProps = decorative
      ? { role: "none" as const }
      : {
          role: "separator" as const,
          "aria-orientation": orientation,
        };

    return (
      <div
        ref={ref}
        data-orientation={orientation}
        {...semanticProps}
        className={cn("m2w-separator", className)}
        {...props}
      />
    );
  },
);

Separator.displayName = "Separator";
