import { cva } from "class-variance-authority";

export const cardVariants = cva("m2w-card", {
  variants: {
    variant: {
      default: "m2w-card--default",
      subtle: "m2w-card--subtle",
      outline: "m2w-card--outline",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});
