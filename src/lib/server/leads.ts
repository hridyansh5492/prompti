import "server-only";

import { createHmac } from "node:crypto";
import { getDb } from "./db";
import type { LeadInput } from "../reports/schema";

export type DeliveryStatus = "accepted" | "skipped" | "failed";

export async function saveLead(input: LeadInput): Promise<string | null> {
  const sql = getDb();
  const rows = await sql`
    INSERT INTO leads (report_id, email, company, role, spend_band, purpose)
    VALUES (
      ${input.reportId}::UUID, ${input.email}, ${input.company || null},
      ${input.role || null}, ${input.spendBand || null}, ${input.purpose}
    )
    ON CONFLICT (report_id, email, purpose) DO NOTHING
    RETURNING id
  `;
  return typeof rows[0]?.id === "string" ? rows[0].id : null;
}

export async function recordDelivery(id: string, status: DeliveryStatus): Promise<void> {
  const sql = getDb();
  await sql`UPDATE leads SET delivery_status = ${status} WHERE id = ${id}::UUID`;
}

export async function reserveEmailDelivery(email: string): Promise<boolean> {
  const secret = process.env.IP_HASH_SECRET;
  if (!secret || secret.length < 32) throw new Error("Hash secret unavailable.");
  const hash = createHmac("sha256", secret).update("email:" + email).digest("hex");
  const sql = getDb();
  const rows = await sql`SELECT prompti_reserve_email(${hash}) AS allowed`;
  return rows[0]?.allowed === true;
}
