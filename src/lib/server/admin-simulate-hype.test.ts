import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';

const { startSessionForChannel } = vi.hoisted(() => ({
	startSessionForChannel: vi.fn(async () => 'session-1')
}));

vi.mock('$lib/server/kick/provision', () => ({ startSessionForChannel }));

import { scoreForHypeState, simulateHypeForUser } from './admin-simulate-hype';

const AUTH_USER_ID = '0f7861b0-0f83-4ff0-b4d7-39dcc6d755c9';

function createAdmin(hasChannel: boolean): SupabaseClient<Database> {
	return {
		from(table: string) {
			if (table === 'channels') {
				return {
					select: () => ({
						eq: () => ({
							maybeSingle: () =>
								Promise.resolve({
									data: hasChannel ? { kick_channel_id: '42' } : null,
									error: null
								})
						})
					}),
					upsert: () => Promise.resolve({ error: null })
				};
			}
			if (table === 'hype_states') {
				return { upsert: () => Promise.resolve({ error: null }) };
			}
			if (table === 'hype_scores') {
				return { insert: () => Promise.resolve({ error: null }) };
			}
			throw new Error(`unexpected table ${table}`);
		}
	} as unknown as SupabaseClient<Database>;
}

describe('scoreForHypeState', () => {
	it('maps pet states to representative scores', () => {
		expect(scoreForHypeState('idle')).toBe(0);
		expect(scoreForHypeState('hyped')).toBeGreaterThan(scoreForHypeState('active'));
	});
});

describe('simulateHypeForUser', () => {
	it('upserts hype state for hackathon streamer without channel', async () => {
		const result = await simulateHypeForUser(createAdmin(false), {
			authUserId: AUTH_USER_ID,
			username: 'Nick',
			state: 'hyped'
		});

		expect(result).toMatchObject({ ok: true, state: 'hyped', channelBootstrapped: true });
		expect(startSessionForChannel).toHaveBeenCalled();
	});
});
