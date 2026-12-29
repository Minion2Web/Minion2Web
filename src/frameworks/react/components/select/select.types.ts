import type { SelectHTMLAttributes } from "react";
import type { SizeToken } from "../../../../core/types/index.js";

export type SelectSize = SizeToken;

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  /**
   * Visual height and padding scale.
   * @default "md"
   */
  size?: SelectSize;
  /**
   * Marks the select control as invalid and synchronizes aria-invalid.
   * @default false
   */
  invalid?: boolean;
}
