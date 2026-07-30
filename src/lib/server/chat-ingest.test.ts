import { describe, expect, it } from 'vitest';
import { parseChatMessageEvent, resolveChannelIdFromEvent } from '$lib/server/chat-ingest';

describe('parseChatMessageEvent', () => {
	it('reads nested chat payload fields', () => {
		const event = parseChatMessageEvent({
			data: {
				message_id: 'msg-1',
				content: 'Pog',
				created_at: '2026-01-01T00:00:00Z',
				broadcaster: { user_id: 42 },
				sender: { user_id: 7, username: 'fan1', is_moderator: true }
			}
		});

		expect(event.message_id).toBe('msg-1');
		expect(event.content).toBe('Pog');
		expect(resolveChannelIdFromEvent(event)).toBe('42');
	});
});
