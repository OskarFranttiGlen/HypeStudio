import { afterEach, describe, expect, it, vi } from 'vitest';
import { persistLastHype, readLastHype } from './last-hype';

describe('last-hype sessionStorage helpers', () => {
	afterEach(() => {
		sessionStorage.clear();
		vi.restoreAllMocks();
	});

	it('round-trips a full snapshot', () => {
		persistLastHype('user-1', {
			state: 'hyped',
			score: 88,
			sessionId: 'sess-1',
			updatedAt: '2026-01-01T00:00:00.000Z',
			simulatedUntil: '2026-01-01T00:10:00.000Z'
		});
		expect(readLastHype('user-1')).toEqual({
			state: 'hyped',
			score: 88,
			sessionId: 'sess-1',
			updatedAt: '2026-01-01T00:00:00.000Z',
			simulatedUntil: '2026-01-01T00:10:00.000Z'
		});
	});

	it('returns null for corrupt storage', () => {
		sessionStorage.setItem('hype-studio:last-hype:user-1', '{not-json');
		expect(readLastHype('user-1')).toBeNull();
	});
});
