export type DiagnosticSeverity = "error" | "warning";

export type DiagnosticSource =
  "error-boundary" | "console" | "runtime" | "promise" | "hmr" | "test";

export interface DiagnosticEvent {
  readonly id: string;
  readonly severity: DiagnosticSeverity;
  readonly source: DiagnosticSource;
  readonly message: string;
  readonly stack?: string;
  readonly sourceLocation?: string;
  readonly timestamp: string;
  readonly componentSlug: string | null;
}

type Listener = () => void;

const MAX_EVENTS = 200;

class DiagnosticsStore {
  private events: DiagnosticEvent[] = [];
  private listeners = new Set<Listener>();
  private activeComponentSlug: string | null = null;
  private instrumented = false;
  private counter = 0;

  setActiveComponent(slug: string | null): void {
    this.activeComponentSlug = slug;
  }

  getActiveComponent(): string | null {
    return this.activeComponentSlug;
  }

  getSnapshot = (): readonly DiagnosticEvent[] => {
    return this.events;
  };

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  record(
    input: Omit<DiagnosticEvent, "id" | "timestamp" | "componentSlug"> & {
      componentSlug?: string | null;
    },
  ): void {
    this.counter += 1;
    const entry: DiagnosticEvent = {
      id: `diag-${this.counter}`,
      timestamp: new Date().toISOString(),
      componentSlug:
        input.componentSlug !== undefined ? input.componentSlug : this.activeComponentSlug,
      severity: input.severity,
      source: input.source,
      message: input.message,
      stack: input.stack,
      sourceLocation: input.sourceLocation,
    };

    this.events = [entry, ...this.events].slice(0, MAX_EVENTS);
    this.emit();
  }

  clear(componentSlug?: string | null): void {
    if (componentSlug) {
      this.events = this.events.filter((event) => event.componentSlug !== componentSlug);
    } else {
      this.events = [];
    }
    this.emit();
  }

  installGlobalInstrumentation(): () => void {
    if (this.instrumented || typeof window === "undefined") {
      return () => {};
    }
    this.instrumented = true;

    const originalConsoleError = console.error.bind(console);
    const originalConsoleWarn = console.warn.bind(console);

    const formatArgs = (args: unknown[]): string =>
      args
        .map((arg) => {
          if (arg instanceof Error) {
            return arg.message;
          }
          if (typeof arg === "string") {
            return arg;
          }
          try {
            return JSON.stringify(arg);
          } catch {
            return String(arg);
          }
        })
        .join(" ");

    console.error = (...args: unknown[]) => {
      const firstError = args.find((item): item is Error => item instanceof Error);
      this.record({
        severity: "error",
        source: "console",
        message: formatArgs(args),
        stack: firstError?.stack,
      });
      // Always forward to original console.error — never swallow errors silently.
      originalConsoleError(...args);
    };

    console.warn = (...args: unknown[]) => {
      this.record({
        severity: "warning",
        source: "console",
        message: formatArgs(args),
      });
      originalConsoleWarn(...args);
    };

    const handleWindowError = (event: ErrorEvent) => {
      const location =
        event.filename && event.lineno
          ? `${event.filename}:${event.lineno}:${event.colno ?? 0}`
          : undefined;
      this.record({
        severity: "error",
        source: "runtime",
        message: event.message || "Unhandled runtime error",
        stack: event.error instanceof Error ? event.error.stack : undefined,
        sourceLocation: location,
      });
    };

    const handleRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      this.record({
        severity: "error",
        source: "promise",
        message:
          reason instanceof Error
            ? reason.message
            : typeof reason === "string"
              ? reason
              : "Unhandled promise rejection",
        stack: reason instanceof Error ? reason.stack : undefined,
      });
    };

    window.addEventListener("error", handleWindowError);
    window.addEventListener("unhandledrejection", handleRejection);

    if (import.meta.hot) {
      import.meta.hot.on(
        "vite:error",
        (payload: {
          err?: {
            message?: string;
            stack?: string;
            loc?: { file?: string; line?: number; column?: number };
          };
        }) => {
          const loc = payload.err?.loc;
          this.record({
            severity: "error",
            source: "hmr",
            message: payload.err?.message || "Vite HMR error",
            stack: payload.err?.stack,
            sourceLocation: loc?.file
              ? `${loc.file}:${loc.line ?? 0}:${loc.column ?? 0}`
              : undefined,
          });
        },
      );
    }

    return () => {
      console.error = originalConsoleError;
      console.warn = originalConsoleWarn;
      window.removeEventListener("error", handleWindowError);
      window.removeEventListener("unhandledrejection", handleRejection);
      this.instrumented = false;
    };
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }
}

export const diagnosticsStore = new DiagnosticsStore();
