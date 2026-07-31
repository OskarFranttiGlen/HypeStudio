import { describe, expect, it } from 'vitest';
import { HACKATHON_STREAMERS, mergeAdminTargets } from './admin-hackathon-targets';

describe('admin hackathon targets', () => {
	it('always includes demo streamers', () => {
		expect(HACKATHON_STREAMERS.length).toBeGreaterThanOrEqual(2);
		expect(HACKATHON_STREAMERS.some((t) => t.username.includes('Nick'))).toBe(true);
	});

	it('merges db targets without dropping hackathon defaults', () => {
		const merged = mergeAdminTargets([
			{
				authUserId: HACKATHON_STREAMERS[0]!.authUserId,
				username: 'nick-live',
				channelId: '42',
				activeSessionId: 'sess-1'
			}
		]);
		expect(merged.find((t) => t.authUserId === HACKATHON_STREAMERS[0]!.authUserId)).toMatchObject({
			username: 'nick-live',
			activeSessionId: 'sess-1'
		});
		expect(merged.length).toBe(HACKATHON_STREAMERS.length);
	});
});
