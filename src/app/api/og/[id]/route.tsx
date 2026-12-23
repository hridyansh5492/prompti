import { ImageResponse } from "next/og";
import { getSavedReport } from "@/lib/server/saved-reports";

const money = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: value >= 1000000 ? "compact" : "standard",
    maximumFractionDigits: 2,
  }).format(value);

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const report = await getSavedReport(id);

    if (!report) {
      return new Response("Report not found", { status: 404 });
    }

    return new ImageResponse(
      (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: "100%",
            height: "100%",
            background: "#0f172a",
            color: "#f8fafc",
            padding: "56px",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 48,
              fontWeight: 700,
            }}
          >
            prompti<span style={{ color: "#34d399" }}>.</span>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div style={{ fontSize: 32, color: "#cbd5e1" }}>
              Potential annual savings
            </div>

            <div
              style={{
                fontSize: 100,
                fontWeight: 700,
                color: "#34d399",
              }}
            >
              {money(report.annualSavings)}
            </div>
          </div>

          <div style={{ display: "flex", gap: 24 }}>
            {[
              ["Current monthly cost", report.currentCost],
              ["Optimized monthly cost", report.optimisedCost],
            ].map(([label, value]) => (
              <div
                key={String(label)}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  background: "#1e293b",
                  borderRadius: 16,
                  padding: 24,
                  flex: 1,
                }}
              >
                <div style={{ fontSize: 24, color: "#cbd5e1" }}>
                  {label}
                </div>

                <div style={{ fontSize: 44, fontWeight: 700 }}>
                  {money(Number(value))}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 22,
              color: "#94a3b8",
            }}
          >
            <span>Make every token count.</span>
            <span>Estimated savings · USD</span>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
        headers: {
          "Cache-Control": "public, max-age=3600",
        },
      }
    );
  } catch {
    return new Response("Preview unavailable", { status: 503 });
  }
}