import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "minion2web/core": resolve(__dirname, "src/core/index.ts"),
      "minion2web/react/button": resolve(
        __dirname,
        "src/frameworks/react/components/button/index.ts",
      ),
      "minion2web/react/input": resolve(__dirname, "src/frameworks/react/components/input/index.ts"),
      "minion2web/react/badge": resolve(__dirname, "src/frameworks/react/components/badge/index.ts"),
      "minion2web/react/separator": resolve(
        __dirname,
        "src/frameworks/react/components/separator/index.ts",
      ),
      "minion2web/react/dialog": resolve(
        __dirname,
        "src/frameworks/react/components/dialog/index.ts",
      ),
      "minion2web/react/dropdown": resolve(
        __dirname,
        "src/frameworks/react/components/dropdown/index.ts",
      ),
      "minion2web/react/toast": resolve(__dirname, "src/frameworks/react/components/toast/index.ts"),
      "minion2web/react": resolve(__dirname, "src/frameworks/react/index.ts"),
      minion2web: resolve(__dirname, "src/index.ts"),
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: [
      "src/**/*.test.{ts,tsx}",
      "tests/unit/**/*.test.{ts,tsx}",
      "tests/integration/**/*.test.{ts,tsx}",
      "tests/accessibility/**/*.test.{ts,tsx}",
    ],
    exclude: ["node_modules", "dist", "tests/browser/**"],
  },
});
