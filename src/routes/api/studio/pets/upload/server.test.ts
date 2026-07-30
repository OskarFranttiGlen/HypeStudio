import { describe, expect, it, vi } from 'vitest';
import { POST } from './+server';

describe('POST /api/studio/pets/upload', () => {
	it('uploads file and returns pet with public URL', async () => {
		const upload = vi.fn().mockResolvedValue({ error: null });
		const getPublicUrl = vi.fn().mockReturnValue({
			data: { publicUrl: 'https://cdn.example/user-1/idle.png' }
		});
		const upsert = vi.fn().mockResolvedValue({ error: null });
		const maybeSingle = vi.fn().mockResolvedValue({ data: null });

		const supabase = {
			auth: { getUser: () => Promise.resolve({ data: { user: { id: 'user-1' } } }) },
			storage: { from: () => ({ upload, getPublicUrl }) },
			from: () => ({
				select: () => ({ eq: () => ({ maybeSingle }) }),
				upsert
			})
		};

		const file = new File([new Uint8Array([1, 2, 3])], 'mine.png', { type: 'image/png' });

		const response = await POST({
			locals: { supabase },
			request: {
				formData: async () => {
					const formData = new FormData();
					formData.append('state', 'idle');
					formData.append('file', file);
					return formData;
				}
			}
		} as never);

		expect(response.status).toBe(200);
		const body = await response.json();
		expect(body.ok).toBe(true);
		expect(body.publicUrl).toBe('https://cdn.example/user-1/idle.png');
		expect(body.pet).toEqual(
			expect.objectContaining({
				mode: 'custom',
				customSrc: 'https://cdn.example/user-1/idle.png',
				customName: 'mine.png'
			})
		);
	});
});
