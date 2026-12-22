import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";
import { checkRateLimit, reserveAiBudget } from "../../../lib/server/guards";
import { extractWorkloads } from "../../../lib/ai/gemini";
import { DEFAULT_WORKLOAD } from "../../../lib/engine/workload";

vi.mock("../../../lib/server/guards", () => ({
  checkRateLimit: vi.fn(),
  reserveAiBudget: vi.fn(),
}));
vi.mock("../../../lib/ai/gemini", () => ({
  extractWorkloads: vi.fn(),
  INTAKE_RESERVATION_MICROUSD: 500_000,
}));

const request = (description = "Monthly support bot on GPT-6.2 Sol") =>
  new Request("http://localhost/api/intake", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ description }),
  });

const { id: _id, ...base } = DEFAULT_WORKLOAD;
void _id;

beforeEach(() => {
  vi.stubEnv("AI_INTAKE_ENABLED", "true");
  vi.stubEnv("GEMINI_API_KEY", "test-only");
  vi.clearAllMocks();
  vi.mocked(checkRateLimit).mockResolvedValue(true);
  vi.mocked(reserveAiBudget).mockResolvedValue(true);
  vi.mocked(extractWorkloads).mockResolvedValue({ workloads: [{ ...base, inferredFields: [] }] });
});
afterEach(() => vi.unstubAllEnvs());

describe("AI intake endpoint safeguards", () => {
  it("does not call provider when AI is disabled", async () => {
    vi.stubEnv("AI_INTAKE_ENABLED", "false");
    expect((await POST(request())).status).toBe(503);
    expect(extractWorkloads).not.toHaveBeenCalled();
  });
  it("rejects an oversized description before spending", async () => {
    expect((await POST(request("x".repeat(3001)))).status).toBe(400);
    expect(reserveAiBudget).not.toHaveBeenCalled();
    expect(extractWorkloads).not.toHaveBeenCalled();
  });
  it("blocks an exhausted IP rate limit without reserving", async () => {
    vi.mocked(checkRateLimit).mockResolvedValue(false);
    expect((await POST(request())).status).toBe(429);
    expect(reserveAiBudget).not.toHaveBeenCalled();
    expect(extractWorkloads).not.toHaveBeenCalled();
  });
  it("blocks an exhausted daily budget", async () => {
    vi.mocked(reserveAiBudget).mockResolvedValue(false);
    expect((await POST(request())).status).toBe(429);
    expect(extractWorkloads).not.toHaveBeenCalled();
  });
  it("fails closed if a safeguard is unavailable", async () => {
    vi.mocked(checkRateLimit).mockRejectedValue(new Error("DB offline"));
    expect((await POST(request())).status).toBe(503);
    expect(extractWorkloads).not.toHaveBeenCalled();
  });
  it("returns validated workloads after reserving the worst-case cost", async () => {
    expect((await POST(request())).status).toBe(200);
    expect(reserveAiBudget).toHaveBeenCalledWith(500_000);
    expect(extractWorkloads).toHaveBeenCalledTimes(1);
    expect(vi.mocked(reserveAiBudget).mock.invocationCallOrder[0])
      .toBeLessThan(vi.mocked(extractWorkloads).mock.invocationCallOrder[0]);
  });
  it("returns manual fallback without retry if the provider fails", async () => {
    vi.mocked(extractWorkloads).mockRejectedValue(new Error("Invalid response"));
    expect((await POST(request())).status).toBe(503);
    expect(extractWorkloads).toHaveBeenCalledTimes(1);
  });
});
