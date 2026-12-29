import { createContext, forwardRef, type KeyboardEvent, useContext, useId, useMemo } from "react";
import { cn } from "../../../../core/utilities/cn.js";
import { useControllableState } from "../../hooks/use-controllable-state.js";
import type { TabsContentProps, TabsListProps, TabsProps, TabsTriggerProps } from "./tabs.types.js";

interface TabsContextValue {
  baseId: string;
  activeValue: string;
  setActiveValue: (next: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(componentName: string): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) {
    throw new Error(`${componentName} must be used within a <Tabs> component.`);
  }
  return ctx;
}

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(
  ({ className, value, defaultValue = "", onValueChange, children, ...props }, ref) => {
    const baseId = useId();
    const [activeValue, setActiveValue] = useControllableState({
      value,
      defaultValue,
      onChange: onValueChange,
    });

    const contextValue = useMemo<TabsContextValue>(
      () => ({ baseId, activeValue, setActiveValue }),
      [baseId, activeValue, setActiveValue],
    );

    return (
      <TabsContext.Provider value={contextValue}>
        <div ref={ref} className={cn("m2w-tabs", className)} {...props}>
          {children}
        </div>
      </TabsContext.Provider>
    );
  },
);
Tabs.displayName = "Tabs";

export const TabsList = forwardRef<HTMLDivElement, TabsListProps>(
  ({ className, onKeyDown, ...props }, ref) => {
    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) {
        return;
      }

      const tabKeys = ["ArrowRight", "ArrowLeft", "Home", "End"];
      if (!tabKeys.includes(event.key)) {
        return;
      }

      const list = event.currentTarget;
      const triggers = Array.from(
        list.querySelectorAll<HTMLButtonElement>('[role="tab"]:not([disabled])'),
      );
      if (triggers.length === 0) {
        return;
      }

      const currentIndex = triggers.indexOf(document.activeElement as HTMLButtonElement);
      let nextIndex = currentIndex === -1 ? 0 : currentIndex;

      if (event.key === "ArrowRight") {
        nextIndex = (currentIndex + 1) % triggers.length;
      } else if (event.key === "ArrowLeft") {
        nextIndex = (currentIndex - 1 + triggers.length) % triggers.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = triggers.length - 1;
      }

      event.preventDefault();
      const target = triggers[nextIndex];
      target?.focus();
      target?.click();
    };

    return (
      <div
        ref={ref}
        role="tablist"
        aria-orientation="horizontal"
        className={cn("m2w-tabs__list", className)}
        onKeyDown={handleKeyDown}
        {...props}
      />
    );
  },
);
TabsList.displayName = "TabsList";

export const TabsTrigger = forwardRef<HTMLButtonElement, TabsTriggerProps>(
  ({ className, value, onClick, type = "button", ...props }, ref) => {
    const { baseId, activeValue, setActiveValue } = useTabsContext("TabsTrigger");
    const isActive = activeValue === value;

    return (
      <button
        ref={ref}
        id={`${baseId}-tab-${value}`}
        type={type}
        role="tab"
        aria-selected={isActive}
        aria-controls={`${baseId}-panel-${value}`}
        tabIndex={isActive ? 0 : -1}
        data-state={isActive ? "active" : "inactive"}
        className={cn("m2w-tabs__trigger", isActive && "m2w-tabs__trigger--active", className)}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) {
            setActiveValue(value);
          }
        }}
        {...props}
      />
    );
  },
);
TabsTrigger.displayName = "TabsTrigger";

export const TabsContent = forwardRef<HTMLDivElement, TabsContentProps>(
  ({ className, value, children, ...props }, ref) => {
    const { baseId, activeValue } = useTabsContext("TabsContent");
    const isActive = activeValue === value;

    if (!isActive) {
      return null;
    }

    return (
      <div
        ref={ref}
        id={`${baseId}-panel-${value}`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${value}`}
        data-state="active"
        className={cn("m2w-tabs__content", className)}
        {...props}
      >
        {children}
      </div>
    );
  },
);
TabsContent.displayName = "TabsContent";
