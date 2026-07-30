import { describe, expect, it, vi } from 'vitest';
import { deletePetSprite, mimeToExtension, PetStorageError, uploadPetSprite } from './pet-storage';

function createStorageMock(
	options: {
		uploadError?: { message: string } | null;
		publicUrl?: string;
		removeError?: { message: string } | null;
	} = {}
): {
	supabase: { storage: { from: ReturnType<typeof vi.fn> } };
	upload: ReturnType<typeof vi.fn>;
	remove: ReturnType<typeof vi.fn>;
	getPublicUrl: ReturnType<typeof vi.fn>;
} {
	const upload = vi.fn().mockResolvedValue({ error: options.uploadError ?? null });
	const remove = vi.fn().mockResolvedValue({ error: options.removeError ?? null });
	const getPublicUrl = vi.fn().mockReturnValue({
		data: { publicUrl: options.publicUrl ?? 'https://example.com/pet-sprites/user-1/idle.png' }
	});
	const from = vi.fn().mockReturnValue({ upload, remove, getPublicUrl });
	return {
		supabase: { storage: { from } },
		upload,
		remove,
		getPublicUrl
	};
}

describe('mimeToExtension', () => {
	it('maps allowed image mime types', () => {
		expect(mimeToExtension('image/png')).toBe('png');
		expect(mimeToExtension('image/jpeg')).toBe('jpeg');
		expect(mimeToExtension('image/webp')).toBe('webp');
		expect(mimeToExtension('image/gif')).toBe('gif');
	});

	it('returns null for unsupported mime types', () => {
		expect(mimeToExtension('text/plain')).toBeNull();
	});
});

describe('uploadPetSprite', () => {
	it('uploads with upsert and returns public URL', async () => {
		const { supabase, upload, getPublicUrl } = createStorageMock();
		const bytes = new Uint8Array([1, 2, 3]);

		const result = await uploadPetSprite(supabase as never, 'user-1', 'idle', bytes, 'image/png');

		expect(supabase.storage.from).toHaveBeenCalledWith('pet-sprites');
		expect(upload).toHaveBeenCalledWith('user-1/idle.png', bytes, {
			contentType: 'image/png',
			upsert: true
		});
		expect(getPublicUrl).toHaveBeenCalledWith('user-1/idle.png');
		expect(result).toEqual({
			publicUrl: 'https://example.com/pet-sprites/user-1/idle.png',
			path: 'user-1/idle.png'
		});
	});

	it('rejects unsupported mime types', async () => {
		const { supabase } = createStorageMock();
		await expect(
			uploadPetSprite(supabase as never, 'user-1', 'idle', new Uint8Array([1]), 'text/plain')
		).rejects.toThrow(PetStorageError);
	});

	it('rejects files over 2MB', async () => {
		const { supabase } = createStorageMock();
		const big = new Uint8Array(2_000_001);
		await expect(
			uploadPetSprite(supabase as never, 'user-1', 'idle', big, 'image/png')
		).rejects.toThrow(/2MB/);
	});

	it('surfaces storage upload errors', async () => {
		const { supabase } = createStorageMock({ uploadError: { message: 'denied' } });
		await expect(
			uploadPetSprite(supabase as never, 'user-1', 'idle', new Uint8Array([1]), 'image/png')
		).rejects.toThrow(/denied/);
	});
});

describe('deletePetSprite', () => {
	it('removes all possible state extensions under the user folder', async () => {
		const { supabase, remove } = createStorageMock();
		await deletePetSprite(supabase as never, 'user-1', 'hyped');
		expect(remove).toHaveBeenCalledWith([
			'user-1/hyped.png',
			'user-1/hyped.jpeg',
			'user-1/hyped.webp',
			'user-1/hyped.gif'
		]);
	});
});
