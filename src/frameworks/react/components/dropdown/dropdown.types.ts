import type * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import type { ComponentPropsWithoutRef } from "react";

export type DropdownProps = ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Root>;
export type DropdownTriggerProps = ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Trigger>;
export type DropdownContentProps = ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>;
export type DropdownItemProps = ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item>;
export type DropdownLabelProps = ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label>;
export type DropdownSeparatorProps = ComponentPropsWithoutRef<
  typeof DropdownMenuPrimitive.Separator
>;
