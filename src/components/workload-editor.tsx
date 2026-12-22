"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { MODELS, PROVIDERS, PRICING_DATE, TASKS, getModel, type Task, type Provider } from "@/lib/pricing/catalog";
import { DEFAULT_WORKLOAD, QUALITY_REQUIREMENTS, validateWorkload, type QualityRequirement, type Workload } from "@/lib/engine/workload";
import { optimiseWorkloads } from "@/lib/engine/optimize";
import { FIELD_LABELS, INFERRED_FIELDS, type IntakeField, type IntakeLine } from "@/lib/ai/schema";
import AiIntake from "./ai-intake";
import ReportActions from "./report-actions";

const NUMBERS = [
  ["requestsPerMonth", "Monthly requests", 1],
  ["inputTokens", "Average input tokens", 1],
  ["outputTokens", "Average output tokens", 1],
  ["repeatedPrefixPercent", "Repeated input prefix (%)", 0.1],
  ["batchPercent", "Requests that can wait 24h (%)", 0.1],
] as const;
type NumericField = (typeof NUMBERS)[number][0];
type Draft = Omit<Workload, NumericField> & Record<NumericField, string> & { inferredFields?: IntakeField[] };

function draftFrom(w: Workload, inferredFields?: IntakeField[]): Draft {
  return { ...w, inferredFields,
    requestsPerMonth: String(w.requestsPerMonth), inputTokens: String(w.inputTokens),
    outputTokens: String(w.outputTokens), repeatedPrefixPercent: String(w.repeatedPrefixPercent),
    batchPercent: String(w.batchPercent)
  };
}

function parseDraft(draft: Draft): Workload {
  const number = (key: NumericField) => draft[key].trim() ? Number(draft[key]) : NaN;
  const workload = {
    ...draft, requestsPerMonth: number("requestsPerMonth"), inputTokens: number("inputTokens"),
    outputTokens: number("outputTokens"), repeatedPrefixPercent: number("repeatedPrefixPercent"),
    batchPercent: number("batchPercent")
  };
  delete workload.inferredFields;
  return workload;
}

const STORAGE_KEY = "prompti.workloads.v1";
const CHANGE_EVENT = "prompti:workloads-changed";
const INITIAL_SNAPSHOT = JSON.stringify([draftFrom(DEFAULT_WORKLOAD)]);
let memorySnapshot = INITIAL_SNAPSHOT;
let storageFailed = false;

function getSnapshot() {
  if (storageFailed) return memorySnapshot;
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? memorySnapshot;
  } catch {
    return memorySnapshot;
  }
}

