"use client";
import { apiPath } from "../lib/api";
import type { ReactNode } from "react";

export type UserMenuProps = {
  name: string;
  username?: string;
  email?: string;
  role?: string;
  signOutHref: string;
  avatarUrl?: string;
  children?: ReactNode;
};

const SALUTATION_RE = /^(prof|dr|mr|mrs|ms|miss|shri|smt|er|ar)\.?$/i;

function stripLeadingSalutation(parts: string[]): string[] {
  return parts.length > 1 && SALUTATION_RE.test(parts[0]) ? parts.slice(1) : parts;
}

function initials(name: string) {
  const parts = stripLeadingSalutation(name.trim().split(/\s+/).filter(Boolean));
  return parts
    .slice(0, 3)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

function headerLabel(name: string, username?: string, email?: string) {
  if (username?.trim()) return username.trim();
  if (email?.includes("@")) return email.split("@")[0].trim();
  const parts = stripLeadingSalutation(name.trim().split(/\s+/).filter(Boolean));
  return parts[0] ?? "";
}

export function UserMenu({
  name,
  username,
  email,
  role,
  signOutHref,
  avatarUrl,
  children,
}: UserMenuProps) {
  return (
    <details className="iipe-user-menu">
      <summary>
        {avatarUrl ? (
          <img
            className="iipe-user-avatar-img"
            src={avatarUrl}
            alt=""
            width={28}
            height={28}
          />
        ) : (
          <span className="iipe-user-avatar">{initials(name) || "?"}</span>
        )}
        <span className="iipe-user-name">{headerLabel(name, username, email)}</span>
      </summary>
      <div className="iipe-dropdown">
        <div className="iipe-dropdown-header">
          <div className="iipe-dropdown-name">{name}</div>
          {email && <div className="iipe-dropdown-meta">{email}</div>}
          {role && <div className="iipe-dropdown-meta">Role: {role}</div>}
        </div>
        {children}
        <a className="iipe-danger-link" href={apiPath(signOutHref)}>
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          Sign out
        </a>
      </div>
    </details>
  );
}
