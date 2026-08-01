import { describe, expect, it } from 'vitest';
import {
	OVERLAY_PANELS,
	buildOverlayPanelUrl,
	isOverlayPanelId,
	overlayPanelMeta
} from './panel';

describe('overlay panel', () => {
	it('accepts known panel ids only', () => {
		expect(isOverlayPanelId('hype')).toBe(true);
		expect(isOverlayPanelId('sentiment')).toBe(true);
		expect(isOverlayPanelId('action')).toBe(true);
		expect(isOverlayPanelId('drop')).toBe(true);
		expect(isOverlayPanelId('pet')).toBe(false);
		expect(isOverlayPanelId('')).toBe(false);
	});

	it('lists four embeddable Overview panels', () => {
		expect(OVERLAY_PANELS.map((panel) => panel.id)).toEqual([
			'hype',
			'sentiment',
			'action',
			'drop'
		]);
		expect(overlayPanelMeta('hype').label).toMatch(/Hype status/i);
	});

	it('builds a stable panel OBS URL', () => {
		expect(buildOverlayPanelUrl('https://app.example.com/', 'user-1', 'action')).toBe(
			'https://app.example.com/overlay/user-1/panel/action'
		);
	});
});
