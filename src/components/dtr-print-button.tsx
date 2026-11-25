"use client";

export function DtrPrintButton() {
  return (
    <button
      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
      onClick={() => window.print()}
      type="button"
    >
      Print / Save PDF
    </button>
  );
}