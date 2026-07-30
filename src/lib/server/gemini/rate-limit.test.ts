import { describe, expect, it } from 'vitest';
import { allowRate, resetRateLimits } from './rate-limit';

describe('allowRate', () => {
	it('allows up to limit then blocks within window', () => {
		resetRateLimits();
		expect(allowRate('u1', 2, 60_000, 1000)).toBe(true);
		expect(allowRate('u1', 2, 60_000, 1001)).toBe(true);
		expect(allowRate('u1', 2, 60_000, 1002)).toBe(false);
		expect(allowRate('u1', 2, 60_000, 61_001)).toBe(true);
	});
});
