import { describe, expect, it, vi } from 'vitest';
import { createDefaultConfig } from '$lib/components/dashboard/studio-config';
import { serializeStudioConfig } from '$lib/server/studio-settings';
import { DELETE } from './+server';

describe('DELETE /api/studio/pets/[state]', () => {
	it('clears custom pet and removes storage objects', async () => {
		const remove = vi.fn().mockResolvedValue({ error: null });
		const upsert = vi.fn().mockResolvedValue({ error: null });
		const stored = createDefaultConfig();
		stored.levels.idle.pet = {
			mode: 'custom',
			defaultSrc: '/pets/idle.webp',
			customSrc: 'https://cdn.example/idle.png',
			customName: 'mine.png'
		};

		const supabase = {
			auth: { getUser: () => Promise.resolve({ data: { user: { id: 'user-1' } } }) },
			storage: { from: () => ({ remove }) },
			from: () => ({
				select: () => ({
					eq: () => ({
						maybeSingle: () => Promise.resolve({ data: { config: serializeStudioConfig(stored) } })
					})
				}),
				upsert
			})
		};

		const response = await DELETE({
			locals: { supabase },
			params: { state: 'idle' }
		} as never);

		expect(response.status).toBe(200);
		const body = await response.json();
		expect(body.ok).toBe(true);
		expect(body.pet.mode).toBe('default');
		expect(remove).toHaveBeenCalled();
		expect(upsert).toHaveBeenCalled();
	});
});
