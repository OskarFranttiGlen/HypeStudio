import { afterEach, describe, expect, it, vi } from 'vitest';

describe('isAuthBypassEnabled', () => {
	afterEach(() => {
		vi.resetModules();
	});

	it('is false when AUTH_BYPASS is unset', async () => {
		vi.doMock('$env/dynamic/private', () => ({ env: {} }));
		const { isAuthBypassEnabled } = await import('./auth-bypass');
		expect(isAuthBypassEnabled()).toBe(false);
	});

	it('is true when AUTH_BYPASS=true', async () => {
		vi.doMock('$env/dynamic/private', () => ({ env: { AUTH_BYPASS: 'true' } }));
		const { isAuthBypassEnabled } = await import('./auth-bypass');
		expect(isAuthBypassEnabled()).toBe(true);
	});
});

describe('createDevBypassUser', () => {
	it('returns stable dev identity', async () => {
		const { createDevBypassUser } = await import('./auth-bypass');
		expect(createDevBypassUser().user_metadata.username).toBe('devstreamer');
	});
});
