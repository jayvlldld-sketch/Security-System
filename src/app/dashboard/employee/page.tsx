import type { Metadata } from "next";
import Link from "next/link";
import { DashboardPlaceholder } from "@/components/dashboard-placeholder";
import { EmployeeAssignmentDetails } from "@/components/employee-assignment-details";
import { loadAssessmentBoard } from "@/lib/assessment/queries";
import { requireRole } from "@/lib/auth/profile";
import { getOwnAttendanceState } from "@/lib/attendance/queries";
import { getEmployeeAssignment } from "@/lib/personnel/employee-assignment";

export const metadata: Metadata = {
  title: "Employee dashboard",
};

export default async function EmployeeDashboardPage() {
  const profile = await requireRole("employee");
  const [assignment, attendance, board] = await Promise.all([
    getEmployeeAssignment(profile.id),
    getOwnAttendanceState(profile.id),
    loadAssessmentBoard({ role: "employee", viewerId: profile.id }),
  ]);

  const nextEval = board.items.find((item) => item.workflowStatus !== "completed");

  return (
    <DashboardPlaceholder profile={profile} role="employee">
      <section aria-labelledby="overview-heading">
        <h2
          className="text-lg font-semibold text-slate-900 dark:text-white"
          id="overview-heading"
        >
          Employee overview
        </h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Employee number
            </dt>
            <dd className="mt-1 text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
              {profile.employee_number || "Not provided"}
            </dd>
          </div>
          <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Account status
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
              {profile.is_active ? "Active" : "Inactive"}
            </dd>
          </div>
        </dl>
      </section>

      <div className="mt-8 border-t border-slate-200 pt-6 dark:border-slate-800">
        <EmployeeAssignmentDetails assignment={assignment} />
      </div>

      <div className="mt-8 grid gap-4 border-t border-slate-200 pt-6 dark:border-slate-800 sm:grid-cols-2">
        <section
          aria-labelledby="assessment-heading"
          className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40"
        >
          <h2
            className="text-sm font-semibold text-slate-900 dark:text-white"
            id="assessment-heading"
          >
            Assessment status
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            {board.ready
              ? nextEval
                ? `Next: Evaluation ${nextEval.evaluationNumber} (${nextEval.displayStatus}, due ${nextEval.dueDate}).`
                : board.items.length
                  ? `All ${board.items.length} evaluations completed.`
                  : "No evaluation schedule generated yet."
              : "Assessment schedule is unavailable."}
          </p>
          <Link
            className="mt-3 inline-block text-sm font-semibold text-blue-700 hover:underline dark:text-blue-400"
            href="/dashboard/employee/assessment"
          >
            View assessment status →
          </Link>
        </section>
        <section
          aria-labelledby="dtr-heading"
          className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40"
        >
          <h2
            className="text-sm font-semibold text-slate-900 dark:text-white"
            id="dtr-heading"
          >
            DTR summary
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            {attendance.schemaReady
              ? attendance.today
                ? `Today: Time In ${attendance.today.timeInLabel}. Time Out ${attendance.today.timeOutLabel}.`
                : "No attendance record for today."
              : "Attendance storage is not ready until supabase/schema.sql is applied."}
          </p>
          <Link
            className="mt-3 inline-block text-sm font-semibold text-blue-700 hover:underline dark:text-blue-400"
            href="/dashboard/employee/dtr"
          >
            Open My DTR →
          </Link>
        </section>
      </div>
    </DashboardPlaceholder>
  );
}