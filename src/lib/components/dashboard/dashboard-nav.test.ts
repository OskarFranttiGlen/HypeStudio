import { describe, expect, it } from 'vitest';
import {
	isDashboardPath,
	shouldHandleTabClick,
	skeletonVariantForPath,
	tabIdFromPath
} from './dashboard-nav';

describe('dashboard-nav', () => {
	it('detects dashboard paths', () => {
		expect(isDashboardPath('/dashboard')).toBe(true);
		expect(isDashboardPath('/dashboard/demo')).toBe(true);
		expect(isDashboardPath('/overlay/x')).toBe(false);
	});

	it('maps pathnames to tab ids', () => {
		expect(tabIdFromPath('/dashboard')).toBe('overview');
		expect(tabIdFromPath('/dashboard/demo')).toBe('demo');
		expect(tabIdFromPath('/dashboard/bridge')).toBe('bridge');
		expect(tabIdFromPath('/dashboard/future')).toBe('future');
		expect(tabIdFromPath('/dashboard/studio')).toBe('overview');
		expect(tabIdFromPath('/dashboard/analytics')).toBe('overview');
		expect(tabIdFromPath('/dashboard/profile')).toBe('profile');
	});

	it('picks skeleton variant from target path', () => {
		expect(skeletonVariantForPath('/dashboard/settings')).toBe('settings');
		expect(skeletonVariantForPath('/dashboard/demo')).toBe('demo');
		expect(skeletonVariantForPath('/dashboard/bridge')).toBe('bridge');
		expect(skeletonVariantForPath('/dashboard/future')).toBe('future');
	});

	it('only hijacks plain primary clicks', () => {
		expect(
			shouldHandleTabClick({
				button: 0,
				metaKey: false,
				ctrlKey: false,
				shiftKey: false,
				altKey: false
			})
		).toBe(true);
		expect(
			shouldHandleTabClick({
				button: 0,
				metaKey: true,
				ctrlKey: false,
				shiftKey: false,
				altKey: false
			})
		).toBe(false);
		expect(
			shouldHandleTabClick({
				button: 1,
				metaKey: false,
				ctrlKey: false,
				shiftKey: false,
				altKey: false
			})
		).toBe(false);
	});
});
