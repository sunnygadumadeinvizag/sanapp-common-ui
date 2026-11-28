"use client";
import { apiPath } from "../lib/api";
import type { ReactNode } from "react";

export type UserMenuProps = {
  name: string;
  email?: string;
  role?: string;
  signOutHref: string;
  avatarUrl?: string;
  children?: ReactNode;
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

export function UserMenu({
  name,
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
            width={26}
            height={26}
          />
        ) : (
          <span className="iipe-user-avatar">{initials(name) || "?"}</span>
        )}
        <span className="iipe-user-name">{name.split(" ")[0]}</span>
        {role && <span className="iipe-user-role-tag">{role}</span>}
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
