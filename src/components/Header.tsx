"use client";

import type { ReactNode } from "react";
import { Logo } from "./Logo";
import { Navbar, type NavItem } from "./Navbar";
import { ThemeToggle } from "./ThemeToggle";
import { AppsMenu } from "./AppsMenu";
import { Notifications } from "./Notifications";

export type HeaderProps = {
  navItems?: NavItem[];
  right?: ReactNode;
  logoHref?: string;
  /** When set, shows the shared "Apps" launcher icon before the user menu. */
  appsLauncherHref?: string;
  /**
   * The current application's registry name (e.g. "Facilities Booking").
   * Rendered after a clean vertical divider in the topbar.
   */
  appName?: string;
  /**
   * True on pages shown to users who are NOT signed in (login, forgot/reset
   * password, access denied): hides signed-in-only chrome (the notification
   * bell, sidebar hamburger, and application divider).
   */
  signedOut?: boolean;
  /** Internal flag set by PageShell when a sidebar is present on the page. */
  hasSidebar?: boolean;
};

const PLATFORM_APPS = new Set(["Main", "SSO"]);

export function Header({
  navItems = [],
  right,
  logoHref,
  appsLauncherHref,
  appName,
  signedOut = false,
  hasSidebar = false,
}: HeaderProps) {
  const showAppTitle = !!appName && !PLATFORM_APPS.has(appName) && !signedOut;
  const showBell = !PLATFORM_APPS.has(appName ?? "") && !signedOut;

  return (
    <header className="iipe-topbar">
      <div
        className={`iipe-topbar-inner${
          signedOut || !hasSidebar ? " iipe-topbar-constrained" : ""
        }`}
      >
        {hasSidebar && !signedOut && (
          <button
            type="button"
            className="iipe-menu-btn"
            aria-label="Open menu"
            onClick={() => window.dispatchEvent(new CustomEvent("iipe:sidebar-open"))}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="4" y1="6" x2="20" y2="6" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="18" x2="20" y2="18" />
            </svg>
          </button>
        )}

        <Logo href={logoHref ?? "/"} />

        {showAppTitle && (
          <span className="iipe-app-divider" title={`You are currently in ${appName}`}>
            {appName}
          </span>
        )}

        <Navbar items={navItems} />

        <div className="iipe-row" style={{ gap: 8, flexWrap: "nowrap" }}>
          <ThemeToggle />
          {appsLauncherHref && <AppsMenu launcherHref={appsLauncherHref} />}
          {showBell && <Notifications />}
          {right && <>{right}</>}
        </div>
      </div>
    </header>
  );
}
