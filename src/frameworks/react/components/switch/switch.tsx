import { forwardRef } from "react";
import { cn } from "../../../../core/utilities/cn.js";
import { useControllableState } from "../../hooks/use-controllable-state.js";
import type { SwitchProps } from "./switch.types.js";

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  (
    {
      className,
      checked: checkedProp,
      defaultChecked = false,
      disabled = false,
      onChange,
      "aria-checked": ariaChecked,
      ...props
    },
    ref,
  ) => {
    const [checked, setChecked] = useControllableState({
      value: checkedProp,
      defaultValue: defaultChecked,
    });

    const isChecked = Boolean(ariaChecked ?? checked);

    return (
      <span
        className={cn(
          "m2w-switch",
          isChecked && "m2w-switch--checked",
          disabled && "m2w-switch--disabled",
          className,
        )}
        data-state={isChecked ? "checked" : "unchecked"}
        data-disabled={disabled ? "" : undefined}
      >
        <input
          ref={ref}
          type="checkbox"
          role="switch"
          aria-checked={ariaChecked ?? checked}
          checked={checked}
          disabled={disabled}
          onChange={(event) => {
            setChecked(event.target.checked);
            onChange?.(event);
          }}
          className="m2w-switch__input"
          {...props}
        />
        <span aria-hidden="true" className="m2w-switch__thumb" />
      </span>
    );
  },
);

Switch.displayName = "Switch";
