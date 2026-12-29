import type { HTMLAttributes } from "react";
import type { Orientation } from "../../../../core/types/index.js";

export interface SeparatorProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Direction of the visual divider.
   * @default "horizontal"
   */
  orientation?: Orientation;
  /**
   * When true, hides the separator from assistive technology via role="none".
   * Set to false when the divider conveys a semantic section boundary.
   * @default true
   */
  decorative?: boolean;
}
