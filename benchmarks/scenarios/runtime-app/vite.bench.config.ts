import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const repoRoot = resolve(__dirname, "../../..");

export default defineConfig({
  root: __dirname,
  mode: "production",
  plugins: [react()],
  resolve: {
    alias: {
      "minion2web/react/styles.css": resolve(repoRoot, "dist/styles.css"),
      "minion2web/react": resolve(repoRoot, "dist/frameworks/react/index.js"),
    },
  },
  build: {
    outDir: resolve(__dirname, "dist"),
    emptyOutDir: true,
    minify: "esbuild",
    sourcemap: false,
  },
});
