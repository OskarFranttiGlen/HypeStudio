import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchDashboardShell, resetDashboardShellCache, shellCacheKey } from './shell-cache';

describe('shellCacheKey', () => {
	it('includes user and session ids', () => {
		expect(shellCacheKey('user-1', 'sess-1')).toBe('user-1:sess-1');
		expect(shellCacheKey('user-1', null)).toBe('user-1:none');
	});
});

describe('fetchDashboardShell', () => {
	afterEach(() => {
		resetDashboardShellCache();
		vi.unstubAllGlobals();
	});

	it('dedupes in-flight requests for the same session', async () => {
		const fetchMock = vi.fn(
			async () =>
				new Response(
					JSON.stringify({
						studioConfig: {},
						hypeState: null,
						messageCount: null
					}),
					{ status: 200 }
				)
		);
		vi.stubGlobal('fetch', fetchMock);

		const [a, b] = await Promise.all([
			fetchDashboardShell('user-1', 'sess-1'),
			fetchDashboardShell('user-1', 'sess-1')
		]);

		expect(a).toEqual(b);
		expect(fetchMock).toHaveBeenCalledTimes(1);
	});
});
