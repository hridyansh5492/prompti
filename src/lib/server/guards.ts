import "server-only";

import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { getDb } from "./db";

type RateLimitScope = "intake" | "lead" | "report";

const DAILY_BUDGET_MICROUSD = 5_000_000;

function getClientHash(request: Request): string {
  const secret = process.env.IP_HASH_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("IP_HASH_SECRET is not configured.");
  }

  let ip: string;

  if (process.env.VERCEL === "1") {
    const forwardedIp = request.headers
      .get("x-vercel-forwarded-for")
      ?.split(",")[0]
      ?.trim();

    if (!forwardedIp || !isIP(forwardedIp)) {
      throw new Error("Trusted client IP unavailable.");
    }

    ip = forwardedIp;
  } else if (process.env.NODE_ENV === "development") {
    ip = "local-development";
  } else {
    throw new Error("Trusted proxy is not configured.");
  }

  return createHmac("sha256", secret)
    .update(ip)
    .digest("hex");
}

export async function checkRateLimit(
  request: Request,
  scope: RateLimitScope,
): Promise<boolean> {
  const sql = getDb();
  const ipHash = getClientHash(request);

  const rows = await sql`
    SELECT prompti_take_rate_slot(
      ${scope}, ${ipHash}
    ) AS allowed
  `;

  return rows[0]?.allowed === true;
}

export async function reserveAiBudget(
  maxCostMicros: number,
): Promise<boolean> {
  if (
    !Number.isSafeInteger(maxCostMicros) ||
    maxCostMicros <= 0 ||
    maxCostMicros > DAILY_BUDGET_MICROUSD
  ) {
    return false;
  }

  const sql = getDb();

  const rows = await sql`
    SELECT prompti_reserve_ai_budget(
      ${maxCostMicros}::BIGINT
    ) AS allowed
  `;

  return rows[0]?.allowed === true;
}