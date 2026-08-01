import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';

describe('loadRecentSentiments', () => {
	it('maps suggested_action to suggestedAction', async () => {
		const admin = {
			from: vi.fn(() => ({
				select: vi.fn(() => ({
					eq: vi.fn(() => ({
						order: vi.fn(() => ({
							limit: vi.fn(() =>
								Promise.resolve({
									data: [
										{
											id: 'sum-1',
											summary: 'Chat hyped after raid',
											suggested_action: 'Thank chat for the raid.',
											sentiment: 'hyped',
											topics: ['raid'],
											created_at: '2026-07-31T11:58:00.000Z',
											confidence: 0.84
										}
									]
								})
							)
						}))
					}))
				}))
			}))
		} as unknown as SupabaseClient<Database>;

		const { loadRecentSentiments } = await import('./load');
		const items = await loadRecentSentiments(admin, 'session-1', 5);

		expect(items).toHaveLength(1);
		expect(items[0]?.suggestedAction).toBe('Thank chat for the raid.');
		expect(items[0]?.confidence).toBe(0.84);
	});
});
