import type { Metadata } from "next";
import Link from "next/link";
import { DashboardPlaceholder } from "@/components/dashboard-placeholder";
import { getAuthenticatedProfile } from "@/lib/auth/profile";
import { dashboardPath } from "@/lib/auth/roles";
import { redirect } from "next/navigation";
import type { AssignmentSummary, HRStaffMember } from "@/lib/personnel/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Supervisor dashboard",
};

export default async function SupervisorDashboardPage() {
  const profile = await getAuthenticatedProfile();
  if (profile.role !== "supervisor" && profile.role !== "hr") {
    redirect(dashboardPath(profile.role));
  }

  const supabase = await createSupabaseServerClient();
  
  // If HR is viewing, allow selecting or viewing all assignments; if supervisor, filter by supervisor_id
  let query = supabase.from("personnel_assignments").select("*").order("start_date");
  if (profile.role === "supervisor") {
    query = query.eq("supervisor_id", profile.id);
  }
  const { data: assignments, error: assignmentsError } = await query;

  if (assignmentsError) {
    throw new Error(`Unable to load assigned personnel: ${assignmentsError.message}`);
  }

  let staff: HRStaffMember[] = [];
  if (assignments && assignments.length) {
    const employeeIds = assignments.map((assignment) => assignment.employee_id);
    const postIds = [...new Set(assignments.map((assignment) => assignment.post_id))];
    const locationIds = [
      ...new Set(assignments.map((assignment) => assignment.duty_location_id)),
    ];
    const shiftIds = [
      ...new Set(assignments.map((assignment) => assignment.duty_shift_id)),
    ];
    const supervisorIds = [
      ...new Set(assignments.map((assignment) => assignment.supervisor_id)),
    ];

    const [employeesResult, postsResult, locationsResult, shiftsResult, supervisorsResult] =
      await Promise.all([
        supabase
          .from("profiles")
          .select(
            "id, email, role, first_name, last_name, phone, employee_number, is_active",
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
          .from("profiles")
          .select("id, first_name, last_name, email")
          .in("id", supervisorIds),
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
    const supervisorsById = new Map(
      (supervisorsResult.data ?? []).map((sup) => [
        sup.id,
        [sup.first_name, sup.last_name].filter(Boolean).join(" ") || sup.email,
      ]),
    );

    staff = assignments.flatMap((assignment) => {
      const employee = employeesById.get(assignment.employee_id);
      if (!employee) {
        return [];
      }

      const post = postsById.get(assignment.post_id);
      const location = locationsById.get(assignment.duty_location_id);
      const shift = shiftsById.get(assignment.duty_shift_id);
      const supName = supervisorsById.get(assignment.supervisor_id) ?? "Supervisor";
      const assignmentSummary: AssignmentSummary = {
        supervisor_name: supName,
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

  return (
    <DashboardPlaceholder profile={profile} role={profile.role === "hr" ? "hr" : "supervisor"}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Assigned personnel ({staff.length})
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Active: {staff.filter((s) => s.profile.is_active).length}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            href={profile.role === "hr" ? "/dashboard/hr/attendance" : "/dashboard/supervisor/attendance"}
          >
            View Attendance
          </Link>
          <Link
            className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
            href={profile.role === "hr" ? "/dashboard/hr/assessment" : "/dashboard/supervisor/assessment"}
          >
            Open Assessments
          </Link>
        </div>
      </div>

      {staff.length ? (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {staff.map(({ profile: employee, assignmentSummary }) => (
            <article
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/80"
              key={employee.id}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    {[employee.first_name, employee.last_name]
                      .filter(Boolean)
                      .join(" ") || "Employee"}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    {employee.email}
                  </p>
                </div>
                <span
                  className={
                    employee.is_active
                      ? "rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300"
                      : "rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                  }
                >
                  {employee.is_active ? "Active" : "Inactive"}
                </span>
              </div>
              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Employee number
                  </dt>
                  <dd className="mt-1 tabular-nums text-slate-900 dark:text-slate-200">
                    {employee.employee_number || "Not provided"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Phone
                  </dt>
                  <dd className="mt-1 tabular-nums text-slate-900 dark:text-slate-200">
                    {employee.phone || "Not provided"}
                  </dd>
                </div>
                {assignmentSummary ? (
                  <>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Supervisor
                      </dt>
                      <dd className="mt-1 text-slate-900 dark:text-slate-200">
                        {assignmentSummary.supervisor_name}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Post
                      </dt>
                      <dd className="mt-1 text-slate-900 dark:text-slate-200">
                        {assignmentSummary.post_name}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Duty location
                      </dt>
                      <dd className="mt-1 text-slate-900 dark:text-slate-200">
                        {assignmentSummary.location_name}
                        {assignmentSummary.location_address
                          ? ` — ${assignmentSummary.location_address}`
                          : ""}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Duty shift
                      </dt>
                      <dd className="mt-1 text-slate-900 dark:text-slate-200">
                        {assignmentSummary.shift_name}
                        {assignmentSummary.shift_start_time &&
                        assignmentSummary.shift_end_time
                          ? ` (${assignmentSummary.shift_start_time.slice(0, 5)}–${assignmentSummary.shift_end_time.slice(0, 5)})`
                          : ""}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Start date at post
                      </dt>
                      <dd className="mt-1 tabular-nums text-slate-900 dark:text-slate-200">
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
        <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-400">
          No personnel assignments found.
        </p>
      )}
    </DashboardPlaceholder>
  );
}