import { describe, expect, it } from 'vitest';
import { OVERLAY_PANELS, buildOverlayPanelUrl, isOverlayPanelId, overlayPanelMeta } from './panel';

describe('overlay panel', () => {
	it('accepts known panel ids only', () => {
		expect(isOverlayPanelId('hype')).toBe(true);
		expect(isOverlayPanelId('sentiment')).toBe(true);
		expect(isOverlayPanelId('action')).toBe(true);
		expect(isOverlayPanelId('drop')).toBe(true);
		expect(isOverlayPanelId('pet')).toBe(false);
		expect(isOverlayPanelId('')).toBe(false);
	});

	it('lists four embeddable Overview panels with OBS sizes', () => {
		expect(OVERLAY_PANELS.map((panel) => panel.id)).toEqual([
			'hype',
			'sentiment',
			'action',
			'drop'
		]);
		expect(overlayPanelMeta('hype').label).toMatch(/Hype status/i);
		for (const panel of OVERLAY_PANELS) {
			expect(panel.size.width).toBeGreaterThanOrEqual(360);
			expect(panel.size.height).toBeGreaterThanOrEqual(180);
		}
		// Action card is insight + three rows — needs room for root padding.
		expect(overlayPanelMeta('action').size.height).toBeGreaterThanOrEqual(260);
		expect(overlayPanelMeta('drop').size.height).toBeGreaterThanOrEqual(300);
	});

	it('builds a stable panel OBS URL', () => {
		expect(buildOverlayPanelUrl('https://app.example.com/', 'user-1', 'action')).toBe(
			'https://app.example.com/overlay/user-1/panel/action'
		);
	});
});
