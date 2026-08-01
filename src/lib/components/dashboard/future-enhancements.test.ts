import { describe, expect, it } from 'vitest';
import { FUTURE_ENHANCEMENTS, FUTURE_ENHANCEMENTS_PITCH } from './future-enhancements';

describe('future-enhancements', () => {
	it('frames the roadmap around viewership as the target audience', () => {
		expect(FUTURE_ENHANCEMENTS_PITCH).toMatch(/viewership/i);
		expect(FUTURE_ENHANCEMENTS_PITCH).toMatch(/kicks|subs|donations/i);
	});

	it('lists core pitch ideas with stable ids and icons', () => {
		const ids = FUTURE_ENHANCEMENTS.map((item) => item.id);
		expect(ids).toEqual([
			'interactive-engagement',
			'richer-states',
			'pet-embellishment',
			'pets-vs-meters',
			'browse-hype-outlines',
			'streamer-battles',
			'super-customisable'
		]);
		expect(FUTURE_ENHANCEMENTS.every((item) => item.title && item.summary && item.Icon)).toBe(true);
	});

	it('ties browse discoverability to a Kick outline mock', () => {
		const browse = FUTURE_ENHANCEMENTS.find((item) => item.id === 'browse-hype-outlines');
		expect(browse?.imageSrc).toBe('/dashboard/future-hype-browse-outline.png');
		expect(browse?.summary).toMatch(/discoverability|hyped/i);
	});

	it('attaches compact concept mocks where a screenshot is not used', () => {
		const withMock = FUTURE_ENHANCEMENTS.filter((item) => item.mock);
		const withImage = FUTURE_ENHANCEMENTS.filter((item) => item.imageSrc);
		expect(withMock.length).toBeGreaterThanOrEqual(5);
		expect(withImage).toHaveLength(1);
		expect(FUTURE_ENHANCEMENTS.every((item) => item.mock || item.imageSrc)).toBe(true);
	});
});
