import { NextResponse } from "next/server";
import { intakeRequestSchema } from "../../../lib/ai/schema";
import { extractWorkloads, INTAKE_RESERVATION_MICROUSD } from "../../../lib/ai/gemini";
import { checkRateLimit, reserveAiBudget } from "../../../lib/server/guards";

//export const runtime = "nodejs";    //Node.js is the default runtime; explicit runtime config is incompatible with Cache Components.
export const maxDuration = 30;

const MAX_BODY_BYTES = 16_384;

async function readSmallJson(request: Request): Promise<unknown> {
  if (!request.body) throw new Error("Missing body");
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let text = "";

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BODY_BYTES) {
        await reader.cancel();
        throw new Error("Body too large");
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    return JSON.parse(text);
  } finally {
    reader.releaseLock();
  }
}

const error = (message: string, status: number) =>
  NextResponse.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  const key = process.env.GEMINI_API_KEY;
  if (process.env.AI_INTAKE_ENABLED !== "true" || !key) {
    return error("AI intake is disabled. You can still enter workloads manually.", 503);
  }

  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return error("Please send a JSON description.", 415);
  }

  let input;
  try {
    input = intakeRequestSchema.safeParse(await readSmallJson(request));
  } catch {
    return error("Invalid or oversized description. Use the manual form instead.", 400);
  }
  if (!input.success) {
    return error("Enter a description of 10–3,000 characters, or use the manual form.", 400);
  }

  try {
    if (!await checkRateLimit(request, "intake")) {
      return error("Too many AI requests. Wait a minute or continue manually.", 429);
    }
    if (!await reserveAiBudget(INTAKE_RESERVATION_MICROUSD)) {
      return error("Today's AI allowance is exhausted. Manual analysis still works.", 429);
    }
    // A failed or timed-out call keeps its reservation. No retries or fallback
    // model calls are made. Never use the LLM for deterministic calculations.
    const result = await extractWorkloads(input.data.description, key);
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    //Fail closed if the database, guard, provider, or schema fails.
    //Do not log raw user descriptions, provider bodies, or credentials.
    console.error(
      "AI intake failed:",
      err instanceof Error ? err.name : "Unknown error"
    );
    return error(
      "AI intake couldn't complete. Please use the manual form.",
      503
    );
  }
}
