import type { ButtonHTMLAttributes, HTMLAttributes } from "react";

export type SidebarProps = HTMLAttributes<HTMLElement>;
export type SidebarHeaderProps = HTMLAttributes<HTMLDivElement>;
export type SidebarContentProps = HTMLAttributes<HTMLDivElement>;
export type SidebarGroupProps = HTMLAttributes<HTMLDivElement>;
export type SidebarGroupLabelProps = HTMLAttributes<HTMLSpanElement>;
export type SidebarMenuProps = HTMLAttributes<HTMLDivElement>;

export interface SidebarMenuItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * Marks the item as the current active route and emits aria-current="page".
   * @default false
   */
  active?: boolean;
}
