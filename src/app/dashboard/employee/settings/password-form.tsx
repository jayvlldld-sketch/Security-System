"use client";

import { useActionState } from "react";
import {
  changePassword,
  type PasswordState,
} from "@/app/dashboard/employee/settings/actions";
import { PasswordInput } from "@/components/password-input";

const initialState: PasswordState = { error: null, success: null };

export function PasswordForm() {
  const [state, formAction, pending] = useActionState(changePassword, initialState);

  return (
    <form action={formAction} className="mt-5 max-w-md space-y-4">
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
        Current password
        <PasswordInput
          autoComplete="current-password"
          name="current_password"
          required
        />
      </label>
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
        New password
        <PasswordInput
          autoComplete="new-password"
          minLength={6}
          name="new_password"
          required
        />
      </label>
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
        Confirm new password
        <PasswordInput
          autoComplete="new-password"
          minLength={6}
          name="confirm_password"
          required
        />
      </label>
      <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
        Use at least 6 characters. This matches the default Supabase password
        length. The password is stored by Supabase Authentication, not in the
        personnel tables.
      </p>
      {state.error ? (
        <p
          aria-live="polite"
          className="text-sm text-red-700 dark:text-red-400"
          role="alert"
        >
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p
          aria-live="polite"
          className="text-sm text-emerald-700 dark:text-emerald-400"
          role="status"
        >
          {state.success}
        </p>
      ) : null}
      <button
        className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500"
        disabled={pending}
        type="submit"
      >
        {pending ? "Updating password..." : "Update password"}
      </button>
    </form>
  );
}