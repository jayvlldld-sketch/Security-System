import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/app/login/login-form";
import { ThemeToggle } from "@/components/theme-toggle";
import { mustChangePassword } from "@/lib/auth/password-requirement";
import { dashboardPath, isUserRole } from "@/lib/auth/roles";
import { getSupabaseEnvironmentError } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Sign in",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ inactive?: string }>;
}) {
  const { inactive } = await searchParams;
  const configurationError = getSupabaseEnvironmentError();

  if (!configurationError && inactive !== "1") {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role, is_active")
        .eq("id", data.user.id)
        .maybeSingle();
      if (profile?.is_active && isUserRole(profile.role)) {
        if (mustChangePassword(data.user.app_metadata)) {
          redirect("/account/password");
        }
        redirect(dashboardPath(profile.role));
      }
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-100 px-5 py-12 dark:bg-slate-950">
      <div className="mb-4 flex w-full max-w-md items-center justify-between">
        <Link
          className="text-sm font-semibold text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
          href="/"
        >
          ← GGF Home
        </Link>
        <ThemeToggle />
      </div>
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700 dark:text-blue-400">
          Global Ground Force Security
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
          Sign in to SAMS
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Enter your agency-issued email and password.
        </p>
        {inactive === "1" ? (
          <p
            className="mt-5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
            role="status"
          >
            This account is inactive. Contact HR for assistance.
          </p>
        ) : null}
        {configurationError ? (
          <p
            className="mt-5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
            role="status"
          >
            Supabase is not configured. {configurationError}
          </p>
        ) : (
          <LoginForm />
        )}
      </section>
    </main>
  );
}