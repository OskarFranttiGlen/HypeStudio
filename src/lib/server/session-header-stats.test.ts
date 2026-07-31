import { describe, expect, it, vi } from 'vitest';
import { loadSessionMessageCount } from './session-header-stats';

function mockSupabase(count: number | null) {
	return {
		from: vi.fn(() => ({
			select: vi.fn(() => ({
				eq: vi.fn(async () => ({ count, error: null }))
			}))
		}))
	};
}

describe('loadSessionMessageCount', () => {
	it('returns null when there is no session', async () => {
		await expect(loadSessionMessageCount(mockSupabase(12) as never, null)).resolves.toBe(null);
	});

	it('returns compact message count for a session', async () => {
		await expect(loadSessionMessageCount(mockSupabase(142) as never, 'sess-1')).resolves.toBe(
			'142'
		);
	});
});
