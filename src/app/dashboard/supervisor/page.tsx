import type { Metadata } from "next";
import Link from "next/link";
import { DashboardPlaceholder } from "@/components/dashboard-placeholder";
import { requireRole } from "@/lib/auth/profile";
import type { AssignmentSummary, HRStaffMember } from "@/lib/personnel/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Supervisor dashboard",
};

export default async function SupervisorDashboardPage() {
  const profile = await requireRole("supervisor");
  const supabase = await createSupabaseServerClient();
  const { data: assignments, error: assignmentsError } = await supabase
    .from("personnel_assignments")
    .select("*")
    .eq("supervisor_id", profile.id)
    .order("start_date");

  if (assignmentsError) {
    throw new Error(`Unable to load assigned personnel: ${assignmentsError.message}`);
  }

  let staff: HRStaffMember[] = [];
  const assessmentsCount = { total: 0, pending: 0 };

  if (assignments.length) {
    const employeeIds = assignments.map((assignment) => assignment.employee_id);
    const postIds = [...new Set(assignments.map((assignment) => assignment.post_id))];
    const locationIds = [
      ...new Set(assignments.map((assignment) => assignment.duty_location_id)),
    ];
    const shiftIds = [
      ...new Set(assignments.map((assignment) => assignment.duty_shift_id)),
    ];

    const [employeesResult, postsResult, locationsResult, shiftsResult, assessmentsResult] =
      await Promise.all([
        supabase
          .from("profiles")
          .select(
            "id, email, role, first_name, middle_name, last_name, phone, employee_number, is_active",
          )
          .in("id", employeeIds)
          .order("last_name"),
        supabase.from("posts").select("id, name").in("id", postIds),
        supabase
          .from("duty_locations")
          .select("id, name, address")
          .in("id", locationIds),
        supabase
          .from("duty_shifts")
          .select("id, name, start_time, end_time")
          .in("id", shiftIds),
        supabase
          .from("assessments")
          .select("id, workflow_status")
          .in("employee_id", employeeIds),
      ]);

    if (employeesResult.error) {
      throw new Error(
        `Unable to load assigned employee profiles: ${employeesResult.error.message}`,
      );
    }
    if (postsResult.error) {
      throw new Error(`Unable to load assigned posts: ${postsResult.error.message}`);
    }
    if (locationsResult.error) {
      throw new Error(
        `Unable to load assigned locations: ${locationsResult.error.message}`,
      );
    }
    if (shiftsResult.error) {
      throw new Error(`Unable to load assigned shifts: ${shiftsResult.error.message}`);
    }

    const employeesById = new Map(
      employeesResult.data.map((employee) => [employee.id, employee]),
    );
    const postsById = new Map(postsResult.data.map((post) => [post.id, post]));
    const locationsById = new Map(
      locationsResult.data.map((location) => [location.id, location]),
    );
    const shiftsById = new Map(
      shiftsResult.data.map((shift) => [shift.id, shift]),
    );

    if (assessmentsResult.data) {
      assessmentsCount.total = assessmentsResult.data.length;
      assessmentsCount.pending = assessmentsResult.data.filter(
        (a) =>
          a.workflow_status === "scheduled" ||
          a.workflow_status === "returned_for_correction",
      ).length;
    }

    staff = assignments.flatMap((assignment) => {
      const employee = employeesById.get(assignment.employee_id);
      if (!employee) {
        return [];
      }

      const post = postsById.get(assignment.post_id);
      const location = locationsById.get(assignment.duty_location_id);
      const shift = shiftsById.get(assignment.duty_shift_id);
      const assignmentSummary: AssignmentSummary = {
        supervisor_name:
          `${profile.first_name} ${profile.last_name}`.trim() || profile.email,
        post_name: post?.name ?? "Unavailable",
        location_name: location?.name ?? "Unavailable",
        location_address: location?.address ?? null,
        shift_name: shift?.name ?? "Unavailable",
        shift_start_time: shift?.start_time ?? "",
        shift_end_time: shift?.end_time ?? "",
        start_date: assignment.start_date,
      };

      return [{ profile: employee, assignment, assignmentSummary }];
    });
  }

  const activeCount = staff.filter((s) => s.profile.is_active).length;

  return (
    <DashboardPlaceholder profile={profile} role="supervisor">
      <section aria-labelledby="supervisor-overview-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              className="text-lg font-semibold text-slate-900 dark:text-white"
              id="supervisor-overview-heading"
            >
              Assigned personnel workspace
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Only personnel assigned to your supervision are visible here.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              href="/dashboard/supervisor/attendance"
            >
              Assigned DTR
            </Link>
            <Link
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
              href="/dashboard/supervisor/assessment"
            >
              Assigned Evaluations
            </Link>
          </div>
        </div>

        {/* Top Metric Cards */}
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Assigned Personnel
            </p>
            <p className="mt-1.5 text-2xl font-bold tabular-nums text-slate-950 dark:text-white">
              {staff.length}
            </p>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              {activeCount} active · {staff.length - activeCount} inactive
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Evaluations Pending You
            </p>
            <p className="mt-1.5 text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
              {assessmentsCount.pending}
            </p>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              Requires 11-criteria form completion
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Total Evaluations
            </p>
            <p className="mt-1.5 text-2xl font-bold tabular-nums text-blue-700 dark:text-blue-400">
              {assessmentsCount.total}
            </p>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              Across all assigned guards
            </p>
          </div>
        </div>

        {/* Assigned Personnel Cards List */}
        <div className="mt-6">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Guards under your supervision
          </h3>
          {staff.length ? (
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              {staff.map(({ profile: employee, assignmentSummary }) => (
                <article
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/80"
                  key={employee.id}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h4 className="font-semibold text-slate-900 dark:text-white">
                        {[employee.first_name, employee.last_name]
                          .filter(Boolean)
                          .join(" ") || "Employee"}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {employee.email}
                      </p>
                    </div>
                    <span
                      className={
                        employee.is_active
                          ? "rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : "rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                      }
                    >
                      {employee.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <dl className="mt-4 grid gap-3 rounded-lg bg-slate-50 p-3.5 text-xs dark:bg-slate-800/50 sm:grid-cols-2">
                    <div>
                      <dt className="font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Employee ID
                      </dt>
                      <dd className="mt-0.5 font-medium tabular-nums text-slate-900 dark:text-slate-200">
                        {employee.employee_number || "Not assigned"}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Mobile number
                      </dt>
                      <dd className="mt-0.5 font-medium tabular-nums text-slate-900 dark:text-slate-200">
                        {employee.phone || "Not provided"}
                      </dd>
                    </div>
                    {assignmentSummary ? (
                      <>
                        <div>
                          <dt className="font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                            Post
                          </dt>
                          <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-200">
                            {assignmentSummary.post_name}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                            Duty location
                          </dt>
                          <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-200">
                            {assignmentSummary.location_name}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                            Shift
                          </dt>
                          <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-200">
                            {assignmentSummary.shift_name}
                            {assignmentSummary.shift_start_time &&
                            assignmentSummary.shift_end_time
                              ? ` (${assignmentSummary.shift_start_time.slice(0, 5)}–${assignmentSummary.shift_end_time.slice(0, 5)})`
                              : ""}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                            Start date at post
                          </dt>
                          <dd className="mt-0.5 font-medium tabular-nums text-slate-900 dark:text-slate-200">
                            {assignmentSummary.start_date}
                          </dd>
                        </div>
                      </>
                    ) : null}
                  </dl>
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-400">
              No personnel are currently assigned to you. HR must assign employees
              to your account under Personnel.
            </p>
          )}
        </div>
      </section>
    </DashboardPlaceholder>
  );
}