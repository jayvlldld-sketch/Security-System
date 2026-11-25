"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import {
  createStaffAccount,
  retryStaffNotices,
  saveAssignment,
  setStaffActive,
  updateStaffEmail,
  updateStaffProfile,
  type ActionState,
} from "@/app/dashboard/hr/actions";
import type {
  HRStaffMember,
  LookupItem,
  StaffProfile,
} from "@/lib/personnel/types";

const initialState: ActionState = { error: null, success: null };

function Feedback({ state }: { state: ActionState }) {
  const [copied, setCopied] = useState(false);

  return (
    <>
      {state.error ? (
        <p
          aria-live="polite"
          className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-300"
          role="alert"
        >
          {state.error}
        </p>
      ) : null}
      {state.warning ? (
        <p
          aria-live="polite"
          className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-200"
          role="status"
        >
          {state.warning}
        </p>
      ) : null}
      {state.success ? (
        <p
          aria-live="polite"
          className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300"
          role="status"
        >
          {state.success}
        </p>
      ) : null}
      {state.temporaryPassword ? (
        <div
          className="mt-3 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-950 dark:border-blue-900/60 dark:bg-blue-950/50 dark:text-blue-200"
          role="status"
        >
          <p className="font-semibold">
            One-time temporary password (SMS was not sent):
          </p>
          <p className="mt-1 text-xs text-blue-900/90 dark:text-blue-300">
            Shown once because UniSMS did not deliver. Share securely with{" "}
            <span className="font-semibold">{state.createdEmail ?? "the user"}</span>;
            they must change it on first login.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <code className="rounded border border-blue-200 bg-white px-2.5 py-1 font-mono text-sm font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white">
              {state.temporaryPassword}
            </code>
            <button
              className="rounded-md border border-blue-300 bg-white px-2.5 py-1 text-xs font-semibold text-blue-900 hover:bg-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-blue-300 dark:hover:bg-slate-700"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(state.temporaryPassword ?? "");
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                } catch {
                  setCopied(false);
                }
              }}
              type="button"
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}

function SubmitButton({
  pending,
  children,
}: {
  pending: boolean;
  children: string;
}) {
  return (
    <button
      className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500"
      disabled={pending}
      type="submit"
    >
      {pending ? "Saving..." : children}
    </button>
  );
}

function TextField({
  label,
  name,
  type = "text",
  required = false,
  defaultValue,
  autoComplete,
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string | null;
  autoComplete?: string;
  placeholder?: string;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
      {label}
      <input
        autoComplete={autoComplete}
        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-3 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        defaultValue={defaultValue ?? ""}
        name={name}
        placeholder={placeholder}
        required={required}
        type={type}
      />
    </label>
  );
}

function CreateStaffForm({ onCancel }: { onCancel: () => void }) {
  const [state, formAction, pending] = useActionState(
    createStaffAccount,
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success || state.warning) {
      formRef.current?.reset();
    }
  }, [state.success, state.warning]);

  return (
    <form action={formAction} className="space-y-4" ref={formRef}>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          autoComplete="given-name"
          label="First name"
          name="first_name"
          required
        />
        <TextField
          autoComplete="additional-name"
          label="Middle name (optional)"
          name="middle_name"
        />
        <TextField
          autoComplete="family-name"
          label="Last name"
          name="last_name"
          required
        />
        <TextField
          autoComplete="email"
          label="Email address"
          name="email"
          placeholder="staff@company.com"
          required
          type="email"
        />
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          Account type
          <select
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-3 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            defaultValue="employee"
            name="role"
            required
          >
            <option value="employee">Employee</option>
            <option value="supervisor">Supervisor</option>
          </select>
        </label>
        <TextField
          autoComplete="tel"
          label="Mobile number (PH)"
          name="phone"
          placeholder="09171234567"
          required
          type="tel"
        />
      </div>
      <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
        An Employee ID is generated automatically. Setup confirmation is sent via
        SMTP email, and temporary credentials are sent via UniSMS (with a one-time
        fallback shown here only if UniSMS did not deliver).
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <SubmitButton pending={pending}>Create account</SubmitButton>
        <button
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          onClick={onCancel}
          type="button"
        >
          Close
        </button>
      </div>
      <Feedback state={state} />
    </form>
  );
}

