import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';
import {
	applyHypeConfigPayload,
	type HypeConfigPayload
} from '$lib/components/dashboard/hype-config-persist';
import {
	CHAT_SENTIMENTS,
	cloneConfig,
	createDefaultConfig,
	HYPE_STATES,
	validateLevelThresholds,
	validateLevelVibes,
	type ChatSentiment,
	type HypeState,
	type LevelConfig,
	type PetSlot,
	type StudioConfig
} from '$lib/components/dashboard/studio-config';

type StudioSettingsRow = Database['public']['Tables']['studio_settings']['Row'];

export interface ParsedStudioConfig {
	ok: true;
	value: StudioConfig;
}

export interface ParseStudioConfigError {
	ok: false;
	error: string;
}

export type ParseStudioConfigResult = ParsedStudioConfig | ParseStudioConfigError;

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readFiniteNumber(value: unknown): number | null {
	if (typeof value !== 'number' || !Number.isFinite(value)) return null;
	return value;
}

function isDataUrl(value: string): boolean {
	return value.startsWith('data:');
}

function stripDataUrlFromPet(pet: PetSlot): PetSlot {
	if (pet.customSrc && isDataUrl(pet.customSrc)) {
		return { ...pet, customSrc: null };
	}
	return pet;
}

export function serializeStudioConfig(config: StudioConfig): StudioConfig {
	const next = cloneConfig(config);
	for (const state of HYPE_STATES) {
		next.levels[state].pet = stripDataUrlFromPet(next.levels[state].pet);
	}
	return next;
}

function readPetSlot(value: unknown, state: HypeState): PetSlot | null {
	if (!isRecord(value)) return null;
	const mode = value.mode === 'custom' ? 'custom' : value.mode === 'default' ? 'default' : null;
	if (!mode) return null;
	const defaultSrc =
		typeof value.defaultSrc === 'string'
			? value.defaultSrc
			: createDefaultConfig().levels[state].pet.defaultSrc;
	let customSrc = typeof value.customSrc === 'string' ? value.customSrc : null;
	if (customSrc && isDataUrl(customSrc)) customSrc = null;
	const customName = typeof value.customName === 'string' ? value.customName : null;
	return { mode, defaultSrc, customSrc, customName };
}

function readLevelConfig(value: unknown, state: HypeState): LevelConfig | null {
	if (!isRecord(value)) return null;
	const label = typeof value.label === 'string' ? value.label : null;
	const hint = typeof value.hint === 'string' ? value.hint : null;
	const minScore = readFiniteNumber(value.minScore);
	if (!label || !hint || minScore === null) return null;
	if (!Array.isArray(value.vibes)) return null;
	const vibes: ChatSentiment[] = [];
	for (const vibe of value.vibes) {
		if (typeof vibe !== 'string' || !CHAT_SENTIMENTS.includes(vibe as ChatSentiment)) return null;
		vibes.push(vibe as ChatSentiment);
	}
	const pet = readPetSlot(value.pet, state);
	if (!pet) return null;
	return { label, hint, minScore, vibes, pet };
}

