import { NextResponse } from "next/server";
import { createReportSchema } from "../../../lib/reports/schema";
import { buildPublicSnapshot } from "../../../lib/reports/snapshot";
import { checkRateLimit } from "../../../lib/server/guards";
import { readBoundedJson } from "../../../lib/server/read-json";
import { publicReportUrl, savePublicReport } from "../../../lib/server/saved-reports";

export const maxDuration = 30;

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await readBoundedJson(request, 65_536);
  } catch {
    return NextResponse.json({ error: "Invalid or oversized report." }, { status: 400 });
  }
  const input = createReportSchema.safeParse(raw);
  if (!input.success) {
    return NextResponse.json({ error: "Invalid workload data. Review inputs and try again." }, { status: 400 });
  }
  try {
    if (!await checkRateLimit(request, "report")) {
      return NextResponse.json({ error: "Too many reports. Wait a minute and try again." }, { status: 429 });
    }
    // Never accept client-provided costs/results or private contact details.
    const snapshot = buildPublicSnapshot(input.data.workloads);
    const id = await savePublicReport(snapshot);
    return NextResponse.json({ id, url: publicReportUrl(id) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Report could not be saved. Your local calculation is still available." }, { status: 503 });
  }
}
