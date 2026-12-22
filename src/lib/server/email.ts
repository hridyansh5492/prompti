import "server-only";

import { reserveEmailDelivery, type DeliveryStatus } from "./leads";

export type EmailResult = { status: DeliveryStatus; message: string };

export async function sendReportEmail(email: string, reportUrl: string, leadId: string): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    return { status: "skipped", message: "Report and contact saved. Email delivery is not configured; use the public link below." };
  }

  // Resend's sandbox sender can only send to the account owner's address.
  if (from.toLowerCase().includes("@resend.dev") &&
      email !== process.env.EMAIL_TEST_RECIPIENT?.trim().toLowerCase()) {
    return { status: "skipped", message: "Report and contact saved. Email delivery is in test mode; use the public link below." };
  }

  try {
    if (!await reserveEmailDelivery(email)) {
      return { status: "skipped", message: "Report and contact saved. The email allowance is exhausted; use the public link below." };
    }
    // Use Resend's REST API directly to bound latency and avoid retries.
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": "prompti-report-" + leadId,
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject: "Your Prompti cost optimisation report",
        text: "Your requested public report is ready:\n\n" + reportUrl +
          "\n\nThe savings shown are estimates. Test model quality before migrating.\n\n" +
          "This email was requested through Prompti. No account or login is needed.",
      }),
      signal: AbortSignal.timeout(10_000),
      redirect: "error",
      cache: "no-store",
    });

    if (response.ok) {
      return { status: "accepted", message: "Report saved and email accepted for delivery. Check your inbox." };
    }
    console.error("Resend rejected requested email:", response.status);
  } catch {
    // No retries, no logging of addresses or provider response bodies.
    console.error("Report email delivery failed or was unavailable.");
  }
  return { status: "failed", message: "Report and contact saved, but email delivery could not be confirmed. Use the public link below." };
}
