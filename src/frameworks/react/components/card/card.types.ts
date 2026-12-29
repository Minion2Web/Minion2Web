import type { HTMLAttributes } from "react";

export type CardVariant = "default" | "subtle" | "outline";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Visual surface treatment for the card container.
   * @default "default"
   */
  variant?: CardVariant;
}

export type CardHeaderProps = HTMLAttributes<HTMLDivElement>;
export type CardTitleProps = HTMLAttributes<HTMLHeadingElement>;
export type CardDescriptionProps = HTMLAttributes<HTMLParagraphElement>;
export type CardContentProps = HTMLAttributes<HTMLDivElement>;
export type CardFooterProps = HTMLAttributes<HTMLDivElement>;
