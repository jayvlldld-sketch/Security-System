"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/actions";
import { ThemeToggle } from "@/components/theme-toggle";

export function DashboardHeader() {
  const pathname = usePathname();
  const hasSidebarLogout =
    pathname.startsWith("/dashboard/employee") ||
    pathname.startsWith("/dashboard/hr") ||
    pathname.startsWith("/dashboard/supervisor");

  return (
    <nav
      aria-label="Account navigation"
      className="flex items-center gap-3 text-sm"
    >
      <ThemeToggle />
      <Link
        className="rounded-md px-2.5 py-1.5 font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        href="/"
      >
        Home
      </Link>
      {!hasSidebarLogout ? (
        <form action={signOut}>
          <button
            className="rounded-md px-2.5 py-1.5 font-semibold text-blue-800 transition hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-slate-800"
            type="submit"
          >
            Sign out
          </button>
        </form>
      ) : null}
    </nav>
  );
}