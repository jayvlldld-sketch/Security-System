import type { Metadata } from "next";
import Link from "next/link";
import { DashboardPlaceholder } from "@/components/dashboard-placeholder";
import {
  DonutChartCard,
  HorizontalBarCard,
} from "@/components/hr-dashboard-charts";
import { displayStatus } from "@/lib/assessment/schedule";
import { manilaDateKey } from "@/lib/attendance/policy";
import { getHrDashboardData } from "@/lib/personnel/hr-dashboard";
import { loadHrAnalytics, loadReportSnapshot } from "@/lib/reports/load";

export const metadata: Metadata = {
  title: "HR dashboard",
};

export default async function HrDashboardPage() {
  const data = await getHrDashboardData();
  const employees = data.staff.filter(({ profile }) => profile.role === "employee");
  const activeEmployees = employees.filter(({ profile }) => profile.is_active).length;
  const supervisors = data.staff.filter(
    ({ profile }) => profile.role === "supervisor",
  );
  const assignedEmployees = employees.filter((member) => member.assignment).length;
  const [analytics, report] = await Promise.all([
    loadHrAnalytics(),
    loadReportSnapshot({
      report: "overview",
      from: "",
      to: "",
      employeeId: "",
      supervisorId: "",
      postId: "",
      locationId: "",
      shiftId: "",
      status: "",
      rating: "",
      q: "",
      sort: "",
      direction: "asc",
      page: 1,
    }).catch(() => null),
  ]);

  const today = manilaDateKey(new Date());
  const snapshot = report?.snapshot;
  const todayDtrCount =
    snapshot?.punches.filter(
      (p) => p.attendanceDate === today && p.timeIn !== "No Time In",
    ).length ?? 0;
  const failedSmsCount =
    snapshot?.sms.filter(
      (s) => s.deliveryStatus === "failed" || s.deliveryStatus === "rejected",
    ).length ?? 0;

  // Assessment Pie / Donut breakdown
  const statusCounts = {
    completed: 0,
    inReview: 0,
    upcomingOrDue: 0,
    overdue: 0,
  };
  if (snapshot) {
    for (const item of snapshot.assessments) {
      const current = displayStatus({
        workflowStatus: item.workflowStatus,
        dueDate: item.dueDate,
        today: snapshot.today,
        dueSoonDays: snapshot.dueSoonDays,
      });
      if (current === "Completed") {
        statusCounts.completed += 1;
      } else if (
        current === "Submitted" ||
        current === "Under Review" ||
        current === "Returned for Correction"
      ) {
        statusCounts.inReview += 1;
      } else if (current === "Overdue") {
        statusCounts.overdue += 1;
      } else {
        statusCounts.upcomingOrDue += 1;
      }
    }
  }

  // Final Decision Donut breakdown
  const passedCount = analytics?.passed ?? 0;
  const notPassedCount = analytics?.notPassed ?? 0;
  const pendingDecisionCount = Math.max(
    employees.length - passedCount - notPassedCount,
    0,
  );

  // Attendance Bar breakdown (current month)
  const attendanceSummary = snapshot?.attendance ?? {
    records: 0,
    presentDays: 0,
    lateRecords: 0,
    potentialAbsences: 0,
    missingTimeIn: 0,
    missingTimeOut: 0,
    latePersonnel: 0,
    officialAbsence: "unavailable" as const,
  };

  const summaries = [
    {
      label: "Active Employees",
      value: `${activeEmployees} / ${employees.length}`,
      detail: `${assignedEmployees} assigned to posts`,
      href: "/dashboard/hr/personnel",
    },
    {
      label: "Supervisors",
      value: String(supervisors.length),
      detail: `${supervisors.filter((s) => s.profile.is_active).length} active accounts`,
      href: "/dashboard/hr/supervisors",
    },
    {
      label: "Today's DTR",
      value: String(todayDtrCount),
      detail: `${attendanceSummary.latePersonnel} late this month`,
      href: "/dashboard/hr/attendance",
    },
    {
      label: "Overdue Evaluations",
      value: String(statusCounts.overdue),
      detail: `${statusCounts.inReview} submitted / in review`,
      href: "/dashboard/hr/assessment",
    },
  ];

  return (
    <DashboardPlaceholder profile={data.profile} role="hr">
      <section aria-labelledby="overview-heading">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              className="text-lg font-semibold text-slate-900 dark:text-white"
              id="overview-heading"
            >
              Operations &amp; analytics dashboard
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Live summary across personnel, attendance, evaluations, and SMS logs
            </p>
          </div>
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium tabular-nums text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
            Philippine Date: {today}
          </span>
        </div>

        {/* KPI Cards */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {summaries.map((summary) => (
            <Link
              className="group rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-blue-400 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-blue-500 dark:hover:bg-slate-800"
              href={summary.href}
              key={summary.label}
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {summary.label}
              </p>
              <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums text-slate-950 group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-400">
                {summary.value}
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {summary.detail}
              </p>
            </Link>
          ))}
        </div>

        {/* Pie / Donut & Bar Charts */}
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <DonutChartCard
            centerLabel="Evaluations"
            slices={[
              {
                label: "Completed",
                value: statusCounts.completed,
                color: "#10b981",
                dotClass: "bg-emerald-500",
              },
              {
                label: "Submitted / Under Review",
                value: statusCounts.inReview,
                color: "#2563eb",
                dotClass: "bg-blue-600",
              },
              {
                label: "Upcoming / Due Soon",
                value: statusCounts.upcomingOrDue,
                color: "#f59e0b",
                dotClass: "bg-amber-500",
              },
              {
                label: "Overdue",
                value: statusCounts.overdue,
                color: "#ef4444",
                dotClass: "bg-red-500",
              },
            ]}
            subtitle="Distribution of scheduled 3-stage personnel evaluations"
            title="Assessment Status Breakdown"
          />

          <DonutChartCard
            centerLabel="Employees"
            slices={[
              {
                label: "Passed (Released)",
                value: passedCount,
                color: "#10b981",
                dotClass: "bg-emerald-500",
              },
              {
                label: "Not Passed (Released)",
                value: notPassedCount,
                color: "#ef4444",
                dotClass: "bg-red-500",
              },
              {
                label: "In Progress / Unreleased",
                value: pendingDecisionCount,
                color: "#64748b",
                dotClass: "bg-slate-500",
              },
            ]}
            subtitle="Released HR final decisions across security personnel"
            title="Final Assessment Decisions"
          />

          <HorizontalBarCard
            bars={[
              {
                label: "Recorded Time In (Present Days)",
                value: attendanceSummary.presentDays,
                barClass: "bg-emerald-500",
              },
              {
                label: "Late Arrivals",
                value: attendanceSummary.lateRecords,
                barClass: "bg-amber-500",
              },
              {
                label: "Missing Time Out",
                value: attendanceSummary.missingTimeOut,
                barClass: "bg-blue-600",
              },
              {
                label: "Potential Absences (Unrecorded Scheduled Days)",
                value: attendanceSummary.potentialAbsences,
                barClass: "bg-red-500",
              },
            ]}
            subtitle="Month-to-date attendance summary across active assignments"
            title="Monthly DTR Activity"
          />

          <HorizontalBarCard
            bars={[
              {
                label: "Assigned Employees",
                value: assignedEmployees,
                barClass: "bg-blue-600",
              },
              {
                label: "Unassigned Employees",
                value: Math.max(employees.length - assignedEmployees, 0),
                barClass: "bg-amber-500",
              },
              {
                label: "SMS Sent / Logged",
                value: snapshot?.sms.length ?? 0,
                barClass: "bg-emerald-500",
              },
              {
                label: "SMS Failed / Rejected",
                value: failedSmsCount,
                barClass: "bg-red-500",
              },
            ]}
            subtitle="Post assignment coverage and UniSMS notification health"
            title="Deployment & Notification Health"
          />
        </div>

        {/* Quick Navigation */}
        <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
          <Link
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
            href="/dashboard/hr/personnel"
          >
            Manage Personnel
          </Link>
          <Link
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            href="/dashboard/hr/duty"
          >
            Duty Configuration
          </Link>
          <Link
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            href="/dashboard/hr/reports"
          >
            Generate Reports &amp; Exports
          </Link>
          <Link
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            href="/dashboard/hr/audit"
          >
            View Audit Log
          </Link>
        </div>
      </section>
    </DashboardPlaceholder>
  );
}