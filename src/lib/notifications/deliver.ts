import "server-only";
import nodemailer from "nodemailer";
import type { StaffInviteRole } from "@/lib/personnel/staff-invite";
import {
  buildAccountEmail,
  buildAccountSms,
  emailProviderConfigured,
  missingEmailConfigurationDetail,
  missingSmsConfigurationDetail,
  smsProviderName,
  type NoticeResult,
} from "@/lib/personnel/account-notices";
import {
  parseProviderPayload,
  philippineMobileE164,
  providerPhone,
  type ProviderAttempt,
  type SmsProvider,
} from "@/lib/notifications/sms-policy";

const requestTimeoutMs = 10_000;

export async function deliverAccountEmail(input: {
  email: string;
  fullName: string;
  employeeNumber: string;
  smsSent: boolean;
  role?: StaffInviteRole;
}): Promise<NoticeResult> {
  if (!emailProviderConfigured()) {
    return { status: "not_configured", detail: missingEmailConfigurationDetail() };
  }

  const host = process.env.SMTP_HOST?.trim() ?? "";
  const portValue = Number(process.env.SMTP_PORT?.trim() || "587");
  const port = Number.isInteger(portValue) && portValue > 0 ? portValue : 587;
  const secure =
    process.env.SMTP_SECURE?.trim().toLowerCase() === "true" || port === 465;
  const user = process.env.SMTP_USER?.trim() ?? "";
  const pass = process.env.SMTP_PASS?.trim() ?? "";
  const from = process.env.SMTP_FROM?.trim() ?? user;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const loginUrl = appUrl ? `${appUrl.replace(/\/$/, "")}/login` : "";

  const message = buildAccountEmail({
    fullName: input.fullName,
    employeeNumber: input.employeeNumber,
    smsSent: input.smsSent,
    role: input.role,
    loginUrl,
  });

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
      connectionTimeout: requestTimeoutMs,
      greetingTimeout: requestTimeoutMs,
      socketTimeout: requestTimeoutMs,
    });

    await transporter.sendMail({
      from,
      to: input.email,
      subject: message.subject,
      text: message.text,
      html: message.html,
    });

    return { status: "sent", detail: "Setup confirmation email sent via SMTP." };
  } catch {
    return {
      status: "failed",
      detail:
        "SMTP email delivery failed. Verify SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASS.",
    };
  }
}

export async function deliverAccountSms(input: {
  phone: string;
  employeeNumber: string;
  temporaryPassword: string;
}): Promise<NoticeResult> {
  const sent = await sendConfiguredSms({
    phone: input.phone,
    body: buildAccountSms(input),
  });
  if (sent.status === "not_configured") {
    return { status: "not_configured", detail: missingSmsConfigurationDetail() };
  }
  if (sent.status === "invalid_phone") {
    return {
      status: "failed",
      detail: "The mobile number is not a valid Philippine mobile number.",
    };
  }
  if (sent.status !== "sent") {
    return {
      status: "failed",
      detail: sent.errorMessage || "SMS delivery failed.",
    };
  }
  return {
    status: "sent",
    detail: "SMS accepted by the provider. Delivery is not confirmed until a callback.",
  };
}

export type ConfiguredSmsResult = {
  status: "sent" | "failed" | "rejected" | "not_configured" | "invalid_phone";
  provider: SmsProvider | null;
  providerMessageId: string | null;
  errorMessage: string | null;
  retryable: boolean;
};

export async function sendConfiguredSms(input: {
  phone: string;
  body: string;
}): Promise<ConfiguredSmsResult> {
  const provider = smsProviderName();
  if (!provider) {
    return {
      status: "not_configured",
      provider: null,
      providerMessageId: null,
      errorMessage: missingSmsConfigurationDetail(),
      retryable: true,
    };
  }
  const e164 = philippineMobileE164(input.phone);
  if (!e164) {
    return {
      status: "invalid_phone",
      provider,
      providerMessageId: null,
      errorMessage: "The mobile number is not a valid Philippine mobile number.",
      retryable: false,
    };
  }

  try {
    const response =
      provider === "unisms"
        ? await sendUnisms(e164, input.body)
        : provider === "twilio"
          ? await sendTwilio(e164, input.body)
          : await sendSemaphore(e164, input.body);
    const bodyText = await response.text();
    const parsed: ProviderAttempt = parseProviderPayload(
      provider,
      response.status,
      bodyText,
    );
    return {
      status: parsed.outcome,
      provider,
      providerMessageId: parsed.providerMessageId,
      errorMessage: parsed.errorMessage,
      retryable: parsed.retryable,
    };
  } catch {
    return {
      status: "failed",
      provider,
      providerMessageId: null,
      errorMessage: "The SMS provider could not be reached.",
      retryable: true,
    };
  }
}

async function sendUnisms(phone: string, body: string): Promise<Response> {
  const endpoint =
    process.env.UNISMS_API_URL?.trim() || "https://unisms.apist.co/api/v1/messages";
  if (!endpoint.startsWith("https://")) {
    throw new Error("UNISMS_API_URL must use HTTPS.");
  }
  const apiKey = process.env.UNISMS_API_KEY?.trim() ?? "";
  const sender = process.env.UNISMS_SENDER?.trim();
  const authMode = process.env.UNISMS_AUTH_MODE?.trim().toLowerCase() || "bearer";

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (authMode === "x-api-key") {
    headers["x-api-key"] = apiKey;
  } else {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  const payload: Record<string, string> = {
    recipient: phone,
    content: body,
  };
  if (sender) {
    payload.sender_id = sender;
  }

  return fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(requestTimeoutMs),
  });
}

async function sendTwilio(phone: string, body: string): Promise<Response> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID?.trim() ?? "";
  const authToken = process.env.TWILIO_AUTH_TOKEN?.trim() ?? "";
  const from = process.env.TWILIO_FROM?.trim() ?? "";
  const credentials = Buffer.from(`${accountSid}:${authToken}`).toString("base64");
  const payload = new URLSearchParams({
    To: providerPhone(phone, "twilio"),
    From: from,
    Body: body,
  });

  return fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(accountSid)}/Messages.json`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${credentials}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: payload,
      signal: AbortSignal.timeout(requestTimeoutMs),
    },
  );
}

async function sendSemaphore(phone: string, body: string): Promise<Response> {
  const payload = new URLSearchParams({
    apikey: process.env.SEMAPHORE_API_KEY?.trim() ?? "",
    number: providerPhone(phone, "semaphore"),
    message: body,
  });
  const sender = process.env.SEMAPHORE_SENDER?.trim();
  if (sender) {
    payload.set("sendername", sender);
  }

  return fetch("https://api.semaphore.co/api/v4/messages", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: payload,
    signal: AbortSignal.timeout(requestTimeoutMs),
  });
}