import { cva } from "class-variance-authority";

export const inputVariants = cva("m2w-input", {
  variants: {
    size: {
      sm: "m2w-input--sm",
      md: "m2w-input--md",
      lg: "m2w-input--lg",
    },
  },
  defaultVariants: {
    size: "md",
  },
});
