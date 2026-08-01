import { describe, expect, it } from 'vitest';
import { demoChatForState } from './demo-stream-mock';
import {
	DEMO_CHAT_WINDOW_SIZE,
	demoChatFlowIntervalMs,
	flowedChatLines,
	loopingChatWindow
} from './demo-chat-flow';

describe('demo-chat-flow', () => {
	it('drips chat lines in order as visible count grows', () => {
		const source = demoChatForState('feral');
		expect(flowedChatLines(source, 0)).toEqual([]);
		expect(flowedChatLines(source, 1)).toHaveLength(1);
		expect(flowedChatLines(source, 1)[0]?.text).toMatch(/AAAAAAAAAAAA/i);
		expect(flowedChatLines(source, 3)).toHaveLength(3);
		expect(flowedChatLines(source, 99)).toHaveLength(source.length);
	});

	it('loops chat forever with unique ids and a capped window', () => {
		const source = demoChatForState('active');
		const firstLap = loopingChatWindow(source, source.length, DEMO_CHAT_WINDOW_SIZE);
		expect(firstLap).toHaveLength(source.length);
		expect(firstLap[0]?.id).toBe(`${source[0]?.id}-t0`);

		const looped = loopingChatWindow(source, source.length + 1, DEMO_CHAT_WINDOW_SIZE);
		expect(looped.at(-1)?.text).toBe(source[0]?.text);
		expect(looped.at(-1)?.id).toBe(`${source[0]?.id}-t${source.length}`);
		expect(looped.at(-1)?.id).not.toBe(firstLap[0]?.id);

		const longRun = loopingChatWindow(source, 40, 8);
		expect(longRun).toHaveLength(8);
	});

	it('uses a faster drip for louder hype states', () => {
		expect(demoChatFlowIntervalMs('idle')).toBeGreaterThan(demoChatFlowIntervalMs('active'));
		expect(demoChatFlowIntervalMs('active')).toBeGreaterThan(demoChatFlowIntervalMs('hyped'));
		expect(demoChatFlowIntervalMs('hyped')).toBeGreaterThan(demoChatFlowIntervalMs('feral'));
	});
});
