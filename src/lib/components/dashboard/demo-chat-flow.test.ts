import { describe, expect, it } from 'vitest';
import { demoChatForState } from './demo-stream-mock';
import { demoChatFlowIntervalMs, flowedChatLines } from './demo-chat-flow';

describe('demo-chat-flow', () => {
	it('drips chat lines in order as visible count grows', () => {
		const source = demoChatForState('feral');
		expect(flowedChatLines(source, 0)).toEqual([]);
		expect(flowedChatLines(source, 1)).toHaveLength(1);
		expect(flowedChatLines(source, 1)[0]?.text).toMatch(/AAAAAAAAAAAA/i);
		expect(flowedChatLines(source, 3)).toHaveLength(3);
		expect(flowedChatLines(source, 99)).toHaveLength(source.length);
	});

	it('uses a faster drip when chat is denser', () => {
		expect(demoChatFlowIntervalMs(3)).toBeGreaterThan(demoChatFlowIntervalMs(7));
	});
});
