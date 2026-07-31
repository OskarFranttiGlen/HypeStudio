import { describe, expect, it } from 'vitest';
import { safeNextPath } from './safe-next-path';

describe('safeNextPath', () => {
	it('accepts same-origin relative paths', () => {
		expect(safeNextPath('/dashboard')).toBe('/dashboard');
	});

	it('rejects external and malformed paths', () => {
		expect(safeNextPath('//evil.test')).toBeNull();
		expect(safeNextPath('https://evil.test')).toBeNull();
	});
});
