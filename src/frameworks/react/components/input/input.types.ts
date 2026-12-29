import type { InputHTMLAttributes } from "react";
import type { SizeToken } from "../../../../core/types/index.js";

export type InputSize = SizeToken;

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  /**
   * Visual height and padding size token.
   * @default "md"
   */
  size?: InputSize;
  /**
   * Native HTML `size` attribute when character-width sizing is explicitly desired.
   */
  htmlSize?: number;
  /**
   * Marks the input invalid and synchronizes aria-invalid.
   * @default false
   */
  invalid?: boolean;
}
