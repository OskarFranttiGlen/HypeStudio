import type { Database } from '$lib/database.types';
import {
	cloneConfig,
	createDefaultConfig,
	validateLevelThresholds,
	type StudioConfig
} from './studio-config';

export type HypeConfigRow = Database['public']['Tables']['hype_config']['Row'];
export type HypeConfigInsert = Database['public']['Tables']['hype_config']['Insert'];

export interface HypeConfigPayload {
	windowSeconds: number;
	thresholds: {
		active: number;
		hyped: number;
		feral: number;
	};
	captionEnabled: boolean;
}

export interface ParsedHypeConfigPayload {
	ok: true;
	value: HypeConfigPayload;
}

export interface ParseHypeConfigError {
	ok: false;
	error: string;
}

export type ParseHypeConfigResult = ParsedHypeConfigPayload | ParseHypeConfigError;

export function studioConfigToPayload(config: StudioConfig): HypeConfigPayload {
	return {
		windowSeconds: config.windowSeconds,
		thresholds: {
			active: config.levels.active.minScore,
			hyped: config.levels.hyped.minScore,
			feral: config.levels.feral.minScore
		},
		captionEnabled: false
	};
}

export function studioConfigToHypeConfigInsert(
	sessionId: string,
	config: StudioConfig,
	captionEnabled = false
): HypeConfigInsert {
	const payload = studioConfigToPayload(config);
	return {
		session_id: sessionId,
		window_seconds: payload.windowSeconds,
		t1: payload.thresholds.active,
		t2: payload.thresholds.hyped,
		t3: payload.thresholds.feral,
		caption_enabled: captionEnabled
	};
}

export function hypeConfigRowToPayload(row: HypeConfigRow): HypeConfigPayload {
	const defaults = payloadFromDefaults();
	return {
		windowSeconds: row.window_seconds ?? defaults.windowSeconds,
		thresholds: {
			active: Number(row.t1 ?? defaults.thresholds.active),
			hyped: Number(row.t2 ?? defaults.thresholds.hyped),
			feral: Number(row.t3 ?? defaults.thresholds.feral)
		},
		captionEnabled: row.caption_enabled ?? defaults.captionEnabled
	};
}

export function applyHypeConfigPayload(
	config: StudioConfig,
	payload: HypeConfigPayload
): StudioConfig {
	const next = cloneConfig(config);
	next.windowSeconds = payload.windowSeconds;
	next.levels.active.minScore = payload.thresholds.active;
	next.levels.hyped.minScore = payload.thresholds.hyped;
	next.levels.feral.minScore = payload.thresholds.feral;
	next.levels.idle.minScore = 0;
	return next;
}

export function payloadFromDefaults(): HypeConfigPayload {
	return studioConfigToPayload(createDefaultConfig());
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readFiniteNumber(value: unknown): number | null {
	if (typeof value !== 'number' || !Number.isFinite(value)) return null;
	return value;
}

export function parseHypeConfigPayload(body: unknown): ParseHypeConfigResult {
	if (!isRecord(body)) return { ok: false, error: 'Expected JSON object' };

	const windowSeconds = readFiniteNumber(body.windowSeconds);
	if (windowSeconds === null) return { ok: false, error: 'Invalid windowSeconds' };
	if (windowSeconds < 10 || windowSeconds > 120) {
		return { ok: false, error: 'windowSeconds must be between 10 and 120' };
	}

	if (!isRecord(body.thresholds)) return { ok: false, error: 'Invalid thresholds' };

	const active = readFiniteNumber(body.thresholds.active);
	const hyped = readFiniteNumber(body.thresholds.hyped);
	const feral = readFiniteNumber(body.thresholds.feral);
	if (active === null || hyped === null || feral === null) {
		return { ok: false, error: 'Invalid thresholds' };
	}

	const levels = createDefaultConfig().levels;
	levels.active.minScore = active;
	levels.hyped.minScore = hyped;
	levels.feral.minScore = feral;

	const thresholdCheck = validateLevelThresholds(levels);
	if (!thresholdCheck.ok) {
		return { ok: false, error: thresholdCheck.errors[0] ?? 'Invalid thresholds' };
	}

	const captionEnabled = body.captionEnabled === true;

	return {
		ok: true,
		value: {
			windowSeconds,
			thresholds: { active, hyped, feral },
			captionEnabled
		}
	};
}

export function payloadToStudioConfig(payload: HypeConfigPayload): StudioConfig {
	return applyHypeConfigPayload(createDefaultConfig(), payload);
}
