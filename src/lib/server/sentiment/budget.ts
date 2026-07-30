export const GEMINI_INPUT_USD_PER_MILLION = 0.075;
export const GEMINI_OUTPUT_USD_PER_MILLION = 0.3;

export function estimateTokenCostUsd(inputTokens: number, outputTokens: number): number {
	return (
		(inputTokens / 1_000_000) * GEMINI_INPUT_USD_PER_MILLION +
		(outputTokens / 1_000_000) * GEMINI_OUTPUT_USD_PER_MILLION
	);
}

export function isOverCircuitBreaker(spentUsd: number, circuitBreakerUsd: number): boolean {
	return spentUsd >= circuitBreakerUsd;
}

export function startOfUtcDay(now: Date): string {
	return new Date(
		Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
	).toISOString();
}
