"use client";

import { useState } from "react";
import Link from "next/link";
import type { Workload } from "@/lib/engine/workload";
import { SPEND_BANDS, SPEND_LABELS } from "@/lib/reports/schema";

const control = "mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-emerald-700";
type SavedLink = { id: string; url: string };

export default function ReportActions({ workloads, savings }: { workloads: Workload[]; savings: number }) {
  const [link, setLink] = useState<SavedLink | null>(null);
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [purpose, setPurpose] = useState<"report" | "consultation" | "price_alert">("report");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function ensureLink() {
    if (link) return link;
    const response = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workloads }),
      signal: AbortSignal.timeout(30_000),
    });
    const data = await response.json();
    if (!response.ok || typeof data.id !== "string" || typeof data.url !== "string") {
      throw new Error(typeof data.error === "string" ? data.error : "Unable to save this report.");
    }
    const saved = { id: data.id, url: data.url };
    setLink(saved);
    return saved;
  }

  async function share() {
    setBusy(true);
    setFailed(false);
    setMessage("");
    try {
      await ensureLink();
      setMessage("Your public report link is ready.");
    } catch (error) {
      setFailed(true);
      setMessage(error instanceof Error ? error.message : "Report could not be saved.");
    } finally { setBusy(false); }
  }

  async function submitContact(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!consent) return;
    setBusy(true);
    setFailed(false);
    setMessage("");
    try {
      const saved = await ensureLink();
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId: saved.id, email: email.trim(), company: company.trim(), role: role.trim(),
          spendBand: spendBand || undefined, purpose, consent,
        }),
        signal: AbortSignal.timeout(30_000),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "Contact request could not be saved.");
      setSubmitted(true);
      setMessage(typeof data.message === "string" ? data.message : "Contact request saved.");
    } catch (error) {
      setFailed(true);
      setMessage(error instanceof Error ? error.message : "Unable to save your contact request.");
    } finally { setBusy(false); }
  }

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7" aria-labelledby="share-report-title">
      <h2 id="share-report-title" className="text-xl font-semibold">Save and share your report</h2>
      <p className="mt-2 text-sm text-slate-600">Saving creates an unlisted public URL showing model usage, volumes and estimated savings. Workload names are replaced with generic labels. Your email and company details are never included in the public report.</p>
      <p className="mt-2 text-sm text-slate-600">Do not share sensitive usage figures if you want them to remain private.</p>
      {!link && <button type="button" disabled={busy} onClick={share}
        className="mt-4 rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold disabled:opacity-50">
        {busy ? "Saving…" : "Create shareable report"}
      </button>}
      {link && (
        <div className="mt-4 rounded-lg bg-slate-50 p-3">
          <label className="text-sm font-medium" htmlFor="public-report-link">Shareable link</label>
          <input id="public-report-link" className={control} readOnly value={link.url} onFocus={event => event.target.select()} />
          <div className="mt-3 flex flex-wrap gap-3">
            <Link href={"/report/" + link.id} target="_blank" rel="noreferrer" className="text-sm font-semibold text-emerald-800 underline">Open report</Link>
            <button type="button" onClick={async () => {
              try { await navigator.clipboard.writeText(link.url); setMessage("Report link copied."); setFailed(false); }
              catch { setMessage("Select and copy the link above."); setFailed(false); }
            }} className="text-sm font-semibold text-emerald-800 underline">Copy link</button>
          </div>
        </div>
      )}

      {savings > 1000 && (
        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <h3 className="text-sm font-semibold text-emerald-900">Reduce your bill further with Meterline</h3>
          <p className="mt-1 text-sm text-emerald-900">Your estimated savings exceed $1,000/month. Register interest in discussing committed-use capacity and routing. Meterline is fictional; this demo records interest, not a real meeting.</p>
        </div>
      )}
      {savings < 50 && (
        <div className="mt-5 rounded-xl bg-slate-50 p-4">
          <h3 className="text-sm font-semibold">Tell me when prices drop for my stack</h3>
          <p className="mt-1 text-sm text-slate-600">Your estimated savings are small. Register interest in future price alerts instead of rushing to migrate. This demo records your preference; it does not yet run a recurring alert service.</p>
        </div>
      )}

      <form className="mt-6 border-t border-slate-200 pt-5" onSubmit={submitContact}>
        <h3 className="font-semibold">Email me this report</h3>
        <p className="mt-1 text-sm text-slate-600">Optional. We use your email to send the report and record the contact preference you select.</p>
        <fieldset disabled={busy || submitted} className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">Email address
            <input type="email" required maxLength={254} autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className={control} />
          </label>
          <label className="text-sm font-medium">Company (optional)
            <input maxLength={120} autoComplete="organization" value={company} onChange={e => setCompany(e.target.value)} className={control} />
          </label>
          <label className="text-sm font-medium">Role (optional)
            <input maxLength={100} autoComplete="organization-title" value={role} onChange={e => setRole(e.target.value)} className={control} />
          </label>
          <label className="text-sm font-medium">Monthly LLM spend (optional)
            <select value={spendBand} onChange={e => setSpendBand(e.target.value)} className={control}>
              <option value="">Prefer not to say</option>
              {SPEND_BANDS.map(band => <option key={band} value={band}>{SPEND_LABELS[band]}</option>)}
            </select>
          </label>
          <label className="text-sm font-medium sm:col-span-2">Contact preference
            <select value={purpose} onChange={e => setPurpose(e.target.value as typeof purpose)} className={control}>
              <option value="report">Only email my report</option>
              {savings > 1000 && <option value="consultation">I am interested in a Meterline consultation</option>}
              {savings < 50 && <option value="price_alert">Tell me when prices drop for my stack</option>}
            </select>
          </label>
          <label className="flex items-start gap-2 text-sm text-slate-700 sm:col-span-2">
            <input type="checkbox" className="mt-1 accent-emerald-700" required checked={consent} onChange={e => setConsent(e.target.checked)} />
            I agree to create the public report and receive the requested email or contact.
          </label>
          <div className="sm:col-span-2">
            <button type="submit" disabled={busy || submitted} className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50">
              {submitted ? "Contact saved" : busy ? "Saving…" : "Save and email report"}
            </button>
          </div>
        </fieldset>
      </form>
      {message && <p role={failed ? "alert" : "status"} className={"mt-4 rounded-lg p-3 text-sm " + (failed ? "bg-red-50 text-red-800" : "bg-slate-50 text-slate-800")}>{message}</p>}
    </section>
  );
}
