import type { ReactNode } from "react";
import { Header, type HeaderProps } from "./Header";
import { Footer, type FooterLink } from "./Footer";
import { Sidebar } from "./Sidebar";
import type { NavItem } from "./Navbar";

export type PageShellProps = {
  header: HeaderProps;
  sidebarItems?: NavItem[];
  children: ReactNode;
  footerLinks?: FooterLink[];
  /**
   * The current application's registry name. Shown in the header and at the
   * top of the sidebar so users always know which app they are on.
   */
  appName?: string;
};

/**
 * Shared full-bleed page frame for every IIPE application:
 * sticky navy topbar, sticky white left sidebar + gray canvas main area, footer.
 */
export function PageShell({
  header,
  sidebarItems = [],
  children,
  footerLinks,
  appName,
}: PageShellProps) {
  return (
    <>
      <Header {...header} appName={appName} hasSidebar={sidebarItems.length > 0} />
      <div className="iipe-workspace">
        <Sidebar items={sidebarItems} appName={appName} />
        <main className="iipe-main">
          <div className="iipe-page-inner">{children}</div>
        </main>
      </div>
      <Footer links={footerLinks} />
    </>
  );
}
