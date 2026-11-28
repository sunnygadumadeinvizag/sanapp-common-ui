"use client";
import {
  useEffect,
  useMemo,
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
const DEFAULT_WIDTH = 256;
const MIN_WIDTH = 200;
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

function CollapseIcon({ collapsed }: { collapsed: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <line x1="9" y1="3" x2="9" y2="21" />
      {collapsed ? <path d="M13 9l3 3-3 3" /> : <path d="M15 9l-3 3 3 3" />}
    </svg>
  );
}

export function Sidebar({ items, appName }: { items: NavItem[]; appName?: string }) {
  const [collapsed, setCollapsed] = useState(false);
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [resizing, setResizing] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const drag = useRef<{ startX: number; startWidth: number } | null>(null);
  const widthRef = useRef(width);

  useEffect(() => {
    widthRef.current = width;
  }, [width]);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(STORAGE_KEY) === "1");
      const stored = Number(localStorage.getItem(WIDTH_KEY));
      if (Number.isFinite(stored) && stored >= MIN_WIDTH && stored <= MAX_WIDTH) {
        setWidth(stored);
      }
    } catch {
      /* localStorage unavailable */
    }
  }, []);

  useEffect(() => {
    const onOpen = () => setMobileOpen(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("iipe:sidebar-open", onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("iipe:sidebar-open", onOpen);
      window.removeEventListener("keydown", onKey);
    };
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

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => !item.heading && item.label.toLowerCase().includes(q));
  }, [items, query]);

  if (items.length === 0) return null;

  const linkCount = items.filter((i) => !i.heading && i.href).length;

  return (
    <>
      <div
        className={`iipe-sidebar-drawer-backdrop${mobileOpen ? " open" : ""}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />
      <aside
        className={`iipe-sidebar${collapsed ? " collapsed" : ""}${resizing ? " resizing" : ""}${
          mobileOpen ? " mobile-open" : ""
        }`}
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

        <div className="iipe-sidebar-head">
          <span className="iipe-sidebar-head-title" title={appName}>
            {appName ? `${appName} · Menu` : "Menu"}
          </span>
          <button
            type="button"
            className="iipe-sidebar-toggle"
            onClick={toggle}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <CollapseIcon collapsed={collapsed} />
          </button>
          <button
            type="button"
            className="iipe-sidebar-mobile-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {(!collapsed || mobileOpen) && linkCount >= 4 && (
          <div className="iipe-sidebar-search-wrap">
            <div className="iipe-sidebar-search-box">
              <span className="iipe-sidebar-search-icon" aria-hidden="true">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </span>
              <input
                type="search"
                className="iipe-sidebar-search"
                placeholder="Search pages"
                aria-label="Search sidebar pages"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
        )}

        <nav className="iipe-sidebar-nav" aria-label="Sidebar navigation">
          {filteredItems.length === 0 ? (
            <p className="iipe-muted" style={{ padding: "8px 12px", margin: 0 }}>
              No matching pages.
            </p>
          ) : (
            filteredItems.map((item) =>
              item.href ? (
                <a
                  key={item.label}
                  href={apiPath(item.href)}
                  onClick={() => setMobileOpen(false)}
                  className={`iipe-sidebar-item${item.active ? " active" : ""}${
                    item.heading ? " iipe-sidebar-heading" : ""
                  }`}
                  aria-current={item.active ? "page" : undefined}
                  title={collapsed && !mobileOpen && !item.heading ? item.label : undefined}
                >
                  <span className="iipe-sidebar-glyph">
                    {item.heading ? "" : initials(item.label)}
                  </span>
                  <span className="iipe-sidebar-label">{item.label}</span>
                </a>
              ) : (
                <div
                  key={item.label}
                  className="iipe-sidebar-item iipe-sidebar-heading"
                  aria-hidden={(collapsed && !mobileOpen) || undefined}
                >
                  <span className="iipe-sidebar-glyph" />
                  <span className="iipe-sidebar-label">{item.label}</span>
                </div>
              )
            )
          )}
        </nav>
      </aside>
    </>
  );
}
