import "server-only";

import { GEMINI_RESPONSE_SCHEMA, parseGeminiResponse } from "./schema";
import { INTAKE_SYSTEM_PROMPT } from "./prompt";

export const INTAKE_MODEL = "gemini-3.5-flash-lite";

// Paid-tier maximum model limits as checked 2026-12-22:
// 1,048,576 input tokens x $0.30/M + 65,536 output x $2.50/M
// = $0.4784128. Round UP to $0.50 per attempt (500,000 micro-USD).
// Full output limit includes a conservative allowance for thinking; our request
// has a much smaller 4,096 maxOutputTokens and no billable tools or retries.
export const INTAKE_RESERVATION_MICROUSD = 500_000;

export async function extractWorkloads(description: string, apiKey: string) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${INTAKE_MODEL}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: INTAKE_SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: description }] }],
        generationConfig: {
          maxOutputTokens: 4096,
          thinkingConfig: { thinkingLevel: "MINIMAL" },
          responseMimeType: "application/json",
          responseJsonSchema: GEMINI_RESPONSE_SCHEMA,
        },
      }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(18_000),
    },
  );

  if (!response.ok) {
    console.error("Gemini API HTTP status:", response.status);
    throw new Error("Gemini intake unavailable.");
  }
  return parseGeminiResponse(await response.json());
}
