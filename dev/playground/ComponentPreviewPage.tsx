import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from "react";
import {
  Badge,
  Button,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from "../../src/frameworks/react/index.js";
import { useTheme } from "../../src/frameworks/react/providers/theme-provider.js";
import { getReactComponentBySlug } from "../components/react-registry.js";
import { ArrowLeftIcon, MoonIcon, SunIcon } from "./icons.js";

export interface ComponentPreviewPageProps {
  slug: string;
  onNavigate: (to: string) => void;
}

type Corner = "top-left" | "top-right" | "bottom-left" | "bottom-right";

const CORNER_STORAGE_KEY = "m2w-preview-bar-corner";
const EDGE_GAP = 16;
const SNAP_THRESHOLD = 100;

function getCornerCoords(corner: Corner, width: number, height: number): { x: number; y: number } {
  const isLeft = corner.endsWith("left");
  const isTop = corner.startsWith("top");
  return {
    x: isLeft ? EDGE_GAP : Math.max(EDGE_GAP, window.innerWidth - width - EDGE_GAP),
    y: isTop ? EDGE_GAP : Math.max(EDGE_GAP, window.innerHeight - height - EDGE_GAP),
  };
}

function isCorner(value: string | null): value is Corner {
  return (
    value === "top-left" ||
    value === "top-right" ||
    value === "bottom-left" ||
    value === "bottom-right"
  );
}

function readStoredCorner(fallback: Corner): Corner {
  if (typeof window === "undefined") {
    return fallback;
  }
  try {
    const saved = window.localStorage.getItem(CORNER_STORAGE_KEY);
    if (isCorner(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors.
  }
  return fallback;
}

function SidebarFullView() {
  const [active, setActive] = useState("button");

  return (
    <Sidebar aria-label="Standalone sidebar preview" className="wb-standalone-sidebar">
      <SidebarHeader>
        <div className="wb-row-between">
          <strong style={{ fontSize: 14 }}>Workspace</strong>
          <Badge variant="outline" size="sm">
            Preview
          </Badge>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>General</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem active={active === "button"} onClick={() => setActive("button")}>
              Button
            </SidebarMenuItem>
            <SidebarMenuItem active={active === "badge"} onClick={() => setActive("badge")}>
              Badge
            </SidebarMenuItem>
            <SidebarMenuItem active={active === "separator"} onClick={() => setActive("separator")}>
              Separator
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Inputs</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem active={active === "input"} onClick={() => setActive("input")}>
              Input
            </SidebarMenuItem>
            <SidebarMenuItem active={active === "select"} onClick={() => setActive("select")}>
              Select
            </SidebarMenuItem>
            <SidebarMenuItem active={active === "switch"} onClick={() => setActive("switch")}>
              Switch
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem active={active === "tabs"} onClick={() => setActive("tabs")}>
              Tabs
            </SidebarMenuItem>
            <SidebarMenuItem active={active === "sidebar"} onClick={() => setActive("sidebar")}>
              Sidebar
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

interface DraggableBarProps {
  defaultCorner: Corner;
  componentName: string;
  onBack: () => void;
}

function DraggablePreviewBar({ defaultCorner, componentName, onBack }: DraggableBarProps) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const [corner, setCorner] = useState<Corner>(() => readStoredCorner(defaultCorner));
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const cornerRef = useRef<Corner>(corner);
  const justDraggedRef = useRef(false);
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    cornerRef.current = corner;
  }, [corner]);

  useEffect(() => {
    const syncToCorner = () => {
      if (!barRef.current || dragStateRef.current?.moved) {
        return;
      }
      const rect = barRef.current.getBoundingClientRect();
      setPos(getCornerCoords(cornerRef.current, rect.width, rect.height));
    };
    syncToCorner();
    window.addEventListener("resize", syncToCorner);
    return () => window.removeEventListener("resize", syncToCorner);
  }, []);

  useEffect(() => {
    const handleMove = (event: PointerEvent) => {
      const state = dragStateRef.current;
      if (!state || state.pointerId !== event.pointerId || !barRef.current) {
        return;
      }
      const dx = event.clientX - state.startX;
      const dy = event.clientY - state.startY;
      if (!state.moved && Math.hypot(dx, dy) < 4) {
        return;
      }
      if (!state.moved) {
        state.moved = true;
        setIsDragging(true);
      }
      const rect = barRef.current.getBoundingClientRect();
      const maxX = Math.max(EDGE_GAP, window.innerWidth - rect.width - EDGE_GAP);
      const maxY = Math.max(EDGE_GAP, window.innerHeight - rect.height - EDGE_GAP);
      setPos({
        x: Math.min(Math.max(EDGE_GAP, state.originX + dx), maxX),
        y: Math.min(Math.max(EDGE_GAP, state.originY + dy), maxY),
      });
    };

    const handleUp = (event: PointerEvent) => {
      const state = dragStateRef.current;
      if (!state || state.pointerId !== event.pointerId || !barRef.current) {
        return;
      }
      dragStateRef.current = null;
      setIsDragging(false);

      if (!state.moved) {
        return;
      }

      justDraggedRef.current = true;
      window.setTimeout(() => {
        justDraggedRef.current = false;
      }, 0);

      const dx = event.clientX - state.startX;
      const dy = event.clientY - state.startY;
      const rect = barRef.current.getBoundingClientRect();
      const current = cornerRef.current;
      const wasLeft = current.endsWith("left");
      const wasTop = current.startsWith("top");

      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const isLeft =
        dx <= -SNAP_THRESHOLD
          ? true
          : dx >= SNAP_THRESHOLD
            ? false
            : centerX < window.innerWidth / 2
              ? true
              : centerX > window.innerWidth / 2
                ? false
                : wasLeft;
      const isTop =
        dy <= -SNAP_THRESHOLD
          ? true
          : dy >= SNAP_THRESHOLD
            ? false
            : centerY < window.innerHeight / 2
              ? true
              : centerY > window.innerHeight / 2
                ? false
                : wasTop;

      const nextCorner: Corner = `${isTop ? "top" : "bottom"}-${isLeft ? "left" : "right"}`;
      const targetCoords = getCornerCoords(nextCorner, rect.width, rect.height);

      setCorner(nextCorner);
      setPos(targetCoords);
      try {
        window.localStorage.setItem(CORNER_STORAGE_KEY, nextCorner);
      } catch {
        // Ignore storage access errors.
      }
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
    };
  }, []);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !barRef.current) {
      return;
    }
    const rect = barRef.current.getBoundingClientRect();
    dragStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: rect.left,
      originY: rect.top,
      moved: false,
    };
  };

  const barStyle = pos
    ? {
        top: 0,
        left: 0,
        right: "auto",
        bottom: "auto",
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
      }
    : undefined;

  return (
    <div
      ref={barRef}
      role="toolbar"
      aria-label="Preview controls (drag to snap to any corner)"
      title="Drag to snap to any corner"
      data-corner={corner}
      data-testid="standalone-preview-bar"
      className={`wb-standalone-bar ${
        pos ? "wb-standalone-bar--positioned" : `wb-standalone-bar--${corner}`
      } ${isDragging ? "wb-standalone-bar--dragging" : ""}`}
      style={barStyle}
      onPointerDown={handlePointerDown}
      onClickCapture={(event) => {
        if (justDraggedRef.current) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
    >
      <span className="wb-standalone-grip" aria-hidden="true">
        <svg width="10" height="14" viewBox="0 0 10 14" fill="currentColor" aria-hidden="true">
          <circle cx="2.5" cy="2.5" r="1.2" />
          <circle cx="7.5" cy="2.5" r="1.2" />
          <circle cx="2.5" cy="7" r="1.2" />
          <circle cx="7.5" cy="7" r="1.2" />
          <circle cx="2.5" cy="11.5" r="1.2" />
          <circle cx="7.5" cy="11.5" r="1.2" />
        </svg>
      </span>
      <Button variant="ghost" size="sm" onClick={onBack}>
        <ArrowLeftIcon size={13} />
        <span>{componentName} lab</span>
      </Button>
      <Button
        variant="secondary"
        size="sm"
        onClick={toggleTheme}
        data-testid="theme-toggle"
        aria-label={`Switch theme (currently ${resolvedTheme})`}
      >
        {resolvedTheme === "dark" ? <SunIcon /> : <MoonIcon />}
        <span>{resolvedTheme === "dark" ? "Light" : "Dark"}</span>
      </Button>
    </div>
  );
}

export function ComponentPreviewPage({ slug, onNavigate }: ComponentPreviewPageProps) {
  const entry = getReactComponentBySlug(slug);

  if (!entry) {
    return (
      <main className="wb-standalone wb-standalone--center">
        <div className="wb-stack" style={{ alignItems: "center", textAlign: "center" }}>
          <h1 className="wb-title">Component not found</h1>
          <p className="wb-muted">
            No React component with slug <span className="wb-code-chip">{slug}</span> is registered.
          </p>
          <Button variant="outline" size="sm" onClick={() => onNavigate("/react")}>
            Return to explorer
          </Button>
        </div>
      </main>
    );
  }

  const isRightRail = entry.slug === "sidebar";

  return (
    <main
      className={`wb-standalone ${isRightRail ? "wb-standalone--right" : "wb-standalone--center"}`}
      data-testid="standalone-preview-page"
    >
      {isRightRail ? <SidebarFullView /> : entry.renderPreview(entry.defaultProps)}

      <DraggablePreviewBar
        defaultCorner={isRightRail ? "bottom-left" : "bottom-right"}
        componentName={entry.name}
        onBack={() => onNavigate(`/react/${entry.slug}`)}
      />
    </main>
  );
}
