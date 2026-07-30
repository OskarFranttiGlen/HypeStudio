import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { HYPE_STATES, type HypeState } from '$lib/components/dashboard/studio-config';
import { deletePetSprite } from '$lib/server/pet-storage';
import { clearPetForState } from '$lib/server/studio-settings';

export const DELETE: RequestHandler = async ({ locals, params }) => {
	const {
		data: { user }
	} = await locals.supabase.auth.getUser();
	if (!user) throw error(401, 'Unauthorized');

	const stateRaw = params.state;
	if (!stateRaw || !HYPE_STATES.includes(stateRaw as HypeState)) {
		throw error(400, 'Invalid state');
	}
	const state = stateRaw as HypeState;

	await deletePetSprite(locals.supabase, user.id, state);
	const pet = await clearPetForState(locals.supabase, user.id, state);

	return json({ ok: true, pet });
};
