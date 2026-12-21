import { getModel, fitsModel, TASKS, type Task } from "../pricing/catalog";

export type QualityRequirement = "frontier" | "good" | "cheapest";

export const QUALITY_REQUIREMENTS: Record<QualityRequirement, string> = {
  frontier: "Must stay frontier",
  good: "Good enough is fine",
  cheapest: "Cheapest that works",
};

export interface Workload {
  id: string;
  name: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: Task;
  quality: QualityRequirement;
  repeatedPrefixPercent: number;
  batchPercent: number;
}

export const DEFAULT_WORKLOAD: Workload = {
  id: "initial",
  name: "Support assistant",
  modelId: "gpt-6.2-sol",
  requestsPerMonth: 100000,
  inputTokens: 2000,
  outputTokens: 500,
  task: "chat",
  quality: "good",
  repeatedPrefixPercent: 50,
  batchPercent: 0,
};

export function validateWorkload(value: unknown): string[] {
  if (!value || typeof value !== "object") return ["Workload must be an object."];
  const w = value as Partial<Workload>;
  const errors: string[] = [];
  if (typeof w.id !== "string" || !w.id) errors.push("Workload ID is missing.");
  if (typeof w.name !== "string" || !w.name.trim() || w.name.length > 120) errors.push("Enter a workload name (1–120 characters).");
  const model = typeof w.modelId === "string" ? getModel(w.modelId) : undefined;
  if (!model) errors.push("Select a supported model.");
  if (typeof w.task !== "string" || !Object.hasOwn(TASKS, w.task)) errors.push("Select a valid task.");
  if (typeof w.quality !== "string" || !Object.hasOwn(QUALITY_REQUIREMENTS, w.quality)) errors.push("Select a quality requirement.");

  for (const [label, n] of [
    ["Monthly requests", w.requestsPerMonth],
    ["Input tokens", w.inputTokens],
    ["Output tokens", w.outputTokens],
  ] as const) {
    if (typeof n !== "number" || !Number.isSafeInteger(n) || n < 0) errors.push(label + " must be a non-negative safe integer.");
  }
  for (const [label, n] of [
    ["Repeated prefix", w.repeatedPrefixPercent],
    ["Batch-compatible traffic", w.batchPercent],
  ] as const) {
    if (typeof n !== "number" || !Number.isFinite(n) || n < 0 || n > 100) errors.push(label + " must be between 0 and 100.");
  }

  if (model && typeof w.inputTokens === "number" && typeof w.outputTokens === "number"
      && !fitsModel(model, w.inputTokens, w.outputTokens)) {
    errors.push("The selected model cannot fit this workload's input and output token counts.");
  }
  return errors;
}
