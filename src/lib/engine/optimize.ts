import { calculateMonthlyCost } from "./cost";
import { MODELS, fitsModel, getModel, ratesFor, type Model, type Task } from "../pricing/catalog";
import { validateWorkload, type Workload, type QualityRequirement } from "./workload";

export const CACHE_HIT_ASSUMPTION = 0.8;
export const COMMITTED_DISCOUNT = 0.2;
const QUALITY_MINIMUM: Record<QualityRequirement, number> = {
  frontier: 3, good: 2, cheapest: 1,
};

// Easy-request shares are estimates, not measured classifications.
// For demanding tasks, keep a larger proportion on the current model.
export const ROUTING_SPLIT: Record<Task, number> = {
  chat: 0.3, classification: 0.6, summarisation: 0.4,
  code: 0.15, rag: 0.25, agentic: 0.1,
};

type Strategy = "keep" | "downgrade" | "routing";

export interface Allocation {
  model: Model;
  share: number;
}

interface Stages {
  plain: number;
  cached: number;
  final: number;
}

export interface Savings {
  downgrade: number;
  caching: number;
  batch: number;
  routing: number;
}

export interface Alternative {
  model: Model;
  monthlyCost: number;
  listPriceCost: number;
  tier: number;
}

export interface WorkloadReport {
  workload: Workload;
  currentModel: Model;
  currentCost: number;
  optimisedCost: number;
  withCommitment: number;
  monthlySavings: number;
  annualSavings: number;
  committedAdditionalSavings: number;
  savings: Savings;
  strategy: Strategy;
  allocations: Allocation[];
  alternatives: Alternative[];
  reason: string;
  warnings: string[];
}

function plainCost(w: Workload, model: Model, requests: number): number {
  const rates = ratesFor(model, w.inputTokens);
  return calculateMonthlyCost(
    { requestsPerMonth: requests, inputTokens: w.inputTokens, outputTokens: w.outputTokens },
    { inputPerMillion: rates.input, outputPerMillion: rates.output }
  );
}

// Cache reads and writes REPLACE the normal prefix input price.
// The non-repeated prefix and generated output keep their regular prices.
function cachedCost(w: Workload, model: Model, requests: number, factor: number): number {
  const rates = ratesFor(model, w.inputTokens);
  const standard = plainCost(w, model, requests) * factor;
  if (!requests || rates.cacheRead === undefined || rates.cacheWrite === undefined ||
      model.cacheMinTokens === undefined) return standard;

  let prefix = Math.floor(w.inputTokens * w.repeatedPrefixPercent / 100);
  if (model.provider === "Mistral") prefix = Math.floor(prefix / 64) * 64;
  if (prefix < model.cacheMinTokens) return standard;

  // DeepSeek may need two requests to learn a shared prefix.
  const warmup = model.provider === "DeepSeek" ? 2 : 1;
  const hitShare = Math.min(CACHE_HIT_ASSUMPTION, Math.max(0, (requests - warmup) / requests));
  const misses = 1 - hitShare;
  const repeatRate = hitShare * rates.cacheRead + misses * rates.cacheWrite;

  const tokensCost = requests / 1_000_000 * factor * (
    (w.inputTokens - prefix) * rates.input +
    prefix * repeatRate +
    w.outputTokens * rates.output
  );
  // For explicit storage-priced caches, assume one hour per cache entry.
  const storageCost = requests * misses * prefix / 1_000_000 *
    (rates.storagePerMillionHour ?? 0);
  // If caching costs more, don't recommend it.
  return Math.min(standard, tokensCost + storageCost);
}

function stagesFor(w: Workload, allocations: Allocation[]): Stages {
  return allocations.reduce<Stages>((sum, { model, share }) => {
    const count = w.requestsPerMonth * share;
    const batchCount = model.batch ? count * w.batchPercent / 100 : 0;
    const liveCount = count - batchCount;
    const plain = plainCost(w, model, count);

    // Estimate cache warmup separately for the live and batch segments.
    const live = cachedCost(w, model, liveCount, 1);
    const cachedBatch = cachedCost(w, model, batchCount, 1);
    const cached = live + cachedBatch;

    const batchPlain = plainCost(w, model, batchCount) * 0.5;
    const batchBest = model.batchCacheStack
      ? cachedCost(w, model, batchCount, 0.5)
      : batchPlain;

    // Select the cheaper compatible option; do not stack undocumented discounts.
    const final = live + Math.min(cachedBatch, batchBest);
    return { plain: sum.plain + plain, cached: sum.cached + cached, final: sum.final + final };
  }, { plain: 0, cached: 0, final: 0 });
}

function suitable(w: Workload, model: Model, minimum: number): boolean {
  return model.quality[w.task] >= minimum && fitsModel(model, w.inputTokens, w.outputTokens);
}