export function CreateAccountPanel() {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <section aria-labelledby="personnel-top-heading" className="mb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            className="text-lg font-semibold text-slate-900 dark:text-white"
            id="personnel-top-heading"
          >
            Personnel management
          </h2>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
            Create employee or supervisor accounts, edit profiles, and assign posts.
          </p>
        </div>
        <button
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500"
          onClick={() => setOpen(true)}
          type="button"
        >
          <span aria-hidden="true">+</span>
          <span>Add New Personnel</span>
        </button>
      </div>

      <dialog
        aria-labelledby="add-personnel-modal-title"
        className="w-[min(44rem,calc(100vw-2rem))] max-h-[calc(100vh-2rem)] overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl open:m-auto backdrop:bg-slate-950/50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
        onCancel={(event) => {
          event.preventDefault();
          setOpen(false);
        }}
        onClose={() => setOpen(false)}
        ref={dialogRef}
      >
        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <h3
            className="text-base font-bold text-slate-950 dark:text-white"
            id="add-personnel-modal-title"
          >
            Add new personnel account
          </h3>
          <button
            className="rounded-md px-2 py-1 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            onClick={() => setOpen(false)}
            type="button"
          >
            ×
          </button>
        </div>
        <CreateStaffForm onCancel={() => setOpen(false)} />
      </dialog>
    </section>
  );
}

function StaffEmailEditor({ member }: { member: StaffProfile }) {
  const [editing, setEditing] = useState(false);
  const [state, formAction, pending] = useActionState(updateStaffEmail, initialState);

  return (
    <div className="mt-3">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Current email: <span className="font-medium">{member.email}</span>
      </p>
      {editing ? (
        <form action={formAction} className="mt-3 space-y-3">
          <input name="id" type="hidden" value={member.id} />
          <TextField
            autoComplete="off"
            defaultValue={member.email}
            label="New email address"
            name="email"
            required
            type="email"
          />
          <div className="flex flex-wrap gap-2">
            <SubmitButton pending={pending}>Save email</SubmitButton>
            <button
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              onClick={() => setEditing(false)}
              type="button"
            >
              Cancel
            </button>
          </div>
          <Feedback state={state} />
        </form>
      ) : (
        <>
          <button
            className="mt-2 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            onClick={() => setEditing(true)}
            type="button"
          >
            Edit email
          </button>
          <Feedback state={state} />
        </>
      )}
    </div>
  );
}

function StaffProfileForm({ member }: { member: StaffProfile }) {
  const [state, formAction, pending] = useActionState(
    updateStaffProfile,
    initialState,
  );

  return (
    <form
      action={formAction}
      className="mt-4 space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800"
    >
      <input name="id" type="hidden" value={member.id} />
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          defaultValue={member.first_name}
          label="First name"
          name="first_name"
          required
        />
        <TextField
          defaultValue={member.middle_name}
          label="Middle name (optional)"
          name="middle_name"
        />
        <TextField
          defaultValue={member.last_name}
          label="Last name"
          name="last_name"
          required
        />
        <div className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          Employee ID
          <span className="mt-1.5 block rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200">
            {member.employee_number || "Not assigned"}
          </span>
        </div>
        <TextField
          defaultValue={member.phone}
          label="Mobile number (PH)"
          name="phone"
          type="tel"
        />
      </div>
      <SubmitButton pending={pending}>Save profile</SubmitButton>
      <Feedback state={state} />
    </form>
  );
}

function StaffActiveForm({ member }: { member: StaffProfile }) {
  const [state, formAction, pending] = useActionState(
    setStaffActive,
    initialState,
  );

  return (
    <form action={formAction} className="mt-3">
      <input name="id" type="hidden" value={member.id} />
      <input name="active" type="hidden" value={String(!member.is_active)} />
      <button
        className={
          member.is_active
            ? "rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40"
            : "rounded-lg border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-60 dark:border-emerald-900/60 dark:text-emerald-400 dark:hover:bg-emerald-950/40"
        }
        disabled={pending}
        type="submit"
      >
        {pending
          ? "Updating..."
          : member.is_active
            ? "Deactivate account"
            : "Activate account"}
      </button>
      <Feedback state={state} />
    </form>
  );
}

