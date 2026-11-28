"use client";
import { apiPath } from "../lib/api";
import { useEffect, useState } from "react";

type ThemeMode = "light" | "dark" | "system";

const MODES: ThemeMode[] = ["light", "dark", "system"];
const LABELS: Record<ThemeMode, string> = { light: "Light", dark: "Dark", system: "System" };

function effective(mode: ThemeMode): "light" | "dark" {
  if (mode === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return mode;
}

function apply(mode: ThemeMode) {
  const eff = effective(mode);
  const root = document.documentElement;
  root.dataset.theme = eff;
  root.style.colorScheme = eff;
}

function ModeIcon({ mode }: { mode: ThemeMode }) {
  if (mode === "light") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
    );
  }
  if (mode === "dark") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  );
}

/**
 * Header theme toggle. Cycles Light -> Dark -> System -> Light.
 */
export function ThemeToggle() {
  const [mode, setMode] = useState<ThemeMode>("system");

  useEffect(() => {
    const stored = localStorage.getItem("iipe-theme");
    const initial: ThemeMode =
      stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
    setMode(initial);
    apply(initial);

    fetch(apiPath("/api/theme"))
      .then((r) => (r.ok ? r.json() : null))
      .then((t: { primary?: string; accent?: string } | null) => {
        if (!t) return;
        const root = document.documentElement;
        if (t.primary) root.style.setProperty("--iipe-primary", t.primary);
        if (t.accent) root.style.setProperty("--iipe-accent", t.accent);
      })
      .catch(() => {});

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = () => {
      const cur = localStorage.getItem("iipe-theme");
      if (!cur || cur === "system") apply("system");
    };
    mq.addEventListener("change", onSystemChange);
    return () => mq.removeEventListener("change", onSystemChange);
  }, []);

  function cycle() {
    const next = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
    setMode(next);
    localStorage.setItem("iipe-theme", next);
    apply(next);
  }

  return (
    <button
      type="button"
      className="iipe-theme-toggle"
      onClick={cycle}
      aria-label={`Theme: ${LABELS[mode]}. Click to switch.`}
      title={`Theme: ${LABELS[mode]} — click to change`}
    >
      <ModeIcon mode={mode} />
    </button>
  );
}
