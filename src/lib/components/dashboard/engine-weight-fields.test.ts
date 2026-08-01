import { describe, expect, it } from 'vitest';
import { EVENT_WEIGHT_FIELDS, ROLE_WEIGHT_FIELDS } from './engine-weight-fields';

describe('engine-weight-fields', () => {
	it('maps Kick-like icons onto each role and event weight field', () => {
		expect(ROLE_WEIGHT_FIELDS.map((field) => field.key)).toEqual([
			'broadcaster',
			'moderator',
			'vip',
			'subscriber',
			'viewer'
		]);
		expect(EVENT_WEIGHT_FIELDS.map((field) => field.key)).toEqual([
			'chat',
			'subs',
			'tips',
			'raids'
		]);
		for (const field of [...ROLE_WEIGHT_FIELDS, ...EVENT_WEIGHT_FIELDS]) {
			expect(field.Icon).toBeTypeOf('function');
			expect(field.accent.length).toBeGreaterThan(0);
		}
	});
});
