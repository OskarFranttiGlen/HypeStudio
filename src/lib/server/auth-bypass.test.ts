import { afterEach, describe, expect, it, vi } from 'vitest';

describe('isAuthBypassEnabled', () => {
	const originalProd = import.meta.env.PROD;

	afterEach(() => {
		import.meta.env.PROD = originalProd;
		vi.resetModules();
	});

	it('is false when AUTH_BYPASS is unset', async () => {
		import.meta.env.PROD = false;
		vi.doMock('$env/dynamic/private', () => ({ env: {} }));
		const { isAuthBypassEnabled } = await import('./auth-bypass');
		expect(isAuthBypassEnabled()).toBe(false);
	});

	it('is true when AUTH_BYPASS=true outside production', async () => {
		import.meta.env.PROD = false;
		vi.doMock('$env/dynamic/private', () => ({ env: { AUTH_BYPASS: 'true' } }));
		const { isAuthBypassEnabled } = await import('./auth-bypass');
		expect(isAuthBypassEnabled()).toBe(true);
	});

	it('is false in production even when AUTH_BYPASS=true', async () => {
		import.meta.env.PROD = true;
		vi.doMock('$env/dynamic/private', () => ({ env: { AUTH_BYPASS: 'true' } }));
		const { isAuthBypassEnabled } = await import('./auth-bypass');
		expect(isAuthBypassEnabled()).toBe(false);
	});
});

describe('createDevBypassUser', () => {
	it('returns stable dev identity', async () => {
		const { createDevBypassUser } = await import('./auth-bypass');
		expect(createDevBypassUser().user_metadata.username).toBe('devstreamer');
	});
});
