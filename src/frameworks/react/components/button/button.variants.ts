import { cva } from "class-variance-authority";

export const buttonVariants = cva("m2w-button", {
  variants: {
    variant: {
      primary: "m2w-button--primary",
      secondary: "m2w-button--secondary",
      outline: "m2w-button--outline",
      ghost: "m2w-button--ghost",
      danger: "m2w-button--danger",
    },
    size: {
      sm: "m2w-button--sm",
      md: "m2w-button--md",
      lg: "m2w-button--lg",
      icon: "m2w-button--icon",
    },
  },
  defaultVariants: {
    variant: "primary",
    size: "md",
  },
});
