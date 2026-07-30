import { describe, expect, it } from 'vitest';
import {
	createDemoChatMessage,
	createInitialChatMessages,
	DEMO_CHAT_POOL,
	nextChatTemplateIndex,
	pushDemoChatMessage
} from './hero-stream-chat';

describe('hero-stream-chat', () => {
	it('creates initial messages from the pool', () => {
		const messages = createInitialChatMessages(3);
		expect(messages).toHaveLength(3);
		expect(messages[0]?.username).toBe(DEMO_CHAT_POOL[0]!.username);
	});

	it('appends messages and trims to max', () => {
		let messages = createInitialChatMessages(8);
		messages = pushDemoChatMessage(messages, 8, 99, 8);
		expect(messages).toHaveLength(8);
		expect(messages.at(-1)?.username).toBe('raidWave');
	});

	it('cycles template index', () => {
		const last = DEMO_CHAT_POOL.length - 1;
		expect(nextChatTemplateIndex(last)).toBe(0);
		expect(createDemoChatMessage(0, 1).badge).toBeUndefined();
		expect(createDemoChatMessage(3, 1).badge).toBe('mod');
	});
});
