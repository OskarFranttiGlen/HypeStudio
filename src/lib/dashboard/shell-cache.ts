import type { DashboardShellExtras } from '$lib/server/dashboard-shell';

let cacheKey: string | null = null;
let cachePromise: Promise<DashboardShellExtras> | null = null;

export function shellCacheKey(userId: string, sessionId: string | null): string {
	return `${userId}:${sessionId ?? 'none'}`;
}

export function resetDashboardShellCache(): void {
	cacheKey = null;
	cachePromise = null;
}

export async function fetchDashboardShell(
	userId: string,
	sessionId: string | null
): Promise<DashboardShellExtras> {
	const key = shellCacheKey(userId, sessionId);
	if (cacheKey === key && cachePromise) return cachePromise;

	cacheKey = key;
	cachePromise = fetch('/api/dashboard/shell')
		.then(async (response) => {
			if (!response.ok) throw new Error(`Shell fetch failed (${response.status})`);
			return (await response.json()) as DashboardShellExtras;
		})
		.catch((error: unknown) => {
			resetDashboardShellCache();
			throw error;
		});

	return cachePromise;
}
