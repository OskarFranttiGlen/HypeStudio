import { describe, expect, it } from 'vitest';
import {
	WILDCARD_COLLAB_VIDEO_SRC,
	WILDCARD_PITCH_LEAD,
	WILDCARD_PITCH_PILLARS,
	WILDCARD_PITCH_VISUALS
} from './wildcard-pitch';

describe('wildcard-pitch', () => {
	it('keeps a tight one-minute pitch with three visuals and pillars', () => {
		expect(WILDCARD_PITCH_LEAD.length).toBeGreaterThan(20);
		expect(WILDCARD_PITCH_LEAD.length).toBeLessThan(160);
		expect(WILDCARD_PITCH_PILLARS).toHaveLength(3);
		expect(WILDCARD_PITCH_VISUALS).toHaveLength(3);
		expect(WILDCARD_PITCH_VISUALS.map((v) => v.imageSrc)).toEqual([
			'/dashboard/wildcard/smart-lights.png',
			'/dashboard/wildcard/google-home.png',
			'/dashboard/wildcard/alexa.png'
		]);
		expect(WILDCARD_COLLAB_VIDEO_SRC).toBe('/dashboard/wildcard-slack-collab.mov');
	});
});
