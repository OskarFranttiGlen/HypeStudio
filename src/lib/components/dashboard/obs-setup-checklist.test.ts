import { describe, expect, it } from 'vitest';
import {
	buildObsSetupChecklist,
	formatBrowserSourceSize,
	OBS_BROWSER_SOURCE_SIZE
} from './obs-setup-checklist';

describe('formatBrowserSourceSize', () => {
	it('formats width and height with a multiplication sign', () => {
		expect(formatBrowserSourceSize()).toBe('800×800');
		expect(formatBrowserSourceSize({ width: 1920, height: 1080 })).toBe('1920×1080');
	});
});

describe('buildObsSetupChecklist', () => {
	it('returns four setup steps in presentation order', () => {
		const items = buildObsSetupChecklist({ urlCopied: false, hasOverlayUrl: true });

		expect(items).toHaveLength(4);
		expect(items.map((item) => item.id)).toEqual([
			'copy-url',
			'browser-size',
			'refresh-cache',
			'obs-source-tips'
		]);
	});

	it('marks copy-url complete only when url was copied and overlay url exists', () => {
		expect(
			buildObsSetupChecklist({ urlCopied: true, hasOverlayUrl: true }).find(
				(item) => item.id === 'copy-url'
			)?.complete
		).toBe(true);
		expect(
			buildObsSetupChecklist({ urlCopied: true, hasOverlayUrl: false }).find(
				(item) => item.id === 'copy-url'
			)?.complete
		).toBe(false);
		expect(
			buildObsSetupChecklist({ urlCopied: false, hasOverlayUrl: true }).find(
				(item) => item.id === 'copy-url'
			)?.complete
		).toBe(false);
	});

	it('includes the suggested browser source size in the browser-size step', () => {
		const item = buildObsSetupChecklist({ urlCopied: false, hasOverlayUrl: true }).find(
			(item) => item.id === 'browser-size'
		);

		expect(item?.title).toContain(formatBrowserSourceSize(OBS_BROWSER_SOURCE_SIZE));
		expect(item?.detail).toMatch(/corner/i);
	});

	it('mentions refresh cache and transparent background tips', () => {
		const items = buildObsSetupChecklist({ urlCopied: false, hasOverlayUrl: true });

		expect(items.find((item) => item.id === 'refresh-cache')?.detail).toMatch(
			/Refresh cache of current page/i
		);
		expect(items.find((item) => item.id === 'obs-source-tips')?.detail).toMatch(/transparent/i);
		expect(items.find((item) => item.id === 'obs-source-tips')?.detail).toMatch(
			/Shutdown source when not visible/i
		);
	});
});
