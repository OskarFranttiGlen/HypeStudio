import { describe, expect, it } from 'vitest';
import { payloadFromDefaults } from '$lib/components/dashboard/hype-config-persist';
import { loadHypeConfigPayload, upsertHypeConfigForSession } from './hype-config';

describe('server hype-config', () => {
	it('loadHypeConfigPayload returns null when row missing', async () => {
		const supabase = {
			from: () => ({
				select: () => ({
					eq: () => ({
						maybeSingle: () => Promise.resolve({ data: null })
					})
				})
			})
		};

		await expect(loadHypeConfigPayload(supabase as never, 'missing')).resolves.toBeNull();
	});

	it('upsertHypeConfigForSession writes mapped row', async () => {
		let upserted: unknown;
		const supabase = {
			from: () => ({
				upsert: (row: unknown) => {
					upserted = row;
					return Promise.resolve({ error: null });
				}
			})
		};

		const payload = payloadFromDefaults();
		payload.windowSeconds = 50;
		payload.thresholds.active = 22;

		await upsertHypeConfigForSession(supabase as never, 'session-1', payload);

		expect(upserted).toEqual({
			session_id: 'session-1',
			window_seconds: 50,
			t1: 22,
			t2: payload.thresholds.hyped,
			t3: payload.thresholds.feral,
			caption_enabled: false
		});
	});
});
