import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { HYPE_STATES, type HypeState } from '$lib/components/dashboard/studio-config';
import { isAuthBypassEnabled } from '$lib/server/auth-bypass';
import { resolveImageModel } from '$lib/server/gemini/pet-image';
import { generatePetPack } from '$lib/server/gemini/pet-pipeline';
import { allowRate } from '$lib/server/gemini/rate-limit';
import { env } from '$env/dynamic/private';

const STATE_SET = new Set<string>(HYPE_STATES);
const MAX_STYLE = 180;
/** Full pack ≈ 1 base + 4 states × 4 frames = 17 calls — allow a few packs/hour. */
const RATE_LIMIT = 4;
const RATE_WINDOW_MS = 60 * 60 * 1000;

interface GenerateBody {
	style?: unknown;
	petName?: unknown;
	states?: unknown;
}

function parseStates(value: unknown): HypeState[] | null {
	if (value === undefined || value === 'all') return [...HYPE_STATES];
	if (!Array.isArray(value) || value.length === 0) return null;
	const states: HypeState[] = [];
	for (const item of value) {
		if (typeof item !== 'string' || !STATE_SET.has(item)) return null;
		states.push(item as HypeState);
	}
	return states;
}

export const POST: RequestHandler = async ({ request, locals }) => {
	const {
		data: { user }
	} = await locals.supabase.auth.getUser();
	const bypass = isAuthBypassEnabled();
	if (!user && !bypass) throw error(401, 'Sign in required');

	const rateKey = user?.id ?? 'bypass';
	if (!allowRate(`pet-gen:${rateKey}`, RATE_LIMIT, RATE_WINDOW_MS)) {
		throw error(429, 'Pet generation rate limit — try again later');
	}

	let body: GenerateBody;
	try {
		body = (await request.json()) as GenerateBody;
	} catch {
		throw error(400, 'Invalid JSON');
	}

	const style = typeof body.style === 'string' ? body.style.trim() : '';
	const petName = typeof body.petName === 'string' ? body.petName.trim() : 'Hype pet';
	if (!style || style.length > MAX_STYLE) {
		throw error(400, `Style required (max ${MAX_STYLE} chars)`);
	}

	const states = parseStates(body.states);
	if (!states) throw error(400, 'Invalid states');

	const model = resolveImageModel(env.GEMINI_IMAGE_MODEL);
	const pack = await generatePetPack({ petName, style, states });
	if (!pack.ok) {
		return json(
			{
				ok: false as const,
				error: pack.error,
				errors: pack.errors,
				pets: {},
				model
			},
			{ status: 502 }
		);
	}

	return json({
		ok: true as const,
		pets: pack.pets,
		errors: pack.errors,
		partial: pack.partial,
		model
	});
};
