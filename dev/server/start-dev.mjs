import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = resolve(__dirname, "../..");

function parseArgs(argv) {
  let host = process.env.HOST || "localhost";
  let port = Number(process.env.PORT) || 5173;
  let openFlag = null;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if ((arg === "--port" || arg === "-p") && argv[i + 1]) {
      port = Number(argv[i + 1]);
      i += 1;
    } else if (arg?.startsWith("--port=")) {
      port = Number(arg.slice("--port=".length));
    } else if ((arg === "--host" || arg === "-H") && argv[i + 1]) {
      host = argv[i + 1];
      i += 1;
    } else if (arg?.startsWith("--host=")) {
      host = arg.slice("--host=".length);
    } else if (arg === "--no-open") {
      openFlag = false;
    } else if (arg === "--open") {
      openFlag = true;
    }
  }

  return { host, port, openFlag };
}

async function startDevLaboratory() {
  const { host, port, openFlag } = parseArgs(process.argv.slice(2));
  const shouldOpen =
    openFlag !== null
      ? openFlag
      : Boolean(process.stdout.isTTY) && !process.env.CI && process.env.BROWSER !== "none";

  const server = await createServer({
    configFile: resolve(repoRoot, "vite.dev.config.ts"),
    server: {
      host,
      port,
      strictPort: false,
      open: shouldOpen,
    },
  });

  await server.listen();

  const address = server.httpServer?.address();
  const resolvedPort = typeof address === "object" && address ? address.port : port;

  console.log("");
  console.log("  Minion2Web — Internal Development Laboratory");
  console.log("  ---------------------------------------------");
  console.log(
    `  Port:   ${resolvedPort}${resolvedPort !== port ? ` (fallback from ${port})` : ""}`,
  );
  console.log("  Routes: /  |  /react  |  /react/:component");
  console.log("  HMR:    enabled");
  console.log("");
  server.printUrls();
  console.log("");

  const shutdown = async () => {
    await server.close();
    process.exit(0);
  };

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

startDevLaboratory().catch((error) => {
  console.error("[Minion2Web:dev] Failed to start development laboratory:", error);
  process.exit(1);
});
