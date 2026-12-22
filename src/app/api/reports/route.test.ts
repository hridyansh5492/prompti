import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";
import { DEFAULT_WORKLOAD } from "../../../lib/engine/workload";
import { checkRateLimit } from "../../../lib/server/guards";
import { savePublicReport, publicReportUrl } from "../../../lib/server/saved-reports";

vi.mock("server-only", () => ({}));
vi.mock("../../../lib/server/guards", () => ({ checkRateLimit: vi.fn() }));
vi.mock("../../../lib/server/saved-reports", () => ({ savePublicReport: vi.fn(), publicReportUrl: vi.fn() }));

const id = "9ba91ced-0ced-4ca7-bd57-1e548895e7cf";
const request = (input: unknown) => new Request("http://localhost/api/reports", {
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input),
});

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(checkRateLimit).mockResolvedValue(true);
  vi.mocked(savePublicReport).mockResolvedValue(id);
  vi.mocked(publicReportUrl).mockReturnValue("https://example.com/report/" + id);
});

describe("Public report API", () => {
  it("persists a sanitised deterministic snapshot and returns a URL", async () => {
    const response = await POST(request({ workloads: [{ ...DEFAULT_WORKLOAD, name: "Private name" }] }));
    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({ id, url: "https://example.com/report/" + id });
    expect(vi.mocked(savePublicReport).mock.calls[0][0].lines[0].workload.name).toBe("Workload 1");
  });
  it("rejects forged costs and oversized inputs", async () => {
    expect((await POST(request({ workloads: [DEFAULT_WORKLOAD], monthlySavings: 500 }))).status).toBe(400);
    expect((await POST(request({ workloads: "x".repeat(70_000) }))).status).toBe(400);
    expect(savePublicReport).not.toHaveBeenCalled();
  });
  it("does not write if rate limited", async () => {
    vi.mocked(checkRateLimit).mockResolvedValue(false);
    expect((await POST(request({ workloads: [DEFAULT_WORKLOAD] }))).status).toBe(429);
    expect(savePublicReport).not.toHaveBeenCalled();
  });
});
