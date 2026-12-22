import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";
import { checkRateLimit } from "../../../lib/server/guards";
import { getSavedReport, publicReportUrl } from "../../../lib/server/saved-reports";
import { saveLead, recordDelivery } from "../../../lib/server/leads";
import { sendReportEmail } from "../../../lib/server/email";
import { buildPublicSnapshot } from "../../../lib/reports/snapshot";
import { DEFAULT_WORKLOAD } from "../../../lib/engine/workload";

vi.mock("server-only", () => ({}));
vi.mock("../../../lib/server/guards", () => ({ checkRateLimit: vi.fn() }));
vi.mock("../../../lib/server/saved-reports", () => ({ getSavedReport: vi.fn(), publicReportUrl: vi.fn() }));
vi.mock("../../../lib/server/leads", () => ({ saveLead: vi.fn(), recordDelivery: vi.fn() }));
vi.mock("../../../lib/server/email", () => ({ sendReportEmail: vi.fn() }));

const id = "9ba91ced-0ced-4ca7-bd57-1e548895e7cf";
const url = "https://example.com/report/" + id;
const body = { reportId: id, email: "test@example.com", purpose: "report", consent: true };
const request = (input: unknown) => new Request("http://localhost/api/leads", {
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input),
});

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(checkRateLimit).mockResolvedValue(true);
  vi.mocked(getSavedReport).mockResolvedValue(buildPublicSnapshot([DEFAULT_WORKLOAD]));
  vi.mocked(publicReportUrl).mockReturnValue(url);
  vi.mocked(saveLead).mockResolvedValue(id);
  vi.mocked(recordDelivery).mockResolvedValue(undefined);
  vi.mocked(sendReportEmail).mockResolvedValue({ status: "accepted", message: "Email accepted for delivery." });
});

describe("Lead API", () => {
  it("persists contact before attempting email", async () => {
    const response = await POST(request(body));
    expect(response.status).toBe(201);
    expect((await response.json()).emailStatus).toBe("accepted");
    expect(vi.mocked(saveLead).mock.invocationCallOrder[0]).toBeLessThan(vi.mocked(sendReportEmail).mock.invocationCallOrder[0]);
  });
  it("does not duplicate mail for an already saved contact", async () => {
    vi.mocked(saveLead).mockResolvedValue(null);
    expect((await POST(request(body))).status).toBe(200);
    expect(sendReportEmail).not.toHaveBeenCalled();
  });
  it("blocks a rate-limited request", async () => {
    vi.mocked(checkRateLimit).mockResolvedValue(false);
    expect((await POST(request(body))).status).toBe(429);
    expect(saveLead).not.toHaveBeenCalled();
  });
  it("rejects an invalid report and invalid contact data", async () => {
    vi.mocked(getSavedReport).mockResolvedValue(null);
    expect((await POST(request(body))).status).toBe(404);
    expect((await POST(request({ ...body, email: "bad" }))).status).toBe(400);
    expect(saveLead).not.toHaveBeenCalled();
  });
  it("returns the public link when email failed", async () => {
    vi.mocked(sendReportEmail).mockResolvedValue({ status: "failed", message: "Report saved; email failed." });
    const response = await POST(request(body));
    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({ emailStatus: "failed", url });
    expect(recordDelivery).toHaveBeenCalledWith(id, "failed");
  });
});
