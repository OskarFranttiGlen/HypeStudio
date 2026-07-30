import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { HYPE_STATES, type HypeState } from '$lib/components/dashboard/studio-config';
import { isAuthBypassEnabled } from '$lib/server/auth-bypass';
import { generatePetImage } from '$lib/server/gemini/pet-image';
import { allowRate } from '$lib/server/gemini/rate-limit';

const STATE_SET = new Set<string>(HYPE_STATES);
const MAX_STYLE = 180;
const RATE_LIMIT = 12;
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

	const pets: Partial<Record<HypeState, { dataUrl: string; mime: string }>> = {};
	const errors: Partial<Record<HypeState, string>> = {};

	for (const state of states) {
		const result = await generatePetImage({ petName, style, state });
		if (result.ok) {
			pets[state] = { dataUrl: result.dataUrl, mime: result.mime };
		} else {
			errors[state] = result.error;
		}
	}

	const generated = Object.keys(pets).length;
	if (generated === 0) {
		return json({ ok: false as const, error: 'generation_failed', errors, pets }, { status: 502 });
	}

	return json({
		ok: true as const,
		pets,
		errors,
		partial: generated < states.length
	});
};
