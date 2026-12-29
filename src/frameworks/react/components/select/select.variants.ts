import { cva } from "class-variance-authority";

export const selectVariants = cva("m2w-select", {
  variants: {
    size: {
      sm: "m2w-select--sm",
      md: "m2w-select--md",
      lg: "m2w-select--lg",
    },
    invalid: {
      true: "m2w-select--invalid",
      false: "",
    },
  },
  defaultVariants: {
    size: "md",
    invalid: false,
  },
});
