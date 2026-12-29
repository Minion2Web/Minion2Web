import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const externalPackages = [
  "react",
  "react-dom",
  "react/jsx-runtime",
  "react/jsx-dev-runtime",
  "clsx",
  "tailwind-merge",
  "class-variance-authority",
  "sonner",
  "@radix-ui/react-dialog",
  "@radix-ui/react-dropdown-menu",
];

function isExternal(id: string): boolean {
  return externalPackages.some((pkg) => id === pkg || id.startsWith(`${pkg}/`));
}

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: true,
    minify: false,
    cssCodeSplit: true,
    lib: {
      entry: {
        index: resolve(__dirname, "src/index.ts"),
        "core/index": resolve(__dirname, "src/core/index.ts"),
        "frameworks/react/index": resolve(__dirname, "src/frameworks/react/index.ts"),
        "frameworks/react/components/button/index": resolve(
          __dirname,
          "src/frameworks/react/components/button/index.ts",
        ),
        "frameworks/react/components/input/index": resolve(
          __dirname,
          "src/frameworks/react/components/input/index.ts",
        ),
        "frameworks/react/components/badge/index": resolve(
          __dirname,
          "src/frameworks/react/components/badge/index.ts",
        ),
        "frameworks/react/components/separator/index": resolve(
          __dirname,
          "src/frameworks/react/components/separator/index.ts",
        ),
        "frameworks/react/components/dialog/index": resolve(
          __dirname,
          "src/frameworks/react/components/dialog/index.ts",
        ),
        "frameworks/react/components/dropdown/index": resolve(
          __dirname,
          "src/frameworks/react/components/dropdown/index.ts",
        ),
        "frameworks/react/components/toast/index": resolve(
          __dirname,
          "src/frameworks/react/components/toast/index.ts",
        ),
        "frameworks/react/components/card/index": resolve(
          __dirname,
          "src/frameworks/react/components/card/index.ts",
        ),
        "frameworks/react/components/switch/index": resolve(
          __dirname,
          "src/frameworks/react/components/switch/index.ts",
        ),
        "frameworks/react/components/select/index": resolve(
          __dirname,
          "src/frameworks/react/components/select/index.ts",
        ),
        "frameworks/react/components/kbd/index": resolve(
          __dirname,
          "src/frameworks/react/components/kbd/index.ts",
        ),
        "frameworks/react/components/tabs/index": resolve(
          __dirname,
          "src/frameworks/react/components/tabs/index.ts",
        ),
        "frameworks/react/components/sidebar/index": resolve(
          __dirname,
          "src/frameworks/react/components/sidebar/index.ts",
        ),
        "frameworks/react/components/table/index": resolve(
          __dirname,
          "src/frameworks/react/components/table/index.ts",
        ),
        "frameworks/react/components/code-block/index": resolve(
          __dirname,
          "src/frameworks/react/components/code-block/index.ts",
        ),
      },
      formats: ["es"],
    },
    rollupOptions: {
      external: isExternal,
      output: {
        preserveModules: true,
        preserveModulesRoot: "src",
        entryFileNames: "[name].js",
      },
    },
  },
});
