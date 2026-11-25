"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { mustChangePassword } from "@/lib/auth/password-requirement";
import { dashboardPath, isUserRole } from "@/lib/auth/roles";
import { consumeRateLimit } from "@/lib/security/access";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type LoginState = {
  error: string | null;
};

export async function signIn(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = formData.get("email");
  const password = formData.get("password");

  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    return { error: "Enter your email address and password." };
  }

  const normalizedEmail = email.trim().toLowerCase();
  const headerStore = await headers();
  const forwardedFor = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (
    !consumeRateLimit(`login:${normalizedEmail}`, 8, 10 * 60 * 1000) ||
    !consumeRateLimit(`login-ip:${forwardedFor}`, 25, 10 * 60 * 1000)
  ) {
    return { error: "Too many sign-in attempts. Wait a few minutes and try again." };
  }

  const supabase = await createSupabaseServerClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: normalizedEmail,
    password,
  });

  if (signInError) {
    return { error: "Unable to sign in with those credentials." };
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new Error(
      `Sign-in succeeded but the Supabase session could not be verified${userError ? `: ${userError.message}` : "."}`,
    );
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("id", userData.user.id)
    .maybeSingle();

  if (profileError) {
    throw new Error(`Unable to load the account role: ${profileError.message}`);
  }
  if (!profile || !isUserRole(profile.role)) {
    throw new Error(
      "This account has no valid role profile. Run supabase/schema.sql and assign a supported role.",
    );
  }
  if (!profile.is_active) {
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) {
      throw new Error(
        `Unable to end the inactive account session: ${signOutError.message}`,
      );
    }
    return {
      error: "This account is inactive. Contact HR for assistance.",
    };
  }

  if (mustChangePassword(userData.user.app_metadata)) {
    redirect("/account/password");
  }

  redirect(dashboardPath(profile.role));
}