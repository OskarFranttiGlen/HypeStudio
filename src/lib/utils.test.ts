import { describe, expect, it } from 'vitest';
import { cn } from './utils';

describe('cn', () => {
	it('combines conditional class names', () => {
		expect(cn('base', null, undefined, { active: true, hidden: false })).toBe('base active');
	});

	it('resolves conflicting Tailwind classes', () => {
		expect(cn('px-2 text-white', 'px-4')).toBe('text-white px-4');
	});
});
