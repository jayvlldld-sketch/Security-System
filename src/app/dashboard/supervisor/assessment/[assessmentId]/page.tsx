import type { Metadata } from "next";
import Link from "next/link";
import { DashboardPlaceholder } from "@/components/dashboard-placeholder";
import { EvaluationForm } from "@/components/evaluation-form";
import { loadEvaluationDetail } from "@/lib/assessment/evaluation-queries";
import { requireRole } from "@/lib/auth/profile";

export const metadata: Metadata = {
  title: "Complete evaluation",
};

export default async function SupervisorEvaluationPage({
  params,
}: {
  params: Promise<{ assessmentId: string }>;
}) {
  const profile = await requireRole("supervisor");
  const { assessmentId } = await params;
  const detail = await loadEvaluationDetail(assessmentId, "supervisor", profile.id);

  return (
    <DashboardPlaceholder profile={profile} role="supervisor">
      <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
        <Link
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline dark:text-blue-400"
          href="/dashboard/supervisor/assessment"
        >
          ← Back to assigned assessments
        </Link>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Supervisor Review
        </span>
      </div>

      <div className="mt-4">
        <EvaluationForm actor="supervisor" detail={detail} />
      </div>
    </DashboardPlaceholder>
  );
}