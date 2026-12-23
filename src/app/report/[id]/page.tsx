import { cache, Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getSavedReport,
  publicReportUrl,
} from "@/lib/server/saved-reports";
import { TASKS } from "@/lib/pricing/catalog";
import { QUALITY_REQUIREMENTS } from "@/lib/engine/workload";

const readReport = cache(getSavedReport);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const report = await readReport(id);

  if (!report) {
    return {
      title: "Report not found | Prompti",
      robots: { index: false, follow: false },
    };
  }

  const url = publicReportUrl(id);
  const image = new URL(`/api/og/${id}`, url).toString();

  const title =
    `${money(report.annualSavings)} in potential annual savings | Prompti`;

  const description =
    "Discover estimated LLM cost savings with this Prompti report.";

  return {
    title,
    description,
    robots: { index: false, follow: false },

    openGraph: {
      title,
      description,
      url,
      type: "website",
      siteName: "Prompti",
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: "Prompti estimated annual LLM cost savings",
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

const money = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(value);
const number = (value: number) => value.toLocaleString("en-US");
const tier = (value: number) => ["Not recommended", "Basic", "Capable", "Frontier"][value];

async function ReportContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await readReport(id);
  if (!report) notFound();

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-6">
        <Link href="/" className="text-2xl font-bold">prompti<span className="text-emerald-700">.</span></Link>
        <Link href="/analyze" className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white">Analyse your workload</Link>
      </header>
      <div className="mx-auto max-w-6xl px-5 pb-14">
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">LLM cost report</h1>
        <p className="mt-3 text-sm text-slate-600">Public, unlisted snapshot · Prices checked {report.pricingDate} · USD</p>
        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          {[
            ["Current monthly spend", report.currentCost],
            ["Optimised monthly spend", report.optimisedCost],
            ["Potential annual savings", report.annualSavings],
          ].map(([label, value], index) => (
            <article key={label} className={"rounded-2xl border p-5 " + (index === 2 ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-white")}>
              <p className="text-sm text-slate-600">{label}</p>
              <p className="mt-2 break-all text-2xl font-bold tabular-nums">{money(Number(value))}</p>
            </article>
          ))}
        </div>
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold">Monthly savings by strategy</h2>
          <div className="mt-4 space-y-4">
            {Object.entries(report.savings).map(([label, amount]) => (
              <div key={label}>
                <div className="mb-1 flex justify-between gap-3 text-sm"><span className="capitalize">{label}</span><span>{money(amount)}</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                  <div className="h-full rounded-full bg-emerald-600" style={{ width: (report.monthlySavings ? Math.min(100, amount / report.monthlySavings * 100) : 0) + "%" }} />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-5 text-sm text-slate-600">Hypothetical Meterline commitment: {money(report.withCommitment)}/month after the separate assumed 20% discount.</p>
        </section>
        <section className="mt-7 space-y-4" aria-label="Workload breakdown">
          {report.lines.map(line => (
            <article key={line.workload.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap justify-between gap-2">
                <h2 className="text-lg font-semibold">{line.workload.name}</h2>
                <p className="font-semibold text-emerald-800">{money(line.monthlySavings)} saved/mo</p>
              </div>
              <p className="mt-1 text-sm text-slate-600">{line.provider} · {line.model} · {TASKS[line.workload.task]}</p>
              <p className="mt-3 text-sm">{number(line.workload.requestsPerMonth)} requests/month · {number(line.workload.inputTokens)} input and {number(line.workload.outputTokens)} output tokens/request</p>
              <p className="mt-2 text-sm text-slate-600">{QUALITY_REQUIREMENTS[line.workload.quality]} · {line.workload.repeatedPrefixPercent}% repeated prefix · {line.workload.batchPercent}% batch eligible</p>
              <p className="mt-3 text-sm font-semibold">{money(line.currentCost)}/mo → {money(line.optimisedCost)}/mo</p>
              <p className="mt-2 text-sm">{line.reason}</p>
              <h3 className="mt-5 text-sm font-semibold">Top eligible alternatives</h3>
              {line.alternatives.length ? (
                <div className="mt-3 grid gap-3 md:grid-cols-3">
                  {line.alternatives.map(alt => (
                    <div key={alt.provider + ":" + alt.model} className="rounded-xl border border-slate-200 p-3">
                      <p className="font-medium">{alt.model}</p>
                      <p className="mt-1 text-sm text-slate-600">{alt.provider} · {tier(alt.tier)}</p>
                      <p className="mt-2 font-semibold">{money(alt.monthlyCost)}/mo</p>
                      <p className="mt-1 text-xs text-slate-600">{alt.tradeOff}</p>
                    </div>
                  ))}
                </div>
              ) : <p className="mt-2 text-sm text-slate-600">No eligible alternatives found.</p>}
              <ul className="mt-4 list-disc space-y-1 pl-5 text-xs text-slate-600">
                {line.warnings.map(warning => <li key={warning}>{warning}</li>)}
              </ul>
            </article>
          ))}
        </section>
        <p className="mt-6 text-sm text-slate-600">These estimates were saved with the report and are not updated when prices change. Contact details and original workload names are excluded. Benchmark on your own tasks before changing models.</p>
        <Link href="/analyze" className="mt-5 inline-block rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white">Create your own report</Link>
      </div>
    </main>
  );
}

export default function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<main className="p-6">Loading report…</main>}>
    <ReportContent params={params} />
  </Suspense>;
}
