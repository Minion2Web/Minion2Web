import { Profiler, type ReactNode, useState } from "react";
import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import "minion2web/react/styles.css";
import {
  Badge,
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownTrigger,
  Input,
  Separator,
  Toaster,
  toast,
} from "minion2web/react";

interface ProfilerRecord {
  actualDuration: number;
  baseDuration: number;
  renderCount: number;
}

interface ScenarioRunResult {
  mountDurationMs: number;
  unmountDurationMs: number;
  updateDurationMs?: number;
  domNodes: number;
  reactProfiler: ProfilerRecord;
  longTaskBlockingMs: number;
  usedJsHeapBytes: number | null;
}

interface BenchApi {
  runMountScenario: (kind: "single" | "multiple" | "large-list") => Promise<ScenarioRunResult>;
  runRepeatedUpdates: (updates: number) => Promise<ScenarioRunResult>;
  mountInteractiveFixture: () => Promise<void>;
  mountDialogFixture: () => Promise<void>;
  mountDropdownFixture: () => Promise<void>;
  mountToastFixture: () => Promise<void>;
  triggerToastAndDismiss: () => Promise<number>;
  unmountFixture: () => Promise<void>;
}

declare global {
  interface Window {
    __M2W_BENCH__: BenchApi;
  }
}

const hostElement = document.getElementById("bench-root");
if (!hostElement) {
  throw new Error("Missing #bench-root");
}
const host: HTMLElement = hostElement;

let activeRoot: Root | null = null;
let longTaskTotal = 0;

if (typeof PerformanceObserver !== "undefined") {
  try {
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        longTaskTotal += entry.duration;
      }
    });
    observer.observe({ type: "longtask", buffered: false });
  } catch {
    // longtask observer not supported in all environments
  }
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

function getUsedHeap(): number | null {
  const perf = performance as Performance & { memory?: { usedJSHeapSize?: number } };
  return typeof perf.memory?.usedJSHeapSize === "number" ? perf.memory.usedJSHeapSize : null;
}

function resetRoot(): Root {
  if (activeRoot) {
    flushSync(() => {
      activeRoot?.unmount();
    });
  }
  activeRoot = createRoot(host);
  return activeRoot;
}

const MULTIPLE_ROWS = Array.from({ length: 15 }, (_, idx) => ({ id: `multi-${idx}`, idx }));
const LARGE_LIST_ROWS = Array.from({ length: 500 }, (_, idx) => ({ id: `row-${idx}`, idx }));