function SelectField({
  label,
  name,
  options,
  selected,
}: {
  label: string;
  name: string;
  options: { id: string; name: string }[];
  selected?: string;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
      {label}
      <select
        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-3 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        defaultValue={selected ?? ""}
        name={name}
        required
      >
        <option disabled value="">
          Select {label.toLowerCase()}
        </option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </select>
    </label>
  );
}

function AssignmentForm({
  member,
  supervisors,
  posts,
  locations,
  shifts,
}: {
  member: HRStaffMember;
  supervisors: StaffProfile[];
  posts: LookupItem[];
  locations: LookupItem[];
  shifts: LookupItem[];
}) {
  const [state, formAction, pending] = useActionState(
    saveAssignment,
    initialState,
  );
  const assignment = member.assignment;

  return (
    <form
      action={formAction}
      className="mt-4 space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800"
    >
      <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
        Duty &amp; supervisor assignment
      </h4>
      <input name="employee_id" type="hidden" value={member.profile.id} />
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField
          label="Supervisor"
          name="supervisor_id"
          options={supervisors.map((supervisor) => ({
            id: supervisor.id,
            name:
              `${supervisor.first_name} ${supervisor.last_name}`.trim() ||
              supervisor.email,
          }))}
          selected={assignment?.supervisor_id}
        />
        <SelectField
          label="Post"
          name="post_id"
          options={posts.filter((post) => post.is_active)}
          selected={assignment?.post_id}
        />
        <SelectField
          label="Duty location"
          name="duty_location_id"
          options={locations.filter((loc) => loc.is_active)}
          selected={assignment?.duty_location_id}
        />
        <SelectField
          label="Duty shift"
          name="duty_shift_id"
          options={shifts
            .filter((shift) => shift.is_active)
            .map((shift) => ({
              id: shift.id,
              name: `${shift.name} (${shift.start_time?.slice(0, 5)}–${shift.end_time?.slice(0, 5)})`,
            }))}
          selected={assignment?.duty_shift_id}
        />
        <TextField
          defaultValue={assignment?.start_date}
          label="Start date at post"
          name="start_date"
          required
          type="date"
        />
      </div>
      <SubmitButton pending={pending}>Save assignment</SubmitButton>
      <Feedback state={state} />
    </form>
  );
}

function staffName(profile: StaffProfile): string {
  return (
    [profile.first_name, profile.middle_name, profile.last_name]
      .filter(Boolean)
      .join(" ") || profile.email
  );
}

function noticeLabel(status: string | null | undefined): string {
  if (status === "sent") return "Sent";
  if (status === "failed") return "Failed";
  if (status === "not_configured") return "Not configured";
  return "Pending";
}

function StaffNoticeRetry({ member }: { member: StaffProfile }) {
  const [state, formAction, pending] = useActionState(retryStaffNotices, initialState);
  const canRetry =
    member.email_notice_status !== "sent" || member.sms_notice_status !== "sent";

  return (
    <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
        <span>SMTP Email: {noticeLabel(member.email_notice_status)}</span>
        <span>UniSMS: {noticeLabel(member.sms_notice_status)}</span>
      </div>
      {canRetry ? (
        <form action={formAction} className="mt-2.5">
          <input name="id" type="hidden" value={member.id} />
          <SubmitButton pending={pending}>Send / retry notices</SubmitButton>
          <Feedback state={state} />
        </form>
      ) : null}
    </div>
  );
}

function roleLabel(role: StaffProfile["role"]): string {
  if (role === "supervisor") return "Supervisor";
  if (role === "employee") return "Employee";
  return "HR";
}

