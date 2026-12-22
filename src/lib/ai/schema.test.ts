import { describe, expect, it } from "vitest";
import { DEFAULT_WORKLOAD } from "../engine/workload";
import {
  intakeResponseSchema, intakeRequestSchema, parseGeminiResponse,
} from "./schema";

const { id: _id, ...base } = DEFAULT_WORKLOAD;
void _id;
const valid = { ...base, inferredFields: ["inputTokens", "modelId"] };

const wrap = (line: unknown) => ({ workloads: [line] });
const envelope = (text: string, finishReason = "STOP") => ({
  candidates: [{ finishReason, content: { parts: [{ text }] } }],
});

describe("AI workload output validation", () => {
  it("accepts multiple valid workload lines and inference markers", () => {
    const result = intakeResponseSchema.parse({ workloads: [valid, { ...valid, name: "Batch tags" }] });
    expect(result.workloads).toHaveLength(2);
    expect(result.workloads[0].inferredFields).toContain("inputTokens");
  });
  it("rejects invented model IDs", () => {
    expect(intakeResponseSchema.safeParse(wrap({ ...valid, modelId: "unknown-model" })).success).toBe(false);
  });
  it("rejects negative token counts and non-integer volumes", () => {
    expect(intakeResponseSchema.safeParse(wrap({ ...valid, inputTokens: -1 })).success).toBe(false);
    expect(intakeResponseSchema.safeParse(wrap({ ...valid, requestsPerMonth: 1.25 })).success).toBe(false);
  });
  it("rejects percentages above 100 and invalid task or quality values", () => {
    expect(intakeResponseSchema.safeParse(wrap({ ...valid, batchPercent: 101 })).success).toBe(false);
    expect(intakeResponseSchema.safeParse(wrap({ ...valid, task: "unknown" })).success).toBe(false);
    expect(intakeResponseSchema.safeParse(wrap({ ...valid, quality: "unknown" })).success).toBe(false);
  });
  it("rejects missing or unexpected fields", () => {
    const { inputTokens, ...missing } = valid;
    void inputTokens;
    expect(intakeResponseSchema.safeParse(wrap(missing)).success).toBe(false);
    expect(intakeResponseSchema.safeParse(wrap({ ...valid, price: 99 })).success).toBe(false);
  });
  it("rejects context overflow and invalid inference markers", () => {
    expect(intakeResponseSchema.safeParse(wrap({ ...valid, inputTokens: 9_000_000 })).success).toBe(false);
    expect(intakeResponseSchema.safeParse(wrap({ ...valid, inferredFields: ["doesNotExist"] })).success).toBe(false);
  });
  it("rejects empty or excessive workload counts", () => {
    expect(intakeResponseSchema.safeParse({ workloads: [] }).success).toBe(false);
    expect(intakeResponseSchema.safeParse({ workloads: Array(6).fill(valid) }).success).toBe(false);
  });
  it("parses a completed Gemini response and rejects truncated or malformed JSON", () => {
    expect(parseGeminiResponse(envelope(JSON.stringify(wrap(valid)))).workloads).toHaveLength(1);
    expect(() => parseGeminiResponse(envelope("{broken"))).toThrow();
    expect(() => parseGeminiResponse(envelope(JSON.stringify(wrap(valid)), "MAX_TOKENS"))).toThrow();
  });
  it("bounds incoming description length", () => {
    expect(intakeRequestSchema.safeParse({ description: "Support bot on GPT-6.2 Sol" }).success).toBe(true);
    expect(intakeRequestSchema.safeParse({ description: "too short" }).success).toBe(false);
    expect(intakeRequestSchema.safeParse({ description: "x".repeat(3001) }).success).toBe(false);
  });
});
