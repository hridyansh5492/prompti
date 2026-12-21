
"use client";

import { useState } from "react";
import { calculateMonthlyCost } from "@/lib/engine/cost";
import Link from "next/link";

export default function Home() {
  const [requests, setRequests] = useState(100000);
  const [input, setInput] = useState(2000);
  const [output, setOutput] = useState(500);
  const [inputPrice, setInputPrice] = useState(2);
  const [outputPrice, setOutputPrice] = useState(8);

  const values = [
    requests, input, output, inputPrice, outputPrice
  ];

  const valid = values.every(
    v => Number.isFinite(v) && v >= 0
  );

  const monthly = valid
    ? calculateMonthlyCost(
        {
          requestsPerMonth: requests,
          inputTokens: input,
          outputTokens: output
        },
        {
          inputPerMillion: inputPrice,
          outputPerMillion: outputPrice
        }
      )
    : 0;

  const currency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD"
    }).format(value);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">

      <nav className="mx-auto flex max-w-6xl items-center
        justify-between px-6 py-6">
        <span className="text-2xl font-bold tracking-tight">
          prompti<span className="text-emerald-600">.</span>
        </span>

        <Link
          href="/analyze"
          className="rounded-lg bg-emerald-600 px-5 py-2.5
          text-sm font-semibold text-white transition
          hover:bg-emerald-700">
            Analyze My Workloads
        </Link>
      </nav>

      <section className="mx-auto max-w-4xl px-6 py-20
        text-center">

        <h1 className="text-5xl font-bold tracking-tight
          md:text-7xl">
          Make every token
          <span className="block text-emerald-600">
            count.
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg
          text-slate-600">
          Understand your LLM expenses and discover
          smarter ways to optimise your AI workloads.
        </p>

        <a href="#calculator"
          className="mt-8 inline-block rounded-xl
          bg-slate-900 px-7 py-4 font-medium text-white
          hover:bg-slate-700">
          Calculate my costs
        </a>
      </section>

      <section id="calculator"
        className="mx-auto max-w-5xl px-6 pb-20">

        <div className="grid gap-8 rounded-2xl
          border border-slate-200 bg-white p-6
          shadow-sm md:grid-cols-2 md:p-10">

          <div className="space-y-5">
            <h2 className="text-xl font-semibold">
              Your workload
            </h2>

            {[
              ["Monthly requests", requests, setRequests],
              ["Input tokens per request", input, setInput],
              ["Output tokens per request", output, setOutput],
              ["Input price per million ($)", inputPrice, setInputPrice],
              ["Output price per million ($)", outputPrice, setOutputPrice]
            ].map(([label, value, setter]) => (
              <label key={String(label)}
                className="block text-sm font-medium">

                {String(label)}

                <input
                  type="number"
                  min="0"
                  step="any"
                  value={Number(value)}
                  onChange={e =>
                    (setter as (v: number) => void)(
                      Number(e.target.value)
                    )
                  }
                  className="mt-2 w-full rounded-lg
                    border border-slate-300 px-4 py-3
                    focus:outline-2 focus:outline-emerald-600"
                />
              </label>
            ))}
          </div>

          <div className="flex flex-col justify-center
            rounded-xl bg-slate-50 p-6"
            aria-live="polite">

            <p className="text-slate-600">
              Estimated monthly cost
            </p>

            <p className="mt-2 text-4xl font-bold">
              {valid ? currency(monthly) : "Invalid input"}
            </p>

            <hr className="my-6 border-slate-200" />

            <p className="text-slate-600">
              Estimated annual cost
            </p>

            <p className="mt-2 text-3xl font-bold">
              {valid ? currency(monthly * 12) : "—"}
            </p>

            <p className="mt-6 text-sm text-slate-500">
              Initial calculator with illustrative token
              prices. Model-specific recommendations
              will be added next.
            </p>
          </div>

        </div>
      </section>

      <footer className="border-t border-slate-200
        py-6 text-center text-sm text-slate-500">
        Prompti · Make every token count.
      </footer>

    </main>
  );
}
