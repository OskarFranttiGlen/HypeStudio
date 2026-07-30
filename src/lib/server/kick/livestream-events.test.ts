import { describe, expect, it } from 'vitest';
import {
	parseLivestreamStatusEvent,
	resolveChannelIdFromLivestreamEvent
} from '$lib/server/kick/livestream-events';

describe('parseLivestreamStatusEvent', () => {
	it('reads nested livestream payload fields', () => {
		const event = parseLivestreamStatusEvent({
			data: {
				is_live: true,
				started_at: '2026-01-01T11:00:00Z',
				broadcaster: { user_id: 99 }
			}
		});

		expect(event.is_live).toBe(true);
		expect(event.started_at).toBe('2026-01-01T11:00:00Z');
		expect(resolveChannelIdFromLivestreamEvent(event)).toBe('99');
	});

	it('reads stream ended payload', () => {
		const event = parseLivestreamStatusEvent({
			is_live: false,
			ended_at: '2026-01-01T15:00:00Z',
			broadcaster: { user_id: 42 }
		});

		expect(event.is_live).toBe(false);
		expect(event.ended_at).toBe('2026-01-01T15:00:00Z');
		expect(resolveChannelIdFromLivestreamEvent(event)).toBe('42');
	});
});
