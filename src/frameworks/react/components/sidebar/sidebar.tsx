import { forwardRef } from "react";
import { cn } from "../../../../core/utilities/cn.js";
import type {
  SidebarContentProps,
  SidebarGroupLabelProps,
  SidebarGroupProps,
  SidebarHeaderProps,
  SidebarMenuItemProps,
  SidebarMenuProps,
  SidebarProps,
} from "./sidebar.types.js";

export const Sidebar = forwardRef<HTMLElement, SidebarProps>(({ className, ...props }, ref) => (
  <aside ref={ref} className={cn("m2w-sidebar", className)} {...props} />
));
Sidebar.displayName = "Sidebar";

export const SidebarHeader = forwardRef<HTMLDivElement, SidebarHeaderProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("m2w-sidebar__header", className)} {...props} />
  ),
);
SidebarHeader.displayName = "SidebarHeader";

export const SidebarContent = forwardRef<HTMLDivElement, SidebarContentProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("m2w-sidebar__content", className)} {...props} />
  ),
);
SidebarContent.displayName = "SidebarContent";

export const SidebarGroup = forwardRef<HTMLDivElement, SidebarGroupProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("m2w-sidebar__group", className)} {...props} />
  ),
);
SidebarGroup.displayName = "SidebarGroup";

export const SidebarGroupLabel = forwardRef<HTMLSpanElement, SidebarGroupLabelProps>(
  ({ className, ...props }, ref) => (
    <span ref={ref} className={cn("m2w-sidebar__group-label", className)} {...props} />
  ),
);
SidebarGroupLabel.displayName = "SidebarGroupLabel";

export const SidebarMenu = forwardRef<HTMLDivElement, SidebarMenuProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("m2w-sidebar__menu", className)} {...props} />
  ),
);
SidebarMenu.displayName = "SidebarMenu";

export const SidebarMenuItem = forwardRef<HTMLButtonElement, SidebarMenuItemProps>(
  ({ className, active = false, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      aria-current={active ? "page" : undefined}
      data-active={active ? "" : undefined}
      className={cn("m2w-sidebar__item", active && "m2w-sidebar__item--active", className)}
      {...props}
    />
  ),
);
SidebarMenuItem.displayName = "SidebarMenuItem";
