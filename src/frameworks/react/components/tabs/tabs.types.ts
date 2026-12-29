import type { ButtonHTMLAttributes, HTMLAttributes } from "react";

export interface TabsProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Controlled active tab value.
   */
  value?: string;
  /**
   * Initial active tab value when uncontrolled.
   */
  defaultValue?: string;
  /**
   * Callback fired when the active tab changes.
   */
  onValueChange?: (value: string) => void;
}

export type TabsListProps = HTMLAttributes<HTMLDivElement>;

export interface TabsTriggerProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value"> {
  /**
   * Unique identifier matching a corresponding TabsContent value.
   */
  value: string;
}

export interface TabsContentProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Unique identifier matching a corresponding TabsTrigger value.
   */
  value: string;
}