function subscribe(callback: () => void) {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function writeDrafts(drafts: Draft[]) {
  memorySnapshot = JSON.stringify(drafts);
  try {
    window.localStorage.setItem(STORAGE_KEY, memorySnapshot);
    storageFailed = false;
  } catch {
    storageFailed = true;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function safeDrafts(snapshot: string): Draft[] {
  try {
    const parsed: unknown = JSON.parse(snapshot);
    const keys = ["id", "name", "modelId", "task", "quality", ...NUMBERS.map(([key]) => key)];
    if (Array.isArray(parsed) && parsed.length >= 1 && parsed.length <= 50 &&
        parsed.every(item => item && typeof item === "object" && keys.every(key => typeof item[key] === "string")) &&
        new Set(parsed.map(item => item.id)).size === parsed.length) {
      return (parsed as Draft[]).map(draft => ({
        ...draft,
        inferredFields: Array.isArray(draft.inferredFields)
          ? draft.inferredFields.filter(field => INFERRED_FIELDS.includes(field))
          : undefined,
      }));
    }
  } catch {
    // If local storage is corrupted or unavailable, use a safe example.
  }
  return [draftFrom(DEFAULT_WORKLOAD)];
}

const control = "mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-emerald-700";
const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(n);
const tierLabel = (tier: number) => ["Not recommended", "Basic", "Capable", "Frontier"][tier] ?? "Unknown";

export default function WorkloadEditor() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => INITIAL_SNAPSHOT);
  const drafts = useMemo(() => safeDrafts(snapshot), [snapshot]);
  const [errors, setErrors] = useState<string[]>([]);
  const [report, setReport] = useState<ReturnType<typeof optimiseWorkloads> | null>(null);

  function change(next: Draft[]) {
    writeDrafts(next);
    setReport(null);
    setErrors([]);
  }

  function update(index: number, patch: Partial<Draft>) {
    change(drafts.map((draft, i) => i === index ? {
      ...draft, ...patch,
      inferredFields: draft.inferredFields?.filter(field => !Object.hasOwn(patch, field)),
    } : draft));
  }

  function applyIntake(lines: IntakeLine[]) {
    change(lines.map(({ inferredFields, ...line }) =>
      draftFrom({ ...line, id: crypto.randomUUID() }, inferredFields)));
  }

  function changeProvider(index: number, provider: Provider) {
    const model = MODELS.find(m => m.provider === provider);
    if (model) update(index, { modelId: model.id });
  }

  function generate() {
    const workloads = drafts.map(parseDraft);
    const validation = workloads.flatMap((workload, index) => validateWorkload(workload).map(error => "Workload " + (index + 1) + " — " + error));
    setErrors(validation);
    if (validation.length) return;
    try {
      setReport(optimiseWorkloads(workloads));
    } catch (error) {
      setErrors([error instanceof Error ? error.message : "Unable to calculate the report."]);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6">
        <Link href="/" className="text-2xl font-bold tracking-tight">
          prompti<span className="text-emerald-700">.</span>
        </Link>
        <Link href="/" className="text-sm font-medium text-slate-600 hover:text-slate-900">Home</Link>
      </header>

      <div className="mx-auto max-w-6xl px-5 pb-16">
        <div className="mb-8 max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">Analyse your AI workloads</h1>
          <p className="mt-3 text-slate-600">Add each workload, then compare eligible models and pricing strategies. Prices checked {PRICING_DATE}.</p>
        </div>

        <AiIntake onApply={applyIntake} />

        <form onSubmit={event => { event.preventDefault(); generate(); }} noValidate>
          <div className="space-y-5">
            {drafts.map((draft, index) => {
              const provider = getModel(draft.modelId)?.provider ?? "OpenAI";
              return (
              <fieldset key={draft.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <legend className="px-2 text-lg font-semibold">Workload {index + 1}</legend>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-slate-500">Usage estimates in requests and tokens.</p>
                  <button type="button" disabled={drafts.length === 1}
                    onClick={() => change(drafts.filter((_, i) => i !== index))}
                    className="rounded-lg px-2 py-1 text-sm font-medium text-red-700 disabled:opacity-40">Remove</button>
                </div>
                {!!draft.inferredFields?.length && <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                  <strong>AI inferred:</strong> {draft.inferredFields.map(field => FIELD_LABELS[field]).join(", ")}. Verify these values before calculating.
                </p>}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <label className="text-sm font-medium">Workload name
                    <input className={control} value={draft.name} maxLength={120} onChange={e => update(index, { name: e.target.value })}/>
                  </label>
                  <label className="text-sm font-medium">Provider
                    <select className={control} value={provider} onChange={e => changeProvider(index, e.target.value as Provider)}>
                      {PROVIDERS.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </label>
                  <label className="text-sm font-medium">Current model
                    <select className={control} value={draft.modelId} onChange={e => update(index, { modelId: e.target.value })}>
                      {!getModel(draft.modelId) && <option value={draft.modelId}>Unknown model — select again</option>}
                      {MODELS.filter(m => m.provider === provider).map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                  </label>
                  {NUMBERS.map(([key, label, step]) => (
                    <label key={key} className="text-sm font-medium">{label}
                      <input className={control} type="number" min={0}
                        max={key.endsWith("Percent") ? 100 : undefined} step={step}
                        value={draft[key]} onChange={e => update(index, { [key]: e.target.value })}/>
                    </label>
                  ))}
                  <label className="text-sm font-medium">Task type
                    <select className={control} value={draft.task} onChange={e => update(index, { task: e.target.value as Task })}>
                      {Object.entries(TASKS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </label>
                  <label className="text-sm font-medium">Quality requirement
                    <select className={control} value={draft.quality} onChange={e => update(index, { quality: e.target.value as QualityRequirement })}>
                      {Object.entries(QUALITY_REQUIREMENTS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </label>
                </div>
              </fieldset>
              );
            })}
          </div>
          <p className="mt-4 text-sm text-slate-600">Your form is saved in this browser. Output estimates should include any billed reasoning tokens.</p>
          {errors.length > 0 && <ul role="alert" className="mt-5 space-y-1 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {errors.map((error, i) => <li key={i}>{error}</li>)}
          </ul>}
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" disabled={drafts.length >= 50}
              className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold disabled:opacity-40"
              onClick={() => change([...drafts, draftFrom({ ...DEFAULT_WORKLOAD, id: crypto.randomUUID(), name: "New workload" })])}>+ Add workload</button>
            <button type="submit" className="rounded-xl bg-slate-900 px-6 py-3 font-semibold text-white hover:bg-slate-700">Calculate savings</button>
          </div>
        </form>

        {report && (
          <section aria-live="polite" className="mt-12 border-t border-slate-200 pt-9">
            <h2 className="mb-5 text-2xl font-bold tracking-tight">Your cost report</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                ["Current monthly", money(report.currentCost)],
                ["Optimised monthly", money(report.optimisedCost)],
                ["Potential annual savings", money(report.annualSavings)],
              ].map(([label, value], i) => (
                <div key={label} className={"rounded-2xl border p-5 " + (i === 2 ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-white")}>
                  <p className="text-sm text-slate-600">{label}</p>
                  <p className={"mt-2 break-all text-2xl font-bold tabular-nums " + (i === 2 ? "text-emerald-800" : "")}>{value}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="font-semibold">Monthly savings by strategy</h3>
              <p className="mt-1 text-sm text-slate-600">Savings are applied in sequence so they do not overlap.</p>
              <div className="mt-5 space-y-4">
                {Object.entries(report.savings).map(([label, value]) => (
                  <div key={label}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="capitalize">{label}</span><span className="tabular-nums">{money(value)}</span>
                    </div>
                    <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-emerald-600" style={{width: (report.monthlySavings ? Math.min(100, value / report.monthlySavings * 100) : 0) + "%"}}/>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-5 text-sm text-slate-600">Hypothetical Meterline committed capacity (20% extra discount): <strong>{money(report.withCommitment)}/mo</strong>. Contract terms are assumed for the assignment.</p>
              {report.monthlySavings < 50 && <p className="mt-3 text-sm font-medium text-slate-700">Your estimated savings are under $50/month. A migration may not justify the effort.</p>}
              {report.monthlySavings > 1000 && <p className="mt-3 text-sm font-medium text-emerald-800">Your estimated savings exceed $1,000/month. Meterline committed capacity may be worth evaluating.</p>}
            </div>
            <div className="mt-7 space-y-5">
              {report.lines.map(line => (
                <article key={line.workload.id} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                  <div className="flex flex-wrap justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold">{line.workload.name}</h3>
                      <p className="text-sm text-slate-600">{line.currentModel.name} · {money(line.currentCost)} / mo</p>
                    </div>
                    <p className="font-semibold text-emerald-800">{money(line.monthlySavings)} saved / mo</p>
                  </div>
                  <p className="mt-4 text-sm">{line.reason}</p>
                  <h4 className="mt-5 text-sm font-semibold">Top eligible model options</h4>
                  {!line.alternatives.length && <p className="mt-2 text-sm text-slate-600">No eligible alternatives found for the selected requirements.</p>}
                  <div className="mt-3 grid gap-3 md:grid-cols-3">
                    {line.alternatives.map(alt => <div key={alt.model.id} className="rounded-xl border border-slate-200 p-3">
                      <p className="font-medium">{alt.model.name}</p>
                      <p className="mt-1 text-sm text-slate-600">{alt.model.provider} · {tierLabel(alt.tier)}</p>
                      <p className="mt-2 text-lg font-semibold">{money(alt.monthlyCost)}/mo</p>
                      <p className="mt-1 text-xs text-slate-600">{alt.model.reason}</p>
                      <a href={alt.model.pricingSource} target="_blank" rel="noreferrer"
                        className="mt-2 inline-block text-xs font-medium text-emerald-800 underline">Official pricing</a>
                    </div>)}
                  </div>
                  <ul className="mt-4 list-disc space-y-1 pl-5 text-xs text-slate-600">
                    {line.warnings.map(warning => <li key={warning}>{warning}</li>)}
                  </ul>
                </article>
              ))}
            </div>
            <p className="mt-5 text-xs text-slate-500">Estimates use task-specific quality tiers and published API token pricing. Real-world output length, cache hits, availability and performance vary. Benchmark before migrating.</p>
            <ReportActions workloads={report.lines.map(line => line.workload)} savings={report.monthlySavings} />
          </section>
        )}
      </div>
    </main>
  );
}