export function parseStudioConfig(body: unknown): ParseStudioConfigResult {
	if (!isRecord(body)) return { ok: false, error: 'Expected JSON object' };

	const petName = typeof body.petName === 'string' ? body.petName.trim() : '';
	if (!petName) return { ok: false, error: 'Invalid petName' };

	const windowSeconds = readFiniteNumber(body.windowSeconds);
	if (windowSeconds === null || windowSeconds < 10 || windowSeconds > 120) {
		return { ok: false, error: 'Invalid windowSeconds' };
	}

	if (!isRecord(body.levels)) return { ok: false, error: 'Invalid levels' };
	const levels = {} as Record<HypeState, LevelConfig>;
	for (const state of HYPE_STATES) {
		const level = readLevelConfig(body.levels[state], state);
		if (!level) return { ok: false, error: `Invalid level ${state}` };
		levels[state] = level;
	}

	const thresholdCheck = validateLevelThresholds(levels);
	if (!thresholdCheck.ok) {
		return { ok: false, error: thresholdCheck.errors[0] ?? 'Invalid thresholds' };
	}
	const vibeCheck = validateLevelVibes(levels);
	if (!vibeCheck.ok) {
		return { ok: false, error: vibeCheck.errors[0] ?? 'Invalid vibes' };
	}

	if (
		!isRecord(body.roleWeights) ||
		!isRecord(body.eventWeights) ||
		!isRecord(body.overlay) ||
		!isRecord(body.features)
	) {
		return { ok: false, error: 'Invalid config sections' };
	}

	const readWeight = (section: Record<string, unknown>, key: string): number | null =>
		readFiniteNumber(section[key]);

	const roleWeights = {
		broadcaster: readWeight(body.roleWeights, 'broadcaster'),
		moderator: readWeight(body.roleWeights, 'moderator'),
		vip: readWeight(body.roleWeights, 'vip'),
		subscriber: readWeight(body.roleWeights, 'subscriber'),
		viewer: readWeight(body.roleWeights, 'viewer')
	};
	if (Object.values(roleWeights).some((value) => value === null)) {
		return { ok: false, error: 'Invalid roleWeights' };
	}

	const eventWeights = {
		chat: readWeight(body.eventWeights, 'chat'),
		subs: readWeight(body.eventWeights, 'subs'),
		tips: readWeight(body.eventWeights, 'tips'),
		raids: readWeight(body.eventWeights, 'raids')
	};
	if (Object.values(eventWeights).some((value) => value === null)) {
		return { ok: false, error: 'Invalid eventWeights' };
	}

	const corner = body.overlay.corner;
	if (
		corner !== 'bottom-left' &&
		corner !== 'bottom-right' &&
		corner !== 'top-left' &&
		corner !== 'top-right'
	) {
		return { ok: false, error: 'Invalid overlay.corner' };
	}
	const scale = readFiniteNumber(body.overlay.scale);
	const opacity = readFiniteNumber(body.overlay.opacity);
	if (scale === null || opacity === null) return { ok: false, error: 'Invalid overlay' };
	// Older stored configs predate hypeBar — default to on.
	const hypeBar = typeof body.overlay.hypeBar === 'boolean' ? body.overlay.hypeBar : true;

	const featuresSection = body.features;
	const readBool = (key: string): boolean | null =>
		typeof featuresSection[key] === 'boolean' ? (featuresSection[key] as boolean) : null;
	const features = {
		soundAlerts: readBool('soundAlerts'),
		clipAutoSuggest: readBool('clipAutoSuggest'),
		geminiSummaries: readBool('geminiSummaries'),
		showFeralFlash: readBool('showFeralFlash'),
		adaptiveThresholds: readBool('adaptiveThresholds')
	};
	if (Object.values(features).some((value) => value === null)) {
		return { ok: false, error: 'Invalid features' };
	}

	return {
		ok: true,
		value: {
			petName,
			levels,
			reactions: [],
			windowSeconds,
			roleWeights: roleWeights as StudioConfig['roleWeights'],
			eventWeights: eventWeights as StudioConfig['eventWeights'],
			overlay: { corner, scale, opacity, hypeBar },
			features: features as StudioConfig['features']
		}
	};
}

export function mergeStudioConfigWithSession(
	stored: StudioConfig,
	sessionPayload: HypeConfigPayload | null
): StudioConfig {
	if (!sessionPayload) return cloneConfig(stored);
	return applyHypeConfigPayload(cloneConfig(stored), sessionPayload);
}

export async function loadStudioSettings(
	supabase: SupabaseClient<Database>,
	userId: string
): Promise<StudioConfig | null> {
	const { data } = await supabase
		.from('studio_settings')
		.select('config')
		.eq('auth_user_id', userId)
		.maybeSingle();

	if (!data) return null;
	const parsed = parseStudioConfig(data.config);
	return parsed.ok ? parsed.value : null;
}

export async function upsertStudioSettings(
	supabase: SupabaseClient<Database>,
	userId: string,
	config: StudioConfig
): Promise<void> {
	const row: Database['public']['Tables']['studio_settings']['Insert'] = {
		auth_user_id: userId,
		config: serializeStudioConfig(config) as unknown as StudioSettingsRow['config']
	};
	const { error } = await supabase
		.from('studio_settings')
		.upsert(row, { onConflict: 'auth_user_id' });
	if (error) throw error;
}

export async function resolveStudioConfig(
	supabase: SupabaseClient<Database>,
	userId: string
): Promise<StudioConfig> {
	return (await loadStudioSettings(supabase, userId)) ?? createDefaultConfig();
}

export async function updatePetForState(
	supabase: SupabaseClient<Database>,
	userId: string,
	state: HypeState,
	pet: PetSlot
): Promise<PetSlot> {
	const config = await resolveStudioConfig(supabase, userId);
	const next = cloneConfig(config);
	next.levels[state].pet = pet;
	await upsertStudioSettings(supabase, userId, next);
	return pet;
}

export async function clearPetForState(
	supabase: SupabaseClient<Database>,
	userId: string,
	state: HypeState
): Promise<PetSlot> {
	const config = await resolveStudioConfig(supabase, userId);
	const next = cloneConfig(config);
	const defaultPet = createDefaultConfig().levels[state].pet;
	next.levels[state].pet = {
		...next.levels[state].pet,
		mode: 'default',
		customSrc: null,
		customName: null,
		defaultSrc: defaultPet.defaultSrc
	};
	await upsertStudioSettings(supabase, userId, next);
	return next.levels[state].pet;
}
