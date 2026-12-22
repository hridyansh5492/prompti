import "server-only";

import { getDb } from "./db";
import { reportIdSchema, publicSnapshotSchema, type PublicSnapshot } from "../reports/schema";

export async function savePublicReport(snapshot: PublicSnapshot): Promise<string> {
  const sql = getDb();
  const rows = await sql`
    INSERT INTO reports (workloads, result)
    VALUES (
      ${JSON.stringify(snapshot.lines.map(line => line.workload))}::JSONB,
      ${JSON.stringify(snapshot)}::JSONB
    )
    RETURNING id
  `;
  return reportIdSchema.parse(rows[0]?.id);
}

export async function getSavedReport(id: string): Promise<PublicSnapshot | null> {
  if (!reportIdSchema.safeParse(id).success) return null;
  const sql = getDb();
  const rows = await sql`SELECT result FROM reports WHERE id = ${id}::UUID`;
  if (!rows.length) return null;
  return publicSnapshotSchema.parse(rows[0].result);
}

export function publicReportUrl(id: string): string {
  const base = process.env.APP_URL;
  if (!base) throw new Error("APP_URL is not configured.");
  const url = new URL(base);
  if (!["http:", "https:"].includes(url.protocol)) throw new Error("Invalid APP_URL.");
  return new URL("/report/" + reportIdSchema.parse(id), url.origin).toString();
}
