import { cva } from "class-variance-authority";

export const badgeVariants = cva("m2w-badge", {
  variants: {
    variant: {
      default: "m2w-badge--default",
      secondary: "m2w-badge--secondary",
      outline: "m2w-badge--outline",
      success: "m2w-badge--success",
      warning: "m2w-badge--warning",
      danger: "m2w-badge--danger",
    },
    size: {
      sm: "m2w-badge--sm",
      md: "m2w-badge--md",
      lg: "m2w-badge--lg",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "md",
  },
});
