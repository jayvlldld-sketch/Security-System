import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white dark:bg-blue-600">
              GGF
            </span>
            <div>
              <p className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                Global Ground Force
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Security Agency Inc.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
              href="/login"
            >
              Sign in
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-6xl flex-1 items-center px-5 py-12 sm:px-8">
        <div className="grid w-full gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700 dark:text-blue-400">
              Internal Assessment &amp; Attendance Portal
            </p>
            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-slate-950 dark:text-white sm:text-5xl">
              Security Personnel Assessment &amp; Monitoring System
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-slate-600 dark:text-slate-300">
              Centralized personnel assignments, verified daily time records with
              live photo and GPS evidence, three-stage performance evaluations,
              SMS notifications, and management reporting.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                className="inline-flex rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
                href="/login"
              >
                Sign in to portal
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Authorized Access Roles
            </h2>
            <dl className="mt-4 space-y-4">
              <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
                <dt className="text-sm font-semibold text-slate-900 dark:text-white">
                  HR / Administrator
                </dt>
                <dd className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">
                  Manage personnel accounts, post/shift assignments, DTR
                  monitoring, official evaluation scoring, final decisions, and
                  reports.
                </dd>
              </div>
              <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
                <dt className="text-sm font-semibold text-slate-900 dark:text-white">
                  Supervisor
                </dt>
                <dd className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">
                  Monitor assigned personnel attendance and submit completed
                  three-stage evaluation forms for HR review.
                </dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-slate-900 dark:text-white">
                  Security Personnel
                </dt>
                <dd className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">
                  View duty post details, record Time In and Time Out with GPS and
                  photo evidence, and review released evaluations.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <p className="mx-auto max-w-6xl px-5 py-4 text-xs text-slate-500 dark:text-slate-400 sm:px-8">
          Global Ground Force Security Agency Inc. · Legazpi City, Albay, Philippines
        </p>
      </footer>
    </main>
  );
}