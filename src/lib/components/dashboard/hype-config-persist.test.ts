import { describe, expect, it } from 'vitest';
import {
	applyHypeConfigPayload,
	hypeConfigRowToPayload,
	parseHypeConfigPayload,
	studioConfigToHypeConfigInsert,
	studioConfigToPayload
} from './hype-config-persist';
import { createDefaultConfig } from './studio-config';

describe('hype-config-persist', () => {
	it('maps studio config thresholds to hype_config row insert', () => {
		const config = createDefaultConfig();
		config.windowSeconds = 45;
		config.levels.active.minScore = 20;
		config.levels.hyped.minScore = 70;
		config.levels.feral.minScore = 200;

		expect(studioConfigToHypeConfigInsert('session-1', config)).toEqual({
			session_id: 'session-1',
			window_seconds: 45,
			t1: 20,
			t2: 70,
			t3: 200,
			caption_enabled: false
		});
	});

	it('maps hype_config row to payload slice', () => {
		expect(
			hypeConfigRowToPayload({
				session_id: 'session-1',
				window_seconds: 60,
				t1: 10,
				t2: 50,
				t3: 150,
				caption_enabled: true,
				updated_at: '2026-01-01T00:00:00.000Z'
			})
		).toEqual({
			windowSeconds: 60,
			thresholds: { active: 10, hyped: 50, feral: 150 },
			captionEnabled: true
		});
	});

	it('applies payload onto existing studio config without clobbering other fields', () => {
		const base = createDefaultConfig();
		base.petName = 'Custom Pet';
		base.overlay.scale = 80;

		const next = applyHypeConfigPayload(base, {
			windowSeconds: 55,
			thresholds: { active: 12, hyped: 44, feral: 130 },
			captionEnabled: false
		});

		expect(next.petName).toBe('Custom Pet');
		expect(next.overlay.scale).toBe(80);
		expect(next.windowSeconds).toBe(55);
		expect(next.levels.active.minScore).toBe(12);
		expect(next.levels.hyped.minScore).toBe(44);
		expect(next.levels.feral.minScore).toBe(130);
		expect(next.levels.idle.minScore).toBe(0);
	});

	it('round-trips studio config through row insert and payload apply', () => {
		const original = createDefaultConfig();
		original.windowSeconds = 40;
		original.levels.active.minScore = 18;
		original.levels.hyped.minScore = 55;
		original.levels.feral.minScore = 190;

		const insert = studioConfigToHypeConfigInsert('sid', original, true);
		const payload = hypeConfigRowToPayload({
			session_id: insert.session_id,
			window_seconds: insert.window_seconds ?? 30,
			t1: insert.t1 ?? 15,
			t2: insert.t2 ?? 60,
			t3: insert.t3 ?? 180,
			caption_enabled: insert.caption_enabled ?? false,
			updated_at: '2026-01-01T00:00:00.000Z'
		});
		const restored = applyHypeConfigPayload(createDefaultConfig(), payload);

		expect(studioConfigToPayload(restored)).toEqual(studioConfigToPayload(original));
	});

	it('parseHypeConfigPayload rejects invalid bodies', () => {
		expect(parseHypeConfigPayload(null).ok).toBe(false);
		expect(parseHypeConfigPayload({ windowSeconds: 'nope' }).ok).toBe(false);
		expect(parseHypeConfigPayload({ windowSeconds: 30 }).ok).toBe(false);
		expect(
			parseHypeConfigPayload({
				windowSeconds: 30,
				thresholds: { active: 15, hyped: 60, feral: 180 }
			}).ok
		).toBe(true);
	});

	it('parseHypeConfigPayload rejects inverted thresholds', () => {
		const result = parseHypeConfigPayload({
			windowSeconds: 30,
			thresholds: { active: 200, hyped: 60, feral: 180 }
		});
		expect(result.ok).toBe(false);
		if (!result.ok) expect(result.error).toContain('Active minimum');
	});
});
