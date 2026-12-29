import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  root: resolve(__dirname, "dev"),
  appType: "spa",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "minion2web/core": resolve(__dirname, "src/core/index.ts"),
      "minion2web/react/styles.css": resolve(__dirname, "src/styles/index.css"),
      "minion2web/styles.css": resolve(__dirname, "src/styles/index.css"),
      "minion2web/tokens.css": resolve(__dirname, "src/tokens/index.css"),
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
  server: {
    fs: {
      allow: [__dirname],
    },
    strictPort: false,
  },
});
