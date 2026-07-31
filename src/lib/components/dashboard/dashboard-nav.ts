/** Dashboard tab paths — optimistic nav + preload helpers. */

export type DashboardTabId = 'overview' | 'studio' | 'analytics' | 'settings' | 'profile';

export const DASHBOARD_TAB_HREFS = {
	overview: '/dashboard',
	studio: '/dashboard/studio',
	analytics: '/dashboard/analytics',
	settings: '/dashboard/settings',
	profile: '/dashboard/profile'
} as const satisfies Record<DashboardTabId, string>;

export function isDashboardPath(pathname: string): boolean {
	return pathname === '/dashboard' || pathname.startsWith('/dashboard/');
}

export function tabIdFromPath(pathname: string): DashboardTabId {
	if (pathname === '/dashboard/studio') return 'studio';
	if (pathname === '/dashboard/analytics') return 'analytics';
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
