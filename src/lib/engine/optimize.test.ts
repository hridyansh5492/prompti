import { describe, expect, it } from "vitest";
import { MODELS, getModel, ratesFor } from "../pricing/catalog";
import { DEFAULT_WORKLOAD, validateWorkload } from "./workload";
import { optimiseWorkload, optimiseWorkloads } from "./optimize";

describe("Pricing catalogue", () => {
  it("has unique identifiers and all six providers", () => {
    expect(new Set(MODELS.map(m => m.id)).size).toBe(MODELS.length);
    expect(new Set(MODELS.map(m => m.provider)).size).toBe(6);
    expect(MODELS.length).toBe(21);
  });
  it("selects the long-context pricing tier at the correct boundary", () => {
    const model = getModel("gpt-6.3-astra")!;
    expect(ratesFor(model, 272000).input).toBe(8);
    expect(ratesFor(model, 272001).input).toBe(16);
  });
});

describe("Optimisation engine", () => {
  it("does not double-count model, caching, routing or batch savings", () => {
    const report = optimiseWorkload({
      ...DEFAULT_WORKLOAD, modelId: "gpt-6.3-astra", task: "code",
      inputTokens: 8000, repeatedPrefixPercent: 80, batchPercent: 50,
      quality: "good",
    });
    const total = Object.values(report.savings).reduce((a, b) => a + b, 0);
    expect(total).toBeCloseTo(report.currentCost - report.optimisedCost, 8);
    expect(report.optimisedCost).toBeGreaterThanOrEqual(0);
    expect(report.savings.downgrade * report.savings.routing).toBe(0);
  });
  it("never routes frontier quality to an economy model", () => {
    const report = optimiseWorkload({ ...DEFAULT_WORKLOAD, quality: "frontier", modelId: "gpt-6.3-astra" });
    expect(report.allocations.every(a => a.model.quality.chat >= 3)).toBe(true);
  });
  it("leaves zero-request workloads at zero cost", () => {
    const report = optimiseWorkload({ ...DEFAULT_WORKLOAD, requestsPerMonth: 0 });
    expect(report.currentCost).toBe(0);
    expect(report.optimisedCost).toBe(0);
    expect(report.monthlySavings).toBe(0);
  });
  it("does not report caching for a prefix shorter than model thresholds", () => {
    const report = optimiseWorkload({
      ...DEFAULT_WORKLOAD, inputTokens: 10, repeatedPrefixPercent: 10,
      batchPercent: 0,
    });
    expect(report.savings.caching).toBe(0);
  });
  it("calculates a separate hypothetical committed-capacity discount", () => {
    const report = optimiseWorkload(DEFAULT_WORKLOAD);
    expect(report.withCommitment).toBeCloseTo(report.optimisedCost * 0.8);
    expect(report.committedAdditionalSavings).toBeCloseTo(report.optimisedCost * 0.2);
  });
  it("accounts for cache writes and batch discounts at published Haiku rates", () => {
    const report = optimiseWorkload({
      ...DEFAULT_WORKLOAD, modelId: "claude-haiku-5-5", task: "classification",
      quality: "good", requestsPerMonth: 1000, inputTokens: 1000, outputTokens: 100,
      repeatedPrefixPercent: 100, batchPercent: 100,
    });
    expect(report.strategy).toBe("keep");
    expect(report.currentCost).toBeCloseTo(0.15, 10);
    // 80% hits at $0.01, 20% writes at $0.125, then 50% batch discount.
    expect(report.optimisedCost).toBeCloseTo(0.0415, 10);
    expect(report.savings.caching).toBeCloseTo(0.067, 10);
    expect(report.savings.batch).toBeCloseTo(0.0415, 10);
  });
  it("reconciles savings across all providers and a range of tasks", () => {
    for (const model of MODELS) {
      for (const task of ["chat", "classification", "code", "agentic"] as const) {
        const report = optimiseWorkload({
          ...DEFAULT_WORKLOAD, modelId: model.id, task, quality: "cheapest",
          inputTokens: 8000, repeatedPrefixPercent: 75, batchPercent: 35,
        });
        expect(report.optimisedCost).toBeLessThanOrEqual(report.currentCost);
        expect(Object.values(report.savings).reduce((a, b) => a + b, 0))
          .toBeCloseTo(report.monthlySavings, 6);
      }
    }
  });
  it("sums the individual workload costs and savings", () => {
    const report = optimiseWorkloads([DEFAULT_WORKLOAD, { ...DEFAULT_WORKLOAD, id: "second" }]);
    expect(report.currentCost).toBeCloseTo(2 * report.lines[0].currentCost);
    expect(report.annualSavings).toBeCloseTo(report.monthlySavings * 12);
    expect(report.lines).toHaveLength(2);
  });
  it("rejects unknown models, excessive percentages and invalid token counts", () => {
    expect(validateWorkload({ ...DEFAULT_WORKLOAD, modelId: "invented", batchPercent: 101, inputTokens: -1 })).toHaveLength(3);
  });
  it("rejects a workload exceeding model context", () => {
    expect(() => optimiseWorkload({ ...DEFAULT_WORKLOAD, inputTokens: 9_000_000 })).toThrow(/cannot fit/);
  });
});
