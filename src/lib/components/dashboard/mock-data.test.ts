import { describe, expect, it } from 'vitest';
import { peakMoments, type TimelinePoint } from './mock-data';

describe('peakMoments', () => {
	it('returns top hyped/feral buckets by score', () => {
		const timeline: TimelinePoint[] = [
			{ minute: 10, score: 20, state: 'active' },
			{ minute: 40, score: 148, state: 'hyped' },
			{ minute: 70, score: 210, state: 'feral' },
			{ minute: 100, score: 175, state: 'hyped' }
		];
		expect(peakMoments(timeline, 2)).toEqual([
			{ minute: 70, score: 210, state: 'feral' },
			{ minute: 100, score: 175, state: 'hyped' }
		]);
	});
});
