import { NextResponse } from "next/server";
import { leadSchema } from "../../../lib/reports/schema";
import { readBoundedJson } from "../../../lib/server/read-json";
import { checkRateLimit } from "../../../lib/server/guards";
import { getSavedReport, publicReportUrl } from "../../../lib/server/saved-reports";
import { recordDelivery, saveLead } from "../../../lib/server/leads";
import { sendReportEmail } from "../../../lib/server/email";

export const maxDuration = 30;

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await readBoundedJson(request, 8192);
  } catch {
    return NextResponse.json({ error: "Invalid or oversized contact form." }, { status: 400 });
  }

  const input = leadSchema.safeParse(raw);
  if (!input.success) {
    return NextResponse.json({ error: "Enter a valid email and confirm the requested contact." }, { status: 400 });
  }

  try {
    if (!await checkRateLimit(request, "lead")) {
      return NextResponse.json({ error: "Too many requests. Wait a minute and try again." }, { status: 429 });
    }
    const report = await getSavedReport(input.data.reportId);
    if (!report) return NextResponse.json({ error: "Report not found." }, { status: 404 });

    const url = publicReportUrl(input.data.reportId);
    const leadId = await saveLead(input.data);
    if (!leadId) {
      return NextResponse.json({ emailStatus: "duplicate", message: "This contact request was already saved. Use the public link below.", url });
    }

    const delivery = await sendReportEmail(input.data.email, url, leadId);
    try {
      await recordDelivery(leadId, delivery.status);
    } catch {
      // The lead was stored and the delivery attempted; don't encourage a retry.
      console.error("Could not record report email status.");
    }

    return NextResponse.json({ emailStatus: delivery.status, message: delivery.message, url }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Contact request could not be saved. You can still copy the public report link." }, { status: 503 });
  }
}
