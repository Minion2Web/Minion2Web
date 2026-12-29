import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { forwardRef } from "react";
import { cn } from "../../../../core/utilities/cn.js";
import type {
  DropdownContentProps,
  DropdownItemProps,
  DropdownLabelProps,
  DropdownSeparatorProps,
} from "./dropdown.types.js";

export const Dropdown = DropdownMenuPrimitive.Root;
export const DropdownTrigger = DropdownMenuPrimitive.Trigger;

export const DropdownContent = forwardRef<HTMLDivElement, DropdownContentProps>(
  ({ className, sideOffset = 6, ...props }, ref) => (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        ref={ref}
        sideOffset={sideOffset}
        className={cn("m2w-dropdown-content", className)}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  ),
);
DropdownContent.displayName = "DropdownContent";

export const DropdownItem = forwardRef<HTMLDivElement, DropdownItemProps>(
  ({ className, ...props }, ref) => (
    <DropdownMenuPrimitive.Item
      ref={ref}
      className={cn("m2w-dropdown-item", className)}
      {...props}
    />
  ),
);
DropdownItem.displayName = "DropdownItem";

export const DropdownLabel = forwardRef<HTMLDivElement, DropdownLabelProps>(
  ({ className, ...props }, ref) => (
    <DropdownMenuPrimitive.Label
      ref={ref}
      className={cn("m2w-dropdown-label", className)}
      {...props}
    />
  ),
);
DropdownLabel.displayName = "DropdownLabel";

export const DropdownSeparator = forwardRef<HTMLDivElement, DropdownSeparatorProps>(
  ({ className, ...props }, ref) => (
    <DropdownMenuPrimitive.Separator
      ref={ref}
      className={cn("m2w-dropdown-separator", className)}
      {...props}
    />
  ),
);
DropdownSeparator.displayName = "DropdownSeparator";
