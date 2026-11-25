"use client";

import { useActionState } from "react";
import { signIn, type LoginState } from "@/app/login/actions";
import { PasswordInput } from "@/components/password-input";

const initialState: LoginState = { error: null };

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(signIn, initialState);

  return (
    <form action={formAction} className="mt-6 space-y-5">
      <div>
        <label
          htmlFor="email"
          className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300"
        >
          Email address
        </label>
        <input
          autoComplete="email"
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-3 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          id="email"
          name="email"
          required
          type="email"
        />
      </div>
      <div>
        <label
          htmlFor="password"
          className="block text-sm font-semibold text-slate-700 dark:text-slate-300"
        >
          Password
        </label>
        <PasswordInput
          autoComplete="current-password"
          id="password"
          name="password"
          required
        />
      </div>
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
        className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500"
        disabled={isPending}
        type="submit"
      >
        {isPending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}