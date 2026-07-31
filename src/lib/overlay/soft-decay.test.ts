import { describe, expect, it } from 'vitest';
import { DEFAULT_THRESHOLDS } from '$lib/hype-engine/score';
import {
	DEFAULT_SOFT_DECAY_WINDOW_SECONDS,
	softDecayHype,
	type SoftDecayAuthority
} from './soft-decay';

function authority(
	partial: Partial<SoftDecayAuthority> & Pick<SoftDecayAuthority, 'score'>
): SoftDecayAuthority {
	return {
		updatedAtMs: 1_000_000,
		windowSeconds: DEFAULT_SOFT_DECAY_WINDOW_SECONDS,
		thresholds: DEFAULT_THRESHOLDS,
		...partial
	};
}

describe('softDecayHype', () => {
	it('returns authoritative score at the sample instant', () => {
		const result = softDecayHype(authority({ score: 60 }), 1_000_000);
		expect(result.score).toBe(60);
		expect(result.state).toBe('hyped');
	});

	it('linearly decays score toward zero across the window', () => {
		const base = authority({ score: 100, windowSeconds: 30 });
		const mid = softDecayHype(base, 1_000_000 + 15_000);
		expect(mid.score).toBeCloseTo(50, 5);
		expect(mid.state).toBe('active');
	});

	it('trusts authoritative state briefly when score thresholds disagree', () => {
		const result = softDecayHype(
			authority({
				score: 200,
				state: 'feral',
				windowSeconds: 30,
				thresholds: { t1: 15, t2: 60, t3: 240 }
			}),
			1_000_000
		);
		expect(result.state).toBe('feral');
	});

	it('holds score and state while admin simulate pin is active', () => {
		const result = softDecayHype(
			authority({
				score: 260,
				state: 'feral',
				windowSeconds: 30,
				heldUntilMs: 1_000_000 + 60_000
			}),
			1_000_000 + 45_000
		);
		expect(result).toEqual({ score: 260, state: 'feral' });
	});

	it('reaches idle at zero once the window elapses', () => {
		const result = softDecayHype(authority({ score: 200, windowSeconds: 30 }), 1_000_000 + 30_000);
		expect(result.score).toBe(0);
		expect(result.state).toBe('idle');
	});

	it('stays at zero after the window', () => {
		const result = softDecayHype(authority({ score: 80, windowSeconds: 10 }), 1_000_000 + 60_000);
		expect(result.score).toBe(0);
		expect(result.state).toBe('idle');
	});

	it('uses custom thresholds for display state', () => {
		const result = softDecayHype(
			authority({
				score: 20,
				windowSeconds: 100,
				thresholds: { t1: 5, t2: 50, t3: 100 }
			}),
			1_000_000
		);
		expect(result.state).toBe('active');
	});

	it('clamps negative age to the authoritative score', () => {
		const result = softDecayHype(authority({ score: 12 }), 999_000);
		expect(result.score).toBe(12);
	});
});
