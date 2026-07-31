import { describe, expect, it } from 'vitest';
import {
	defaultOverlayPayload,
	DEV_OVERLAY_USER_ID,
	isDevOverlayUser,
	isOverlayUserId
} from './session';

describe('overlay session', () => {
	it('accepts stable user uuids including bypass id', () => {
		expect(isDevOverlayUser(DEV_OVERLAY_USER_ID)).toBe(true);
		expect(isOverlayUserId(DEV_OVERLAY_USER_ID)).toBe(true);
		expect(isOverlayUserId('8f429a1a-3e28-4fbb-9c12-a1b2c3d4e5f6')).toBe(true);
		expect(isOverlayUserId('dev-overlay-preview')).toBe(false);
		expect(isOverlayUserId('bad')).toBe(false);
	});

	it('defaults preview payload to idle with pets and placement', () => {
		const payload = defaultOverlayPayload(DEV_OVERLAY_USER_ID);
		expect(payload).toMatchObject({
			userId: DEV_OVERLAY_USER_ID,
			state: 'idle',
			score: 0,
			live: false,
			preview: true,
			placement: { corner: 'bottom-right', scale: 100, opacity: 100, hypeBar: true }
		});
		expect(payload.pets.idle.defaultSrc).toBe('/pets/idle.webp');
	});
});