function buildTree(kind: "single" | "multiple" | "large-list"): ReactNode {
  if (kind === "single") {
    return <Button variant="primary">Benchmark action</Button>;
  }

  if (kind === "multiple") {
    return (
      <div>
        {MULTIPLE_ROWS.map((row) => (
          <div key={row.id} style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <Button variant={row.idx % 2 === 0 ? "primary" : "outline"}>Action {row.idx}</Button>
            <Input aria-label={`Field ${row.idx}`} defaultValue={`Value ${row.idx}`} />
            <Badge variant={row.idx % 3 === 0 ? "success" : "secondary"}>Row {row.idx}</Badge>
            <Separator orientation="vertical" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      {LARGE_LIST_ROWS.map((row) => (
        <div key={row.id}>
          <Badge variant="outline">#{row.idx}</Badge>
          <Button size="sm" variant="ghost">
            Item {row.idx}
          </Button>
          <Separator />
        </div>
      ))}
    </div>
  );
}

function InteractiveCounter() {
  const [count, setCount] = useState(0);
  const [text, setText] = useState("");
  return (
    <div>
      <Button data-testid="bench-click-btn" onClick={() => setCount((current) => current + 1)}>
        Clicks: {count}
      </Button>
      <Input
        aria-label="Interactive benchmark input"
        data-testid="bench-input"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
    </div>
  );
}

function DialogFixture() {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="bench-dialog-trigger">Open dialog</Button>
      </DialogTrigger>
      <DialogContent data-testid="bench-dialog-content">
        <DialogHeader>
          <DialogTitle>Benchmark Dialog</DialogTitle>
          <DialogDescription>Dialog mount and dismissal timing scenario.</DialogDescription>
        </DialogHeader>
        <DialogClose asChild>
          <Button data-testid="bench-dialog-close">Close</Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}

function DropdownFixture() {
  const [selected, setSelected] = useState("none");
  return (
    <div>
      <span data-testid="bench-dropdown-selected">{selected}</span>
      <Dropdown>
        <DropdownTrigger asChild>
          <Button data-testid="bench-dropdown-trigger">Menu</Button>
        </DropdownTrigger>
        <DropdownContent data-testid="bench-dropdown-content">
          <DropdownItem onSelect={() => setSelected("one")}>Item One</DropdownItem>
          <DropdownItem onSelect={() => setSelected("two")}>Item Two</DropdownItem>
          <DropdownItem onSelect={() => setSelected("three")}>Item Three</DropdownItem>
        </DropdownContent>
      </Dropdown>
    </div>
  );
}

function ToastFixture() {
  return <Toaster position="bottom-right" />;
}

window.__M2W_BENCH__ = {
  async runMountScenario(kind) {
    const profiler: ProfilerRecord = { actualDuration: 0, baseDuration: 0, renderCount: 0 };
    const longTaskStart = longTaskTotal;
    const root = resetRoot();

    const mountStart = performance.now();
    flushSync(() => {
      root.render(
        <Profiler
          id={kind}
          onRender={(_id, _phase, actualDuration, baseDuration) => {
            profiler.actualDuration += actualDuration;
            profiler.baseDuration += baseDuration;
            profiler.renderCount += 1;
          }}
        >
          {buildTree(kind)}
        </Profiler>,
      );
    });
    await nextFrame();
    const mountDurationMs = performance.now() - mountStart;
    const domNodes = host.querySelectorAll("*").length;

    const unmountStart = performance.now();
    flushSync(() => {
      root.unmount();
    });
    activeRoot = null;
    await nextFrame();
    const unmountDurationMs = performance.now() - unmountStart;

    return {
      mountDurationMs,
      unmountDurationMs,
      domNodes,
      reactProfiler: profiler,
      longTaskBlockingMs: longTaskTotal - longTaskStart,
      usedJsHeapBytes: getUsedHeap(),
    };
  },

  async runRepeatedUpdates(updates) {
    const profiler: ProfilerRecord = { actualDuration: 0, baseDuration: 0, renderCount: 0 };
    const longTaskStart = longTaskTotal;
    const root = resetRoot();

    let triggerUpdate: ((next: number) => void) | null = null;
    function UpdateHarness() {
      const [tick, setTick] = useState(0);
      triggerUpdate = setTick;
      return (
        <div>
          <Button variant={tick % 2 === 0 ? "primary" : "secondary"}>Tick {tick}</Button>
          <Input aria-label="Tick input" value={`tick-${tick}`} readOnly />
        </div>
      );
    }

    const mountStart = performance.now();
    flushSync(() => {
      root.render(
        <Profiler
          id="repeated-updates"
          onRender={(_id, _phase, actualDuration, baseDuration) => {
            profiler.actualDuration += actualDuration;
            profiler.baseDuration += baseDuration;
            profiler.renderCount += 1;
          }}
        >
          <UpdateHarness />
        </Profiler>,
      );
    });
    await nextFrame();
    const mountDurationMs = performance.now() - mountStart;

    const updateStart = performance.now();
    for (let i = 1; i <= updates; i += 1) {
      flushSync(() => {
        triggerUpdate?.(i);
      });
    }
    await nextFrame();
    const updateDurationMs = performance.now() - updateStart;
    const domNodes = host.querySelectorAll("*").length;

    const unmountStart = performance.now();
    flushSync(() => {
      root.unmount();
    });
    activeRoot = null;
    const unmountDurationMs = performance.now() - unmountStart;

    return {
      mountDurationMs,
      unmountDurationMs,
      updateDurationMs,
      domNodes,
      reactProfiler: profiler,
      longTaskBlockingMs: longTaskTotal - longTaskStart,
      usedJsHeapBytes: getUsedHeap(),
    };
  },

  async mountInteractiveFixture() {
    const root = resetRoot();
    flushSync(() => {
      root.render(<InteractiveCounter />);
    });
    await nextFrame();
  },

  async mountDialogFixture() {
    const root = resetRoot();
    flushSync(() => {
      root.render(<DialogFixture />);
    });
    await nextFrame();
  },

  async mountDropdownFixture() {
    const root = resetRoot();
    flushSync(() => {
      root.render(<DropdownFixture />);
    });
    await nextFrame();
  },

  async mountToastFixture() {
    const root = resetRoot();
    flushSync(() => {
      root.render(<ToastFixture />);
    });
    await nextFrame();
  },

  async triggerToastAndDismiss() {
    const start = performance.now();
    const id = toast("Benchmark notification");
    await nextFrame();
    toast.dismiss(id);
    await nextFrame();
    return performance.now() - start;
  },

  async unmountFixture() {
    if (activeRoot) {
      flushSync(() => {
        activeRoot?.unmount();
      });
      activeRoot = null;
    }
    await nextFrame();
  },
};
