import { forwardRef } from "react";
import { cn } from "../../../../core/utilities/cn.js";
import type { InputProps } from "./input.types.js";
import { inputVariants } from "./input.variants.js";

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      size = "md",
      htmlSize,
      invalid = false,
      type = "text",
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref,
  ) => {
    const resolvedInvalid = invalid || ariaInvalid === true || ariaInvalid === "true";

    return (
      <input
        ref={ref}
        type={type}
        size={htmlSize}
        aria-invalid={resolvedInvalid ? true : ariaInvalid}
        data-invalid={resolvedInvalid ? "" : undefined}
        className={cn(inputVariants({ size }), className)}
        {...props}
      />
    );
  },
);

Input.displayName = "Input";
