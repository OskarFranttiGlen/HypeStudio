/** Dashboard tab paths — optimistic nav + preload helpers. */

export type DashboardTabId = 'overview' | 'demo' | 'bridge' | 'future' | 'settings' | 'profile';

export const DASHBOARD_TAB_HREFS = {
	overview: '/dashboard',
	demo: '/dashboard/demo',
	bridge: '/dashboard/bridge',
	future: '/dashboard/future',
	settings: '/dashboard/settings',
	profile: '/dashboard/profile'
} as const satisfies Record<DashboardTabId, string>;

export function isDashboardPath(pathname: string): boolean {
	return pathname === '/dashboard' || pathname.startsWith('/dashboard/');
}

export function tabIdFromPath(pathname: string): DashboardTabId {
	if (pathname === '/dashboard/demo') return 'demo';
	if (pathname === '/dashboard/bridge') return 'bridge';
	if (pathname === '/dashboard/future') return 'future';
	if (pathname === '/dashboard/settings') return 'settings';
	if (pathname === '/dashboard/profile') return 'profile';
	return 'overview';
}

export function skeletonVariantForPath(pathname: string): DashboardTabId {
	return tabIdFromPath(pathname);
}

/** Primary left-click without modifiers — safe to hijack for SPA goto. */
export function shouldHandleTabClick(
	event: Pick<MouseEvent, 'button' | 'metaKey' | 'ctrlKey' | 'shiftKey' | 'altKey'>
): boolean {
	return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}
