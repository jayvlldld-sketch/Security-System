import type { Metadata } from "next";
import { AssessmentBoard } from "@/components/assessment-board";
import { DashboardPlaceholder } from "@/components/dashboard-placeholder";
import { loadAssessmentBoard } from "@/lib/assessment/queries";
import { requireRole } from "@/lib/auth/profile";

export const metadata: Metadata = {
  title: "Assigned assessments",
};

export default async function SupervisorAssessmentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const profile = await requireRole("supervisor");
  const params = await searchParams;
  const board = await loadAssessmentBoard({
    role: "supervisor",
    viewerId: profile.id,
  });

  const first = (value: string | string[] | undefined) =>
    (Array.isArray(value) ? value[0] : value)?.trim() ?? "";

  return (
    <DashboardPlaceholder profile={profile} role="supervisor">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Assigned evaluation schedules
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Complete the official 11-criteria performance evaluation and upload supporting documents.
        </p>
      </div>

      <AssessmentBoard
        actor="supervisor"
        board={board}
        query={{
          status: first(params.status),
          evaluation: first(params.evaluation),
          q: first(params.q),
          supervisor: "",
          from: first(params.from),
          to: first(params.to),
        }}
      />
    </DashboardPlaceholder>
  );
}