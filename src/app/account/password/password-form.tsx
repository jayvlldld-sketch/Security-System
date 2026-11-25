"use client";

import { useActionState } from "react";
import {
  replaceTemporaryPassword,
  type RequiredPasswordState,
} from "@/app/account/password/actions";
import { PasswordInput } from "@/components/password-input";

const initialState: RequiredPasswordState = { error: null };

export function RequiredPasswordForm() {
  const [state, formAction, pending] = useActionState(
    replaceTemporaryPassword,
    initialState,
  );

  return (
    <form action={formAction} className="mt-6 space-y-5">
      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
        Temporary password
        <PasswordInput
          autoComplete="current-password"
          name="current_password"
          required
        />
      </label>
      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
        New password
        <PasswordInput
          autoComplete="new-password"
          minLength={6}
          name="new_password"
          required
        />
      </label>
      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
        Confirm new password
        <PasswordInput
          autoComplete="new-password"
          minLength={6}
          name="confirm_password"
          required
        />
      </label>
      {state.error ? (
        <p
          aria-live="polite"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-300"
          role="alert"
        >
          {state.error}
        </p>
      ) : null}
      <button
        className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500"
        disabled={pending}
        type="submit"
      >
        {pending ? "Updating..." : "Change password"}
      </button>
    </form>
  );
}