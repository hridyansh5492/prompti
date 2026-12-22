import { z } from "zod";
import { validateWorkload } from "../engine/workload";

export const reportIdSchema = z.uuid();

const tokens = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
const percentage = z.number().min(0).max(100);

const workloadShape = z.strictObject({
  id: z.string().min(1).max(128),
  name: z.string().trim().min(1).max(120),
  modelId: z.string(),
  requestsPerMonth: tokens,
  inputTokens: tokens,
  outputTokens: tokens,
  task: z.enum(["chat", "classification", "summarisation", "code", "rag", "agentic"]),
  quality: z.enum(["frontier", "good", "cheapest"]),
  repeatedPrefixPercent: percentage,
  batchPercent: percentage,
});

export const reportWorkloadSchema = workloadShape.superRefine((workload, ctx) => {
  for (const message of validateWorkload(workload)) {
    ctx.addIssue({ code: "custom", message });
  }
});

export const createReportSchema = z.strictObject({
  workloads: z.array(reportWorkloadSchema).min(1).max(50),
});

export const SPEND_BANDS = ["under-100", "100-999", "1000-9999", "10000-plus"] as const;
export const SPEND_LABELS = {
  "under-100": "Under $100/month",
  "100-999": "$100–999/month",
  "1000-9999": "$1,000–9,999/month",
  "10000-plus": "$10,000+/month",
};

export const leadSchema = z.strictObject({
  reportId: reportIdSchema,
  email: z.email().max(254).transform(value => value.toLowerCase()),
  company: z.string().trim().max(120).optional(),
  role: z.string().trim().max(100).optional(),
  spendBand: z.enum(SPEND_BANDS).optional(),
  purpose: z.enum(["report", "consultation", "price_alert"]),
  consent: z.literal(true),
});

const cost = z.number().finite().min(0);
const breakdown = z.strictObject({
  downgrade: cost, caching: cost, batch: cost, routing: cost,
});
export const publicSnapshotSchema = z.strictObject({
  version: z.literal(1),
  pricingDate: z.string(),
  currentCost: cost,
  optimisedCost: cost,
  monthlySavings: cost,
  annualSavings: cost,
  withCommitment: cost,
  savings: breakdown,
  lines: z.array(z.strictObject({
    workload: workloadShape,
    model: z.string(),
    provider: z.string(),
    currentCost: cost,
    optimisedCost: cost,
    monthlySavings: cost,
    reason: z.string(),
    alternatives: z.array(z.strictObject({
      model: z.string(), provider: z.string(), monthlyCost: cost,
      tier: z.number().int().min(0).max(3),
      tradeOff: z.string(),
    })).max(3),
    warnings: z.array(z.string()),
  })).min(1).max(50),
});

export type LeadInput = z.infer<typeof leadSchema>;
export type PublicSnapshot = z.infer<typeof publicSnapshotSchema>;
