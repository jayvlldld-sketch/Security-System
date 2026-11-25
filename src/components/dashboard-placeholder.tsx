import type { ReactNode } from "react";
import type { UserRole } from "@/lib/auth/roles";
import type { AuthenticatedProfile } from "@/lib/auth/profile";

const roleLabels: Record<UserRole, string> = {
  hr: "HR Administration",
  supervisor: "Supervisor Workspace",
  employee: "Security Personnel",
};

export function DashboardPlaceholder({
  profile,
  role,
  children,
}: {
  profile: AuthenticatedProfile;
  role: UserRole;
  children: ReactNode;
}) {
  const fullName = [profile.first_name, profile.last_name].filter(Boolean).join(" ");

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700 dark:text-blue-400">
            {roleLabels[role]}
          </p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
            {fullName || "Dashboard"}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {profile.email}
            {profile.employee_number ? ` · ${profile.employee_number}` : ""}
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
          Active session
        </span>
      </div>
      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-7">
        {children}
      </section>
    </div>
  );
}