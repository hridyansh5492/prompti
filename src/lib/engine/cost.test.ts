
import { describe, expect, it } from "vitest";
import { calculateMonthlyCost } from "./cost";

describe("Monthly cost calculation", () => {
    const usage = {
        requestsPerMonth: 100_000,
        inputTokens: 2000,
        outputTokens: 500
    };

    const prices = {
        inputPerMillion: 2,
        outputPerMillion: 8
    };

    it("calculates monthly input and output costs", () => {
        expect(calculateMonthlyCost(usage, prices)).toBeCloseTo(800);
    });

    it("returns zero for zero requests", () => {
        expect(
            calculateMonthlyCost(
                { ...usage, requestsPerMonth: 0 },
                prices
            )
        ).toBe(0);
    });

    it("calculates input-only workloads", () => {
        expect(
            calculateMonthlyCost(
                { ...usage, outputTokens: 0 },
                prices
            )
        ).toBeCloseTo(400);
    });

    it("rejects negative usage values", () => {
        expect(() =>
            calculateMonthlyCost(
                { ...usage, requestsPerMonth: -1 },
                prices
            )
        ).toThrow(RangeError);
    });
});
