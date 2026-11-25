"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { signOut } from "@/app/actions";
import { DashboardHeader } from "@/components/dashboard-header";

export type SidebarIconName =
  | "dashboard"
  | "profile"
  | "assignment"
  | "assessment"
  | "dtr"
  | "settings"
  | "password"
  | "personnel"
  | "duty"
  | "sms"
  | "reports"
  | "audit";

export type SidebarNavItem = {
  label: string;
  href: string;
  icon: SidebarIconName;
};

const iconPaths: Record<SidebarIconName | "logout", string> = {
  dashboard: "M3 3h8v8H3z M13 3h8v5h-8z M13 10h8v11h-8z M3 13h8v8H3z",
  profile: "M20 21a8 8 0 0 0-16 0 M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  assignment: "M8 6h13 M8 12h13 M8 18h13 M3 6h.01 M3 12h.01 M3 18h.01",
  assessment: "M4 19V5 M4 19h17 M8 15l3-4 3 2 5-7",
  dtr: "M12 8v4l3 2 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  settings:
    "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.7 2.9-.2-.1a1.7 1.7 0 0 0-1.8 0l-.2.1h-3.4l-.1-.2a1.7 1.7 0 0 0-1.5-.9 1.7 1.7 0 0 0-1.5.9l-.1.2H6l-.2-.1a1.7 1.7 0 0 0-1.8 0l-.2.1-1.7-2.9.1-.1A1.7 1.7 0 0 0 2.5 15l-.1-.2v-3.4l.2-.1a1.7 1.7 0 0 0 .9-1.5 1.7 1.7 0 0 0-.9-1.5l-.2-.1V4.8l.1-.2a1.7 1.7 0 0 0 0-1.8L2.4 2.6l2.9-1.7.1.1a1.7 1.7 0 0 0 1.9.3l.2-.1h3.4l.1.2a1.7 1.7 0 0 0 1.5.9 1.7 1.7 0 0 0 1.5-.9l.1-.2h3.4l.2.1a1.7 1.7 0 0 0 1.8 0l.2-.1 1.7 2.9-.1.1a1.7 1.7 0 0 0-.3 1.9l.1.2v3.4l-.2.1a1.7 1.7 0 0 0-.9 1.5 1.7 1.7 0 0 0 .9 1.5l.2.1v3.4Z",
  password: "M7 10V7a5 5 0 0 1 10 0v3 M5 10h14v11H5z M12 14v3",
  personnel:
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75",
  duty: "M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z M12 10.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  sms: "M4 5h16v10H7l-3 3z",
  reports: "M4 4h16v16H4z M8 9h8 M8 13h8 M8 17h5",
  audit: "M8 4h8v4H8z M6 8h12v12H6z M9 12h6 M9 16h4",
  logout: "M10 17l5-5-5-5 M15 12H3 M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6",
};

function SidebarIcon({ name }: { name: SidebarIconName | "logout" }) {
  return (
    <svg
      aria-hidden="true"
      className="h-4.5 w-4.5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.75"
      viewBox="0 0 24 24"
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}

export function RoleSidebar({
  items,
  navigationLabel,
  pagesLabel,
  menuId,
  children,
}: {
  items: SidebarNavItem[];
  navigationLabel: string;
  pagesLabel: string;
  menuId: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100 md:h-dvh md:overflow-hidden">
      {mobileOpen ? (
        <button
          aria-label={`Close ${navigationLabel.toLowerCase()}`}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-[1px] md:hidden"
          onClick={() => setMobileOpen(false)}
          type="button"
        />
      ) : null}

      <aside
        aria-label={navigationLabel}
        className={`print:hidden ${
          mobileOpen ? "z-50 flex w-72" : "hidden"
        } fixed top-0 left-0 h-dvh flex-col overflow-hidden border-r border-slate-800 bg-slate-900 p-4 text-slate-100 shadow-xl transition-[width] duration-150 dark:border-slate-800 dark:bg-slate-900 md:z-30 md:flex ${
          collapsed ? "md:w-[76px]" : "md:w-64"
        }`}
        id={menuId}
      >
        <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-4">
          <div
            className={`flex items-center gap-2.5 ${
              collapsed ? "md:w-full md:justify-center" : ""
            }`}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold tracking-wider text-white">
              GGF
            </span>
            <div className={collapsed ? "md:sr-only" : ""}>
              <p className="text-sm font-bold tracking-wide text-white">GGF SAMS</p>
              <p className="text-[11px] text-slate-400">Security Operations</p>
            </div>
          </div>
          <button
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:inline-flex"
            onClick={() => setCollapsed((value) => !value)}
            type="button"
          >
            <span aria-hidden="true">{collapsed ? "›" : "‹"}</span>
          </button>
          <button
            aria-label={`Close ${navigationLabel.toLowerCase()}`}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:hidden"
            onClick={() => setMobileOpen(false)}
            type="button"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <nav aria-label={pagesLabel} className="mt-4 min-h-0 flex-1 space-y-1 overflow-y-auto">
          {items.map((item) => {
            const isActive =
              !item.href.includes("#") &&
              (pathname === item.href ||
                (item.href.split("/").length > 3 &&
                  pathname.startsWith(`${item.href}/`)));

            return (
              <Link
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  isActive
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                } ${collapsed ? "md:justify-center md:px-2" : ""}`}
                href={item.href}
                key={item.label}
                onClick={() => setMobileOpen(false)}
                title={item.label}
              >
                <SidebarIcon name={item.icon} />
                <span className={collapsed ? "md:sr-only" : ""}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <form action={signOut} className="shrink-0 border-t border-slate-800 pt-3">
          <button
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
              collapsed ? "md:justify-center md:px-2" : ""
            }`}
            title="Sign out"
            type="submit"
          >
            <SidebarIcon name="logout" />
            <span className={collapsed ? "md:sr-only" : ""}>Sign out</span>
          </button>
        </form>
      </aside>

      <div
        className={`flex min-h-dvh flex-col print:pl-0 md:h-dvh md:overflow-hidden ${
          collapsed ? "md:pl-[76px]" : "md:pl-64"
        }`}
      >
        <header className="sticky top-0 z-20 shrink-0 border-b border-slate-200 bg-white/95 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/95 print:hidden">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
            <div className="flex items-center gap-3">
              <button
                aria-controls={menuId}
                aria-expanded={mobileOpen}
                aria-label="Open menu"
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white p-2 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 md:hidden"
                onClick={() => setMobileOpen((open) => !open)}
                type="button"
              >
                <svg
                  aria-hidden="true"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <Link
                className="text-sm font-bold tracking-tight text-slate-900 dark:text-white"
                href="/"
              >
                Global Ground Force{" "}
                <span className="hidden font-normal text-slate-500 dark:text-slate-400 sm:inline">
                  / Personnel Assessment
                </span>
              </Link>
            </div>
            <DashboardHeader />
          </div>
        </header>

        <main className="min-w-0 flex-1 md:overflow-y-auto">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}