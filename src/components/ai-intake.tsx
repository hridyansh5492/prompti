"use client";

import { useState } from "react";
import {
  FIELD_LABELS, MAX_DESCRIPTION_LENGTH, intakeResponseSchema, type IntakeLine,
} from "@/lib/ai/schema";
import { getModel, TASKS } from "@/lib/pricing/catalog";
import { QUALITY_REQUIREMENTS } from "@/lib/engine/workload";

export default function AiIntake({ onApply }: { onApply: (lines: IntakeLine[]) => void }) {
  const [description, setDescription] = useState("");
  const [lines, setLines] = useState<IntakeLine[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);

  async function extract() {
    setLoading(true);
    setLines([]);
    setMessage("");
    setFailed(false);
    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
        signal: AbortSignal.timeout(30_000),
      });
      const data: unknown = await response.json();
      if (!response.ok) {
        const serverMessage = typeof data === "object" && data !== null && "error" in data && typeof data.error === "string"
          ? data.error : "AI intake unavailable. Continue manually below.";
        setMessage(serverMessage);
        setFailed(true);
        return;
      }
      const parsed = intakeResponseSchema.safeParse(data);
      if (!parsed.success) throw new Error("Invalid intake output");
      setLines(parsed.data.workloads);
    } catch {
      setFailed(true);
      setMessage("AI intake couldn't complete. You can still enter workloads manually below.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section aria-labelledby="ai-intake-title" className="mb-7 rounded-2xl border border-emerald-200 bg-white p-5 sm:p-7">
      <h2 id="ai-intake-title" className="text-xl font-semibold">Describe your workloads</h2>
      <p className="mt-2 text-sm text-slate-600">AI can draft the fields for you. Review every estimate before calculating.</p>
      <label htmlFor="ai-description" className="mt-4 block text-sm font-medium">Workload description</label>
      <textarea id="ai-description" rows={4} maxLength={MAX_DESCRIPTION_LENGTH} value={description} disabled={loading}
        onChange={event => { setDescription(event.target.value); setLines([]); setMessage(""); setFailed(false); }}
        placeholder="We run a GPT-6.2 Sol support bot for 40k requests a month, with about 2,000 input and 500 output tokens per request..."
        className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3 text-sm focus-visible:outline-2 focus-visible:outline-emerald-700" />
      <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-slate-600">
        <span>Sent to Gemini for extraction. Do not enter personal information or confidential prompts.</span>
        <span>{description.length}/{MAX_DESCRIPTION_LENGTH}</span>
      </div>
      <button type="button" disabled={loading || description.trim().length < 10} onClick={extract}
        className="mt-4 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50">
        {loading ? "Extracting workloads…" : "Extract workloads with AI"}
      </button>
      {message && <p role={failed ? "alert" : "status"} className={"mt-3 text-sm " + (failed ? "text-amber-800" : "text-emerald-800")}>{message}</p>}
      {lines.length > 0 && (
        <div className="mt-5 border-t border-slate-200 pt-5">
          <h3 className="font-semibold">Review extracted fields</h3>
          <p className="mt-1 text-sm text-slate-600">Inferred values are marked as estimates. If the model is inferred, verify that it represents your actual current model.</p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {lines.map((line, index) => {
              const model = getModel(line.modelId);
              const values = {
                name: line.name,
                modelId: model ? `${model.name} (${model.provider})` : line.modelId,
                requestsPerMonth: line.requestsPerMonth.toLocaleString("en-US"),
                inputTokens: line.inputTokens.toLocaleString("en-US"),
                outputTokens: line.outputTokens.toLocaleString("en-US"),
                task: TASKS[line.task],
                quality: QUALITY_REQUIREMENTS[line.quality],
                repeatedPrefixPercent: `${line.repeatedPrefixPercent}%`,
                batchPercent: `${line.batchPercent}%`,
              };
              return (
                <div key={index} className="rounded-xl border border-slate-200 p-4">
                  <dl className="space-y-2 text-sm">
                    {(Object.keys(values) as (keyof typeof values)[]).map(field => (
                      <div key={field} className="flex flex-wrap justify-between gap-2">
                        <dt className="text-slate-600">{FIELD_LABELS[field]}</dt>
                        <dd className="text-right font-medium">{values[field]}
                          {line.inferredFields.includes(field) && <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-900">Inferred</span>}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              );
            })}
          </div>
          <button type="button" onClick={() => {
            onApply(lines);
            setLines([]);
            setMessage("Extracted workloads loaded below. Review and edit them, then select Calculate savings.");
            setFailed(false);
          }} className="mt-4 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white">
            Replace manual form with these workloads
          </button>
        </div>
      )}
    </section>
  );
}
