/**
 * Root framework-agnostic entry point for Minion2Web.
 * Import React components from "minion2web/react" or component subpaths
 * such as "minion2web/react/button".
 */
export const PRODUCT_NAME = "Minion2Web" as const;
export const LIBRARY_IDENTITY = "minion2web" as const;

export * from "./core/index.js";