export function optimiseWorkload(w: Workload): WorkloadReport {
  const errors = validateWorkload(w);
  if (errors.length) throw new RangeError(errors.join(" "));
  const current = getModel(w.modelId)!;
  const minimum = QUALITY_MINIMUM[w.quality];
  const currentCost = plainCost(w, current, w.requestsPerMonth);
  if (!Number.isFinite(currentCost)) throw new RangeError("Estimated cost exceeds numeric range.");

  const alternatives = MODELS
    .filter(model => suitable(w, model, minimum))
    .map(model => ({
      model, tier: model.quality[w.task],
      monthlyCost: stagesFor(w, [{ model, share: 1 }]).final,
      listPriceCost: plainCost(w, model, w.requestsPerMonth),
    }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost || a.model.id.localeCompare(b.model.id));

  const warnings = [
    "Prices are estimates at standard paid API rates. Output tokens include billed reasoning tokens.",
    "Cache hit rate and easy-request routing shares are assumptions. Test quality on your own prompts.",
  ];
  if (current.provider === "DeepSeek") warnings.push("DeepSeek estimate uses conservative peak pricing.");
  if (!suitable(w, current, minimum)) warnings.push("The selected current model falls below the chosen quality tier in this catalogue.");

  const currentAllocations: Allocation[] = [{ model: current, share: 1 }];
  let best = { strategy: "keep" as Strategy, allocations: currentAllocations, stages: stagesFor(w, currentAllocations) };
  const currentMeets = suitable(w, current, minimum);
  const candidates: typeof best[] = [];
  if (currentMeets) candidates.push(best);

  for (const alt of alternatives) {
    const allocations = [{ model: alt.model, share: 1 }];
    const stages = stagesFor(w, allocations);
    if (stages.plain <= currentCost + 1e-9) {
      candidates.push({ strategy: alt.model.id === current.id ? "keep" : "downgrade", allocations, stages });
    }
  }

  // Compare mutually exclusive full switches and routing plans.
  // The hard segment must satisfy the original quality requirement.
  // For a "good" workload, simple requests may use a basic model.
  if (currentMeets && w.quality !== "frontier") {
    const easyShare = ROUTING_SPLIT[w.task];
    for (const model of MODELS) {
      if (model.id === current.id || model.position !== "economy" ||
          !suitable(w, model, 1) || plainCost(w, model, 1) >= plainCost(w, current, 1)) continue;
      const allocations = [{ model: current, share: 1 - easyShare }, { model, share: easyShare }];
      candidates.push({ strategy: "routing", allocations, stages: stagesFor(w, allocations) });
    }
  }
  if (candidates.length) {
    best = candidates.sort((a, b) => a.stages.final - b.stages.final)[0];
  } else {
    warnings.push("No cheaper plan meeting this quality requirement was found. The estimate retains the current model; evaluate a qualifying alternative before changing it.");
  }

  const switching = Math.max(0, currentCost - best.stages.plain);
  const savings: Savings = {
    downgrade: best.strategy === "downgrade" ? switching : 0,
    routing: best.strategy === "routing" ? switching : 0,
    caching: Math.max(0, best.stages.plain - best.stages.cached),
    batch: Math.max(0, best.stages.cached - best.stages.final),
  };
  const optimisedCost = Math.min(currentCost, best.stages.final);
  const monthlySavings = Math.max(0, currentCost - optimisedCost);
  const withCommitment = optimisedCost * (1 - COMMITTED_DISCOUNT);
  const reason = best.strategy === "downgrade"
    ? "Switch to " + best.allocations[0].model.name + " at the selected task quality tier."
    : best.strategy === "routing"
      ? "Route " + Math.round(best.allocations[1].share * 100) + "% of easy requests to " +
        best.allocations[1].model.name + "; retain your current model for harder requests."
      : "Retain your current model and apply any compatible pricing discounts.";

  return {
    workload: w, currentModel: current, currentCost, optimisedCost,
    monthlySavings, annualSavings: monthlySavings * 12,
    withCommitment, committedAdditionalSavings: optimisedCost - withCommitment,
    savings, strategy: best.strategy, allocations: best.allocations,
    alternatives: alternatives.slice(0, 3), reason, warnings,
  };
}

export function optimiseWorkloads(workloads: Workload[]) {
  if (!workloads.length || workloads.length > 50) throw new RangeError("Enter between 1 and 50 workloads.");
  const lines = workloads.map(optimiseWorkload);
  const currentCost = lines.reduce((n, line) => n + line.currentCost, 0);
  const optimisedCost = lines.reduce((n, line) => n + line.optimisedCost, 0);
  const monthlySavings = Math.max(0, currentCost - optimisedCost);
  return { lines, currentCost, optimisedCost, monthlySavings,
    annualSavings: monthlySavings * 12,
    withCommitment: optimisedCost * (1 - COMMITTED_DISCOUNT),
    savings: lines.reduce<Savings>((acc, line) => ({
      downgrade: acc.downgrade + line.savings.downgrade,
      caching: acc.caching + line.savings.caching,
      batch: acc.batch + line.savings.batch,
      routing: acc.routing + line.savings.routing,
    }), { downgrade: 0, caching: 0, batch: 0, routing: 0 })
  };
}
