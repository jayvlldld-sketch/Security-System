import type { StaffInviteRole } from "@/lib/personnel/staff-invite";

export const NOTICE_STATUSES = ["sent", "failed", "not_configured"] as const;

export type NoticeStatus = (typeof NOTICE_STATUSES)[number];

export type NoticeResult = {
  status: NoticeStatus;
  detail: string;
};

type EnvSource = Record<string, string | undefined>;

export function normalizePhone(phone: string): string | null {
  const compact = phone.trim().replace(/[\s()-]/g, "");
  if (!/^\+?[0-9]{10,15}$/.test(compact)) {
    return null;
  }
  return compact;
}

export function toE164(phone: string): string {
  const compact = phone.trim().replace(/[\s()-]/g, "");
  if (compact.startsWith("+")) {
    return compact;
  }
  if (compact.startsWith("09") && compact.length === 11) {
    return `+63${compact.slice(1)}`;
  }
  if (compact.startsWith("63") && compact.length === 12) {
    return `+${compact}`;
  }
  return `+${compact}`;
}

export function emailProviderConfigured(env: EnvSource = process.env): boolean {
  return Boolean(
    env.SMTP_HOST?.trim() &&
      env.SMTP_USER?.trim() &&
      env.SMTP_PASS?.trim() &&
      env.SMTP_FROM?.trim(),
  );
}

export function smsProviderName(
  env: EnvSource = process.env,
): "unisms" | "twilio" | "semaphore" | null {
  if (env.UNISMS_API_KEY?.trim()) {
    return "unisms";
  }
  if (
    env.TWILIO_ACCOUNT_SID?.trim() &&
    env.TWILIO_AUTH_TOKEN?.trim() &&
    env.TWILIO_FROM?.trim()
  ) {
    return "twilio";
  }
  if (env.SEMAPHORE_API_KEY?.trim()) {
    return "semaphore";
  }
  return null;
}

export function missingEmailConfigurationDetail(): string {
  return "SMTP email is not configured. Set server-only SMTP_HOST, SMTP_USER, SMTP_PASS, and SMTP_FROM.";
}

export function missingSmsConfigurationDetail(): string {
  return "SMS is not configured. Set server-only UNISMS_API_KEY (or Twilio / Semaphore variables).";
}

export function fullStaffName(parts: Array<string | null | undefined>): string {
  return parts.map((part) => part?.trim() ?? "").filter(Boolean).join(" ");
}

export function buildAccountEmail(input: {
  fullName: string;
  employeeNumber: string;
  smsSent: boolean;
  role?: StaffInviteRole;
  loginUrl?: string;
}): { subject: string; text: string; html: string } {
  const greeting = input.fullName || "there";
  const roleLabel =
    input.role === "supervisor" ? "Supervisor" : "Security Personnel / Employee";
  const loginUrl = input.loginUrl?.trim() || "";
  const smsLine = input.smsSent
    ? "Your temporary login credentials have been dispatched separately via UniSMS."
    : "Temporary login credentials could not be sent via SMS automatically. Please request your one-time temporary password from HR.";

  const text = [
    `Hello ${greeting},`,
    "",
    "Your GLOBAL GROUND FORCE account has been created and confirmed by HR.",
    "",
    `Account Role: ${roleLabel}`,
    `Employee ID: ${input.employeeNumber}`,
    ...(loginUrl ? [`Portal URL: ${loginUrl}`] : []),
    "",
    smsLine,
    "",
    "For security, you will be required to change your temporary password on your first sign-in.",
    "",
    "Regards,",
    "Human Resources Department",
    "Global Ground Force Security Agency Inc.",
  ].join("\n");

  const safeName = escapeHtml(greeting);
  const safeId = escapeHtml(input.employeeNumber);
  const safeRole = escapeHtml(roleLabel);
  const safeUrl = escapeHtml(loginUrl);
  const safeSmsLine = escapeHtml(smsLine);

  const html = `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">
    <tr>
      <td style="background:#0f172a;padding:20px 24px;color:#ffffff;">
        <p style="margin:0;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#93c5fd;font-weight:bold;">Global Ground Force Security Agency Inc.</p>
        <h1 style="margin:6px 0 0;font-size:18px;font-weight:bold;">Account Setup Confirmation</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:24px;font-size:14px;line-height:1.6;">
        <p style="margin:0 0 12px;">Hello <strong>${safeName}</strong>,</p>
        <p style="margin:0 0 16px;">Your Security Personnel Assessment System (SAMS) account has been created and confirmed by HR.</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;font-size:13px;margin-bottom:16px;">
          <tr><td style="color:#64748b;width:130px;">Employee ID</td><td style="font-weight:bold;">${safeId}</td></tr>
          <tr><td style="color:#64748b;">Assigned Role</td><td style="font-weight:bold;">${safeRole}</td></tr>
          ${safeUrl ? `<tr><td style="color:#64748b;">Portal Link</td><td><a href="${safeUrl}" style="color:#1d4ed8;">${safeUrl}</a></td></tr>` : ""}
        </table>
        <p style="margin:0 0 12px;">${safeSmsLine}</p>
        <p style="margin:0 0 16px;">You will be prompted to replace your temporary password upon your first sign-in.</p>
        <p style="margin:0;font-size:12px;color:#64748b;">Human Resources Department · Global Ground Force Security Agency Inc.</p>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return {
    subject: "Your GLOBAL GROUND FORCE Account Has Been Created",
    text,
    html,
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildAccountSms(input: {
  employeeNumber: string;
  temporaryPassword: string;
}): string {
  return `SAMS: Your account has been created by HR. Employee ID: ${input.employeeNumber}. Temporary password: ${input.temporaryPassword}. Change your password after your first login.`;
}

export function accountCreatedMessage(
  role: StaffInviteRole,
  email: string,
  employeeNumber: string,
): string {
  const roleLabel = role === "supervisor" ? "Supervisor" : "Employee";
  const assignment =
    role === "employee"
      ? " Assign a supervisor, post, location, shift, and start date from this page."
      : " This supervisor can be selected when assigning an employee.";
  return `${roleLabel} account created for ${email}. Employee ID: ${employeeNumber}.${assignment}`;
}

export function noticeWarning(
  email: NoticeResult,
  sms: NoticeResult,
): string | null {
  const problems = [email, sms]
    .filter((notice) => notice.status !== "sent")
    .map((notice) => notice.detail);
  return problems.length ? problems.join(" ") : null;
}