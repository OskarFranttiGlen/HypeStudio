/** Simple sliding-window rate limiter for pet generation (per user). */
const hits = new Map<string, number[]>();

export function allowRate(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
	const cutoff = now - windowMs;
	const prior = (hits.get(key) ?? []).filter((t) => t > cutoff);
	if (prior.length >= limit) {
		hits.set(key, prior);
		return false;
	}
	prior.push(now);
	hits.set(key, prior);
	return true;
}

export function resetRateLimits(): void {
	hits.clear();
}