export function EmployeeDirectory({
  staff,
  supervisors,
  posts,
  locations,
  shifts,
}: {
  staff: HRStaffMember[];
  supervisors: StaffProfile[];
  posts: LookupItem[];
  locations: LookupItem[];
  shifts: LookupItem[];
}) {
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "employee" | "supervisor">(
    "all",
  );
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">(
    "all",
  );
  const [managingId, setManagingId] = useState<string | null>(null);
  const manageDialogRef = useRef<HTMLDialogElement>(null);

  const personnel = staff.filter(
    ({ profile }) => profile.role === "employee" || profile.role === "supervisor",
  );
  const normalizedQuery = query.trim().toLowerCase();
  const visiblePersonnel = personnel.filter(({ profile, assignmentSummary }) => {
    if (roleFilter !== "all" && profile.role !== roleFilter) return false;
    if (statusFilter === "active" && !profile.is_active) return false;
    if (statusFilter === "inactive" && profile.is_active) return false;
    if (!normalizedQuery) return true;
    return [
      staffName(profile),
      profile.email,
      profile.employee_number ?? "",
      roleLabel(profile.role),
      assignmentSummary?.post_name ?? "",
      assignmentSummary?.supervisor_name ?? "",
    ]
      .join(" ")
      .toLowerCase()
      .includes(normalizedQuery);
  });

  const managingMember =
    personnel.find(({ profile }) => profile.id === managingId) ?? null;

  useEffect(() => {
    const dialog = manageDialogRef.current;
    if (!dialog) return;
    if (managingMember) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [managingMember]);

  return (
    <section
      aria-labelledby="employees-heading"
      className="border-t border-slate-200 pt-6 dark:border-slate-800"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2
          className="text-base font-semibold text-slate-900 dark:text-white"
          id="employees-heading"
        >
          Personnel list
        </h2>
        <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold tabular-nums text-blue-900 dark:border-blue-900/60 dark:bg-blue-950/60 dark:text-blue-300">
          Showing {visiblePersonnel.length} of {personnel.length}
        </span>
      </div>

      {/* Search & Filter Controls */}
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
          Search
          <input
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 outline-none focus:border-blue-600 focus:ring-3 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Name, ID, email, post, supervisor..."
            type="search"
            value={query}
          />
        </label>
        <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
          Role
          <select
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 outline-none focus:border-blue-600 focus:ring-3 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            onChange={(event) => {
              const value = event.target.value;
              if (value === "all" || value === "employee" || value === "supervisor") {
                setRoleFilter(value);
              }
            }}
            value={roleFilter}
          >
            <option value="all">All roles</option>
            <option value="employee">Employees</option>
            <option value="supervisor">Supervisors</option>
          </select>
        </label>
        <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
          Status
          <select
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 outline-none focus:border-blue-600 focus:ring-3 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            onChange={(event) => {
              const value = event.target.value;
              if (value === "all" || value === "active" || value === "inactive") {
                setStatusFilter(value);
              }
            }}
            value={statusFilter}
          >
            <option value="all">All statuses</option>
            <option value="active">Active only</option>
            <option value="inactive">Inactive only</option>
          </select>
        </label>
      </div>

      {/* Table List */}
      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="min-w-[52rem] w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
              <th className="px-4 py-3" scope="col">ID</th>
              <th className="px-4 py-3" scope="col">Name &amp; Email</th>
              <th className="px-4 py-3" scope="col">Role</th>
              <th className="px-4 py-3" scope="col">Assignment</th>
              <th className="px-4 py-3" scope="col">Status</th>
              <th className="px-4 py-3" scope="col">Notices</th>
              <th className="px-4 py-3 text-right" scope="col">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {visiblePersonnel.length ? (
              visiblePersonnel.map((member) => (
                <tr
                  className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  key={member.profile.id}
                >
                  <td className="px-4 py-3 font-medium tabular-nums text-slate-900 dark:text-slate-200">
                    {member.profile.employee_number || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {staffName(member.profile)}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {member.profile.email}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-900 dark:border-blue-900/60 dark:bg-blue-950/60 dark:text-blue-300">
                      {roleLabel(member.profile.role)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700 dark:text-slate-300">
                    {member.profile.role === "supervisor" ? (
                      <span className="text-slate-500 dark:text-slate-400">
                        Supervisor account
                      </span>
                    ) : member.assignmentSummary ? (
                      <div>
                        <p className="font-medium text-slate-900 dark:text-slate-200">
                          {member.assignmentSummary.post_name} ·{" "}
                          {member.assignmentSummary.location_name}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400">
                          Sup: {member.assignmentSummary.supervisor_name} ·{" "}
                          {member.assignmentSummary.shift_name}
                        </p>
                      </div>
                    ) : (
                      <span className="text-amber-700 dark:text-amber-400">
                        Unassigned
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        member.profile.is_active
                          ? "rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : "rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                      }
                    >
                      {member.profile.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                    <div>Email: {noticeLabel(member.profile.email_notice_status)}</div>
                    <div>SMS: {noticeLabel(member.profile.sms_notice_status)}</div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      onClick={() => setManagingId(member.profile.id)}
                      type="button"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400"
                  colSpan={7}
                >
                  {personnel.length
                    ? "No personnel match that search or filter."
                    : "No employee or supervisor accounts yet. Click Add New Personnel above to create one."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Manage Personnel Modal */}
      <dialog
        aria-labelledby="manage-personnel-title"
        className="w-[min(46rem,calc(100vw-2rem))] max-h-[calc(100vh-2rem)] overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl open:m-auto backdrop:bg-slate-950/50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
        onCancel={(event) => {
          event.preventDefault();
          setManagingId(null);
        }}
        onClose={() => setManagingId(null)}
        ref={manageDialogRef}
      >
        {managingMember ? (
          <div key={managingMember.profile.id}>
            <div className="mb-4 flex items-start justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
              <div>
                <h3
                  className="text-base font-bold text-slate-950 dark:text-white"
                  id="manage-personnel-title"
                >
                  {staffName(managingMember.profile)}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {roleLabel(managingMember.profile.role)} · ID:{" "}
                  {managingMember.profile.employee_number || "Not assigned"}
                </p>
              </div>
              <button
                className="rounded-md px-2 py-1 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                onClick={() => setManagingId(null)}
                type="button"
              >
                ×
              </button>
            </div>
            <StaffEmailEditor member={managingMember.profile} />
            <StaffProfileForm member={managingMember.profile} />
            <StaffNoticeRetry member={managingMember.profile} />
            <StaffActiveForm member={managingMember.profile} />
            {managingMember.profile.role === "employee" ? (
              <AssignmentForm
                locations={locations}
                member={managingMember}
                posts={posts}
                shifts={shifts}
                supervisors={supervisors}
              />
            ) : null}
          </div>
        ) : null}
      </dialog>
    </section>
  );
}

export function SupervisorDirectory({ staff }: { staff: HRStaffMember[] }) {
  const supervisors = staff.filter(({ profile }) => profile.role === "supervisor");

  return (
    <section aria-labelledby="supervisors-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2
          className="text-lg font-semibold text-slate-900 dark:text-white"
          id="supervisors-heading"
        >
          Supervisors
        </h2>
        <span className="w-fit rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-900 dark:border-blue-900/60 dark:bg-blue-950/60 dark:text-blue-300">
          {`${supervisors.length} supervisor${supervisors.length === 1 ? "" : "s"}`}
        </span>
      </div>
      {supervisors.length ? (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {supervisors.map(({ profile }) => (
            <article
              className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/80"
              key={profile.id}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    {staffName(profile)}
                  </h3>
                  <p className="mt-1 break-all text-sm text-slate-600 dark:text-slate-400">
                    {profile.email}
                  </p>
                </div>
                <span
                  className={
                    profile.is_active
                      ? "rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300"
                      : "rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                  }
                >
                  {profile.is_active ? "Active" : "Inactive"}
                </span>
              </div>
              <StaffEmailEditor member={profile} />
              <StaffProfileForm member={profile} />
              <StaffNoticeRetry member={profile} />
              <StaffActiveForm member={profile} />
            </article>
          ))}
        </div>
      ) : (
        <p className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm leading-6 text-slate-600 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-400">
          No supervisor accounts yet.{" "}
          <Link
            className="font-semibold text-blue-700 hover:underline dark:text-blue-400"
            href="/dashboard/hr/personnel"
          >
            Create one from Personnel
          </Link>{" "}
          before assigning employees.
        </p>
      )}
    </section>
  );
}