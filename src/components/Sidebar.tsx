"use client";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { apiPath } from "../lib/api";
import type { NavItem } from "./Navbar";

/** Origin-wide preference so the collapse state carries across all apps. */
const STORAGE_KEY = "iipe.sidebar.collapsed";
/** Origin-wide preference for the expanded sidebar width, in pixels. */
const WIDTH_KEY = "iipe.sidebar.width";
const DEFAULT_WIDTH = 220;
const MIN_WIDTH = 160;
const MAX_WIDTH = 420;

/** Up to two initials from the first two words, e.g. "Facilities Home" -> "FH". */
function initials(label: string): string {
  return label
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => (w.replace(/[^a-zA-Z0-9]/g, "")[0] ?? "").toUpperCase())
    .join("");
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  const d = dir === "left" ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6";
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

export function Sidebar({ items, appName }: { items: NavItem[]; appName?: string }) {
  const [collapsed, setCollapsed] = useState(false);
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [resizing, setResizing] = useState(false);
  const drag = useRef<{ startX: number; startWidth: number } | null>(null);
  // Latest width, so pointer handlers can persist it without stale closures.
  const widthRef = useRef(width);

  useEffect(() => {
    widthRef.current = width;
  }, [width]);

  // Hydration-safe: start expanded, then restore the stored preferences.
  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(STORAGE_KEY) === "1");
      const stored = Number(localStorage.getItem(WIDTH_KEY));
      if (Number.isFinite(stored) && stored >= MIN_WIDTH && stored <= MAX_WIDTH) {
        setWidth(stored);
      }
    } catch {
      /* localStorage unavailable (private mode) — keep the defaults */
    }
  }, []);

  function toggle() {
    setCollapsed((c) => {
      const next = !c;
      try {
        localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  }

  function clamp(value: number): number {
    return Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, value));
  }

  /** Apply a new width and persist it as the shared preference. */
  function commit(value: number) {
    setWidth(value);
    try {
      localStorage.setItem(WIDTH_KEY, String(value));
    } catch {
      /* ignore */
    }
  }

  function onResizeStart(e: ReactPointerEvent<HTMLElement>) {
    if (collapsed) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { startX: e.clientX, startWidth: widthRef.current };
    setResizing(true);
  }

  function onResizeMove(e: ReactPointerEvent<HTMLElement>) {
    const d = drag.current;
    if (!d) return;
    setWidth(clamp(d.startWidth + (e.clientX - d.startX)));
  }

  function onResizeEnd(e: ReactPointerEvent<HTMLElement>) {
    if (!drag.current) return;
    drag.current = null;
    setResizing(false);
    try {
      localStorage.setItem(WIDTH_KEY, String(widthRef.current));
    } catch {
      /* ignore */
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }

  function onResizeKey(e: ReactKeyboardEvent<HTMLElement>) {
    if (collapsed) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    commit(clamp(widthRef.current + (e.key === "ArrowRight" ? 16 : -16)));
  }

  if (items.length === 0) return null;

  return (
    <aside
      className={`iipe-sidebar${collapsed ? " collapsed" : ""}${resizing ? " resizing" : ""}`}
      aria-label="Secondary"
      style={{ "--iipe-sidebar-width": `${width}px` } as CSSProperties}
    >
      <div
        className="iipe-sidebar-resize"
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize sidebar"
        title="Drag to resize"
        tabIndex={collapsed ? -1 : 0}
        onPointerDown={onResizeStart}
        onPointerMove={onResizeMove}
        onPointerUp={onResizeEnd}
        onPointerCancel={onResizeEnd}
        onKeyDown={onResizeKey}
        onDoubleClick={() => commit(DEFAULT_WIDTH)}
      />
      <button
        type="button"
        className="iipe-sidebar-toggle"
        onClick={toggle}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        <Chevron dir={collapsed ? "right" : "left"} />
      </button>
      {appName && (
        <div className="iipe-sidebar-app" title={appName}>
          <span className="iipe-sidebar-glyph">{initials(appName)}</span>
          <span className="iipe-sidebar-label">{appName}</span>
        </div>
      )}
      {items.map((item) =>
        item.href ? (
          <a
            key={item.label}
            href={apiPath(item.href)}
            className={`iipe-sidebar-item${item.active ? " active" : ""}${item.heading ? " iipe-sidebar-heading" : ""}`}
            aria-current={item.active ? "page" : undefined}
            title={collapsed && !item.heading ? item.label : undefined}
          >
            <span className="iipe-sidebar-glyph">{item.heading ? "" : initials(item.label)}</span>
            <span className="iipe-sidebar-label">{item.label}</span>
          </a>
        ) : (
          <div
            key={item.label}
            className={`iipe-sidebar-item iipe-sidebar-heading`}
            aria-hidden={collapsed || undefined}
          >
            <span className="iipe-sidebar-glyph" />
            <span className="iipe-sidebar-label">{item.label}</span>
          </div>
        )
      )}
    </aside>
  );
}
