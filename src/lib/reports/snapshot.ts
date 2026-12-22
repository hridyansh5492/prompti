import { optimiseWorkloads } from "../engine/optimize";
import type { Workload } from "../engine/workload";
import { PRICING_DATE } from "../pricing/catalog";
import { publicSnapshotSchema, type PublicSnapshot } from "./schema";

// Names and client IDs are not published. Only numeric usage, known model IDs
// and task/quality enums are carried over from the user's input.
export function buildPublicSnapshot(input: Workload[]): PublicSnapshot {
  const workloads: Workload[] = input.map((w, index) => ({
    id: "line-" + (index + 1),
    name: "Workload " + (index + 1),
    modelId: w.modelId,
    requestsPerMonth: w.requestsPerMonth,
    inputTokens: w.inputTokens,
    outputTokens: w.outputTokens,
    task: w.task,
    quality: w.quality,
    repeatedPrefixPercent: w.repeatedPrefixPercent,
    batchPercent: w.batchPercent,
  }));
  const report = optimiseWorkloads(workloads);
  return publicSnapshotSchema.parse({
    version: 1,
    pricingDate: PRICING_DATE,
    currentCost: report.currentCost,
    optimisedCost: report.optimisedCost,
    monthlySavings: report.monthlySavings,
    annualSavings: report.annualSavings,
    withCommitment: report.withCommitment,
    savings: report.savings,
    lines: report.lines.map(line => ({
      workload: line.workload,
      model: line.currentModel.name,
      provider: line.currentModel.provider,
      currentCost: line.currentCost,
      optimisedCost: line.optimisedCost,
      monthlySavings: line.monthlySavings,
      reason: line.reason,
      alternatives: line.alternatives.map(alt => ({
        model: alt.model.name,
        provider: alt.model.provider,
        monthlyCost: alt.monthlyCost,
        tier: alt.tier,
        tradeOff: alt.model.reason,
      })),
      warnings: line.warnings,
    })),
  });
}
