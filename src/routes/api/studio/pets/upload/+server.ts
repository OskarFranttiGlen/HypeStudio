import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import {
	applyPetUpload,
	HYPE_STATES,
	type HypeState
} from '$lib/components/dashboard/studio-config';
import { PetStorageError, uploadPetSprite } from '$lib/server/pet-storage';
import { resolveStudioConfig, updatePetForState } from '$lib/server/studio-settings';

/** Multipart form: `state` (idle|active|hyped|feral) + `file` (image ≤2MB). */
export const POST: RequestHandler = async ({ locals, request }) => {
	const {
		data: { user }
	} = await locals.supabase.auth.getUser();
	if (!user) throw error(401, 'Unauthorized');

	let formData: FormData;
	try {
		formData = await request.formData();
	} catch {
		throw error(400, 'Expected multipart form data');
	}

	const stateRaw = formData.get('state');
	if (typeof stateRaw !== 'string' || !HYPE_STATES.includes(stateRaw as HypeState)) {
		throw error(400, 'Invalid state');
	}
	const state = stateRaw as HypeState;

	const fileValue = formData.get('file');
	if (!(fileValue instanceof File)) throw error(400, 'Missing file');

	const bytes = new Uint8Array(await fileValue.arrayBuffer());
	const mime = fileValue.type || 'application/octet-stream';

	let uploaded: { publicUrl: string; path: string };
	try {
		uploaded = await uploadPetSprite(locals.supabase, user.id, state, bytes, mime);
	} catch (err) {
		const message = err instanceof PetStorageError ? err.message : 'Upload failed';
		throw error(400, message);
	}

	const config = await resolveStudioConfig(locals.supabase, user.id);
	const pet = applyPetUpload(config.levels[state].pet, uploaded.publicUrl, fileValue.name);
	await updatePetForState(locals.supabase, user.id, state, pet);

	return json({ ok: true, pet, publicUrl: uploaded.publicUrl });
};
