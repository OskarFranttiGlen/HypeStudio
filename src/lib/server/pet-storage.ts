import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';
import type { HypeState } from '$lib/components/dashboard/studio-config';

const PET_SPRITE_BUCKET = 'pet-sprites';
const MAX_PET_BYTES = 2_000_000;
const STATE_EXTENSIONS = ['png', 'jpeg', 'webp', 'gif'] as const;

export class PetStorageError extends Error {
	constructor(message: string) {
		super(message);
		this.name = 'PetStorageError';
	}
}

export function mimeToExtension(mime: string): string | null {
	switch (mime) {
		case 'image/png':
			return 'png';
		case 'image/jpeg':
			return 'jpeg';
		case 'image/webp':
			return 'webp';
		case 'image/gif':
			return 'gif';
		default:
			return null;
	}
}

export async function uploadPetSprite(
	supabase: SupabaseClient<Database>,
	userId: string,
	state: HypeState,
	bytes: Uint8Array,
	mime: string
): Promise<{ publicUrl: string; path: string }> {
	if (bytes.byteLength > MAX_PET_BYTES) {
		throw new PetStorageError('Pet sprite must be under 2MB');
	}

	const extension = mimeToExtension(mime);
	if (!extension) throw new PetStorageError('Unsupported image mime type');

	const path = `${userId}/${state}.${extension}`;
	const { error } = await supabase.storage.from(PET_SPRITE_BUCKET).upload(path, bytes, {
		contentType: mime,
		upsert: true
	});
	if (error) throw new PetStorageError(error.message);

	const { data } = supabase.storage.from(PET_SPRITE_BUCKET).getPublicUrl(path);
	if (!data.publicUrl) throw new PetStorageError('Missing public URL');

	return { publicUrl: data.publicUrl, path };
}

export async function deletePetSprite(
	supabase: SupabaseClient<Database>,
	userId: string,
	state: HypeState
): Promise<void> {
	const paths = STATE_EXTENSIONS.map((ext) => `${userId}/${state}.${ext}`);
	const { error } = await supabase.storage.from(PET_SPRITE_BUCKET).remove(paths);
	if (error) throw new PetStorageError(error.message);
}
