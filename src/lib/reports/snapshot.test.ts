import { describe, expect, it } from "vitest";
import { DEFAULT_WORKLOAD } from "../engine/workload";
import { optimiseWorkloads } from "../engine/optimize";
import { buildPublicSnapshot } from "./snapshot";
import { createReportSchema, leadSchema, publicSnapshotSchema } from "./schema";

const reportId = "9ba91ced-0ced-4ca7-bd57-1e548895e7cf";
const lead = { reportId, email: "Tester@Example.com", purpose: "report", consent: true };
describe("Saved public reports and private leads", () => {
  it("recomputes the same totals from valid workloads", () => {
    const snapshot = buildPublicSnapshot([DEFAULT_WORKLOAD]);
    expect(snapshot.annualSavings).toBe(optimiseWorkloads([DEFAULT_WORKLOAD]).annualSavings);
    expect(publicSnapshotSchema.safeParse(snapshot).success).toBe(true);
  });
  it("strips user entered names, IDs and arbitrary extra private data", () => {
    const snapshot = buildPublicSnapshot([{ ...DEFAULT_WORKLOAD, name: "private@example.com", id: "secret-company", email: "another@example.com" } as typeof DEFAULT_WORKLOAD]);
    expect(snapshot.lines[0].workload.name).toBe("Workload 1");
    const serialized = JSON.stringify(snapshot);
    expect(serialized).not.toContain("private@example.com");
    expect(serialized).not.toContain("secret-company");
    expect(serialized).not.toContain("another@example.com");
  });
  it("rejects a client-provided savings figure or additional contact fields", () => {
    expect(createReportSchema.safeParse({ workloads: [DEFAULT_WORKLOAD], annualSavings: 999_999 }).success).toBe(false);
    expect(createReportSchema.safeParse({ workloads: [{ ...DEFAULT_WORKLOAD, company: "Test" }] }).success).toBe(false);
  });
  it("rejects unsupported models and invalid workload inputs", () => {
    expect(createReportSchema.safeParse({ workloads: [{ ...DEFAULT_WORKLOAD, modelId: "unknown" }] }).success).toBe(false);
    expect(createReportSchema.safeParse({ workloads: [{ ...DEFAULT_WORKLOAD, inputTokens: -1 }] }).success).toBe(false);
  });
  it("validates email and normalises it for duplicate detection", () => {
    expect(leadSchema.parse(lead).email).toBe("tester@example.com");
    expect(leadSchema.safeParse({ ...lead, email: "invalid" }).success).toBe(false);
  });
  it("requires explicit consent and a valid report ID", () => {
    expect(leadSchema.safeParse({ ...lead, consent: false }).success).toBe(false);
    expect(leadSchema.safeParse({ ...lead, reportId: "unknown" }).success).toBe(false);
  });
  it("bounds optional contact fields and allowed spend bands", () => {
    expect(leadSchema.safeParse({ ...lead, company: "x".repeat(121) }).success).toBe(false);
    expect(leadSchema.safeParse({ ...lead, spendBand: "invented" }).success).toBe(false);
  });
});
