import { describe, expect, it } from 'vitest';
import { FUTURE_ENHANCEMENTS } from './future-enhancements';

describe('future-enhancements', () => {
	it('starts as an empty catalog ready for planned items', () => {
		expect(FUTURE_ENHANCEMENTS).toEqual([]);
	});
});
