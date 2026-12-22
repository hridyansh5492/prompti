import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sendReportEmail } from "./email";
import { reserveEmailDelivery } from "./leads";

vi.mock("server-only", () => ({}));
vi.mock("./leads", () => ({ reserveEmailDelivery: vi.fn() }));

const url = "https://example.com/report/123";
const fakeFetch = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("RESEND_API_KEY", "test-only");
  vi.stubEnv("EMAIL_FROM", "Prompti <onboarding@resend.dev>");
  vi.stubEnv("EMAIL_TEST_RECIPIENT", "owner@example.com");
  vi.stubGlobal("fetch", fakeFetch);
  vi.mocked(reserveEmailDelivery).mockResolvedValue(true);
  fakeFetch.mockResolvedValue(new Response(JSON.stringify({ id: "test-email" }), { status: 200 }));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Transactional email safeguards", () => {
  it("skips delivery without a configured key", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    expect((await sendReportEmail("owner@example.com", url, "lead-1")).status).toBe("skipped");
    expect(fakeFetch).not.toHaveBeenCalled();
  });
  it("does not attempt sandbox delivery to another recipient", async () => {
    expect((await sendReportEmail("other@example.com", url, "lead-1")).status).toBe("skipped");
    expect(fakeFetch).not.toHaveBeenCalled();
    expect(reserveEmailDelivery).not.toHaveBeenCalled();
  });
  it("does not send when the email reservation is denied", async () => {
    vi.mocked(reserveEmailDelivery).mockResolvedValue(false);
    expect((await sendReportEmail("owner@example.com", url, "lead-1")).status).toBe("skipped");
    expect(fakeFetch).not.toHaveBeenCalled();
  });
  it("reserves before sending exactly once and uses an idempotency key", async () => {
    expect((await sendReportEmail("owner@example.com", url, "lead-1")).status).toBe("accepted");
    expect(fakeFetch).toHaveBeenCalledTimes(1);
    expect(fakeFetch.mock.calls[0][1]?.headers).toMatchObject({ "Idempotency-Key": "prompti-report-lead-1" });
    expect(vi.mocked(reserveEmailDelivery).mock.invocationCallOrder[0]).toBeLessThan(fakeFetch.mock.invocationCallOrder[0]);
  });
  it("does not retry a failed provider request", async () => {
    fakeFetch.mockResolvedValue(new Response(null, { status: 403 }));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      expect((await sendReportEmail("owner@example.com", url, "lead-1")).status).toBe("failed");
      expect(fakeFetch).toHaveBeenCalledTimes(1);
    } finally { log.mockRestore(); }
  });
});
