
export interface Usage {
    requestsPerMonth: number;
    inputTokens: number;
    outputTokens: number;
}

export interface TokenPrices {
    inputPerMillion: number;
    outputPerMillion: number;
}

export function calculateMonthlyCost(
    usage: Usage,
    prices: TokenPrices
): number {
    const values = [
        usage.requestsPerMonth,
        usage.inputTokens,
        usage.outputTokens,
        prices.inputPerMillion,
        prices.outputPerMillion
    ];

    if (values.some(value => !Number.isFinite(value) || value < 0)) {
        throw new RangeError("Usage and prices must be non-negative and finite.");
    }

    const inputCost =
        (usage.requestsPerMonth * usage.inputTokens *
            prices.inputPerMillion) / 1_000_000;

    const outputCost =
        (usage.requestsPerMonth * usage.outputTokens *
            prices.outputPerMillion) / 1_000_000;

    return inputCost + outputCost;
}
