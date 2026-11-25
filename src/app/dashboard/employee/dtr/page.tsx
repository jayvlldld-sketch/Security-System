import type { Metadata } from "next";
import Link from "next/link";
import { AttendanceCapture } from "@/components/attendance-capture";
import { AttendanceHistory } from "@/components/attendance-history";
import { DashboardPlaceholder } from "@/components/dashboard-placeholder";
import { DtrSheet } from "@/components/dtr-sheet";
import { requireRole } from "@/lib/auth/profile";
import { manilaDateKey, manilaRange } from "@/lib/attendance/policy";
import { AttendanceSummary } from "@/components/attendance-summary";
import { loadAttendanceReport } from "@/lib/attendance/report-data";
import {
  getDutyContext,
  getOwnAttendanceState,
  listOwnAttendance,
  listOwnMonthAttendance,
  readAttendanceFilters,
} from "@/lib/attendance/queries";

export const metadata: Metadata = {
  title: "My DTR",
};

export default async function EmployeeDtrPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const profile = await requireRole("employee");
  const params = await searchParams;
  const report = await loadAttendanceReport({
    role: "employee",
    viewerId: profile.id,
    params,
  });
  const filters = readAttendanceFilters(params);
  if (report.report) {
    filters.from = report.report.from;
    filters.to = report.report.to;
  }
  const [duty, state, history] = await Promise.all([
    getDutyContext(profile.id),
    getOwnAttendanceState(profile.id),
    listOwnAttendance(profile.id, filters),
  ]);
  const ranges = {
    today: manilaRange("today"),
    week: manilaRange("week"),
    month: manilaRange("month"),
  };

  const monthKey = resolveMonthKey(params.month);
  const monthBounds = monthRange(monthKey);
  const monthRecords = await listOwnMonthAttendance(
    profile.id,
    monthBounds.from,
    monthBounds.to,
  );
  const fullName = [profile.first_name, profile.last_name].filter(Boolean).join(" ");
  const postAssignment = duty
    ? [duty.postName, duty.locationName].filter(Boolean).join(" — ")
    : "Not assigned";

  return (
    <DashboardPlaceholder profile={profile} role="employee">
      <p className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400 print:hidden">
        Times are Philippine time (PHT). A recorded Time In or Time Out is placed
        under AM or PM by its own clock time. A missing Time Out stays blank — it is
        not filled in automatically.
      </p>

      <DtrSheet
        employeeNumber={profile.employee_number}
        fullName={fullName}
        monthKey={monthKey}
        postAssignment={postAssignment}
        records={monthRecords.records}
      />

      {monthRecords.schemaReady ? null : (
        <p className="mt-4 text-sm text-amber-800 print:hidden" role="status">
          The Daily Time Record is unavailable until supabase/schema.sql is applied.
        </p>
      )}

      <AttendanceSummary basePath="/dashboard/employee/dtr" personal view={report} />

      <AttendanceCapture
        completedToday={state.completedToday}
        duty={duty}
        employeeNumber={profile.employee_number}
        openSession={state.open}
        schemaReady={state.schemaReady && history.schemaReady}
      />

      <section className="mt-10 border-t border-slate-200 pt-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-900">Attendance history</h2>
          <div className="flex flex-wrap gap-3 text-sm font-semibold">
            <Link className="text-blue-900 hover:text-blue-700" href={rangeHref(ranges.today)}>
              Today
            </Link>
            <Link className="text-blue-900 hover:text-blue-700" href={rangeHref(ranges.week)}>
              Last 7 days
            </Link>
            <Link className="text-blue-900 hover:text-blue-700" href={rangeHref(ranges.month)}>
              This month
            </Link>
          </div>
        </div>
        <form className="mt-4 grid gap-3 sm:grid-cols-4" method="get">
          <input name="period" type="hidden" value="custom" />
          <label className="text-sm font-medium text-slate-700">
            From
            <input
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2"
              defaultValue={filters.from}
              name="from"
              type="date"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            To
            <input
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2"
              defaultValue={filters.to}
              name="to"
              type="date"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Status
            <select
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2"
              defaultValue={filters.status}
              name="status"
            >
              <option value="">All</option>
              <option value="open">Missing Time Out</option>
              <option value="completed">Completed</option>
            </select>
          </label>
          <button
            className="self-end rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white"
            type="submit"
          >
            Apply
          </button>
        </form>
        {history.schemaReady ? null : (
          <p className="mt-4 text-sm text-amber-800" role="status">
            Attendance history is unavailable until supabase/schema.sql is applied.
          </p>
        )}
        <AttendanceHistory records={history.records} />
        <Pager page={filters.page} pageCount={history.pageCount} params={filters} />
      </section>
    </DashboardPlaceholder>
  );
}

function resolveMonthKey(raw: string | string[] | undefined): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (value && /^\d{4}-(0[1-9]|1[0-2])$/.test(value)) {
    return value;
  }
  return manilaDateKey(new Date()).slice(0, 7);
}

function monthRange(monthKey: string): { from: string; to: string } {
  const [year, month] = monthKey.split("-").map(Number);
  const lastDay = new Date(year, month, 0).getDate();
  return {
    from: `${monthKey}-01`,
    to: `${monthKey}-${String(lastDay).padStart(2, "0")}`,
  };
}

function rangeHref(range: { from: string; to: string }): string {
  return `/dashboard/employee/dtr?period=custom&from=${range.from}&to=${range.to}`;
}

function Pager({
  page,
  pageCount,
  params,
}: {
  page: number;
  pageCount: number;
  params: { from: string; to: string; status: string };
}) {
  if (pageCount <= 1) {
    return null;
  }
  const query = (nextPage: number) => {
    const search = new URLSearchParams({
      from: params.from,
      to: params.to,
      page: String(nextPage),
    });
    if (params.status) {
      search.set("status", params.status);
    }
    return `/dashboard/employee/dtr?${search.toString()}`;
  };
  return (
    <p className="mt-4 flex gap-4 text-sm font-semibold">
      {page > 1 ? (
        <Link className="text-blue-900" href={query(page - 1)}>
          Previous
        </Link>
      ) : null}
      <span className="font-medium text-slate-600">
        Page {page} of {pageCount}
      </span>
      {page < pageCount ? (
        <Link className="text-blue-900" href={query(page + 1)}>
          Next
        </Link>
      ) : null}
    </p>
  );
}