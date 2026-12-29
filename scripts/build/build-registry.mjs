import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = resolve(__dirname, "../..");
const distRegistryDir = resolve(repoRoot, "dist/registry");

const COMPONENT_METADATA = {
  button: {
    name: "Button",
    category: "General",
    dependencies: ["clsx", "tailwind-merge", "class-variance-authority"],
    utils: ["cn"],
    styles: ["button.styles.css"],
  },
  input: {
    name: "Input",
    category: "Inputs",
    dependencies: ["clsx", "tailwind-merge", "class-variance-authority"],
    utils: ["cn", "types"],
    styles: ["input.styles.css"],
  },
  badge: {
    name: "Badge",
    category: "Data Display",
    dependencies: ["clsx", "tailwind-merge", "class-variance-authority"],
    utils: ["cn", "types"],
    styles: ["badge.styles.css"],
  },
  separator: {
    name: "Separator",
    category: "Layout",
    dependencies: ["clsx", "tailwind-merge"],
    utils: ["cn", "types"],
    styles: ["separator.styles.css"],
  },
  dialog: {
    name: "Dialog",
    category: "Overlays",
    dependencies: ["clsx", "tailwind-merge", "@radix-ui/react-dialog"],
    utils: ["cn"],
    styles: ["dialog.styles.css"],
  },
  dropdown: {
    name: "Dropdown",
    category: "Overlays",
    dependencies: ["clsx", "tailwind-merge", "@radix-ui/react-dropdown-menu"],
    utils: ["cn"],
    styles: ["dropdown.styles.css"],
  },
  toast: {
    name: "Toast",
    category: "Feedback",
    dependencies: ["clsx", "tailwind-merge", "sonner"],
    utils: ["cn"],
    styles: ["toast.styles.css"],
  },
  card: {
    name: "Card",
    category: "Layout",
    dependencies: ["clsx", "tailwind-merge", "class-variance-authority"],
    utils: ["cn"],
    styles: ["card.styles.css"],
  },
  switch: {
    name: "Switch",
    category: "Inputs",
    dependencies: ["clsx", "tailwind-merge"],
    utils: ["cn"],
    styles: ["switch.styles.css"],
  },
  select: {
    name: "Select",
    category: "Inputs",
    dependencies: ["clsx", "tailwind-merge", "class-variance-authority"],
    utils: ["cn", "types"],
    styles: ["select.styles.css"],
  },
  kbd: {
    name: "Kbd",
    category: "Data Display",
    dependencies: ["clsx", "tailwind-merge"],
    utils: ["cn"],
    styles: ["kbd.styles.css"],
  },
  tabs: {
    name: "Tabs",
    category: "Navigation",
    dependencies: ["clsx", "tailwind-merge"],
    utils: ["cn"],
    styles: ["tabs.styles.css"],
  },
  sidebar: {
    name: "Sidebar",
    category: "Navigation",
    dependencies: ["clsx", "tailwind-merge"],
    utils: ["cn"],
    styles: ["sidebar.styles.css"],
  },
  table: {
    name: "Table",
    category: "Data Display",
    dependencies: ["clsx", "tailwind-merge"],
    utils: ["cn"],
    styles: ["table.styles.css"],
  },
  "code-block": {
    name: "CodeBlock",
    category: "Data Display",
    dependencies: ["clsx", "tailwind-merge"],
    utils: ["cn"],
    styles: ["code-block.styles.css"],
  },
};

export function buildRegistry() {
  const pkg = JSON.parse(readFileSync(resolve(repoRoot, "package.json"), "utf8"));
  mkdirSync(distRegistryDir, { recursive: true });

  // Copy shared core files used by copied components
  const utilsOutDir = join(distRegistryDir, "utils");
  mkdirSync(utilsOutDir, { recursive: true });
  cpSync(resolve(repoRoot, "src/core/utilities/cn.ts"), join(utilsOutDir, "cn.ts"));
  cpSync(resolve(repoRoot, "src/core/types/index.ts"), join(utilsOutDir, "types.ts"));

  // Copy design token CSS and base/utility CSS
  const tokensSrcDir = resolve(repoRoot, "src/tokens");
  const tokensOutDir = join(distRegistryDir, "tokens");
  mkdirSync(tokensOutDir, { recursive: true });
  const tokenFiles = readdirSync(tokensSrcDir)
    .filter((file) => file.endsWith(".css") && file !== "index.css")
    .sort();
  for (const file of tokenFiles) {
    cpSync(join(tokensSrcDir, file), join(tokensOutDir, file));
  }

  const componentsRoot = resolve(repoRoot, "src/frameworks/react/components");
  const componentsOutRoot = join(distRegistryDir, "frameworks/react/components");
  const componentsManifest = {};

  for (const slug of Object.keys(COMPONENT_METADATA).sort()) {
    const meta = COMPONENT_METADATA[slug];
    const srcDir = join(componentsRoot, slug);
    if (!existsSync(srcDir)) {
      throw new Error(`[registry] Missing source directory for component "${slug}": ${srcDir}`);
    }

    const outDir = join(componentsOutRoot, slug);
    mkdirSync(outDir, { recursive: true });

    const files = readdirSync(srcDir)
      .filter((file) => !file.includes(".test.") && !file.includes(".stories."))
      .sort();

    for (const file of files) {
      cpSync(join(srcDir, file), join(outDir, file));
    }

    componentsManifest[slug] = {
      name: meta.name,
      slug,
      framework: "react",
      category: meta.category,
      dependencies: meta.dependencies,
      utils: meta.utils,
      styles: meta.styles,
      files: files.map((file) => ({
        name: file,
        registryPath: `frameworks/react/components/${slug}/${file}`,
      })),
    };
  }

  const manifest = {
    schemaVersion: 1,
    packageName: pkg.name,
    version: pkg.version,
    utils: {
      cn: {
        registryPath: "utils/cn.ts",
        targetName: "cn.ts",
        dependencies: ["clsx", "tailwind-merge"],
      },
      types: {
        registryPath: "utils/types.ts",
        targetName: "types.ts",
        dependencies: [],
      },
    },
    tokens: tokenFiles.map((file) => `tokens/${file}`),
    frameworks: {
      react: {
        status: "available",
        components: componentsManifest,
      },
    },
  };

  writeFileSync(
    join(distRegistryDir, "manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8",
  );
  console.log(
    `[build] Registry manifest built: ${Object.keys(componentsManifest).length} React components`,
  );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  buildRegistry();
}
