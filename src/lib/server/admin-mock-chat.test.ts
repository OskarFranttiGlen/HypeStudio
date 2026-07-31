import { describe, expect, it } from 'vitest';
import {
	generateMockChatBatch,
	MOCK_CHAT_SCENARIOS,
	maxCountForWindow,
	scenarioDefaultCount,
	scoreMockChatBatch,
	type MockChatScenario
} from './admin-mock-chat';

const CHANNEL_ID = '900000001';
const NOW = new Date('2026-08-01T00:00:00.000Z');

describe('generateMockChatBatch', () => {
	it('exposes the four demo scenarios in tier order', () => {
		expect(MOCK_CHAT_SCENARIOS).toEqual(['calm', 'active', 'hyped', 'feral']);
	});

	it('produces the scenario default count for each scenario', () => {
		for (const scenario of MOCK_CHAT_SCENARIOS) {
			const batch = generateMockChatBatch(scenario, CHANNEL_ID, NOW);
			expect(batch).toHaveLength(scenarioDefaultCount(scenario));
		}
	});

	it('honours a count override clamped to the scoring window', () => {
		const batch = generateMockChatBatch('calm', CHANNEL_ID, NOW, 5);
		expect(batch).toHaveLength(5);
		expect(maxCountForWindow(30)).toBe(600);
		const clamped = generateMockChatBatch('feral', CHANNEL_ID, NOW, 10_000, 1);
		expect(clamped.length).toBeLessThanOrEqual(maxCountForWindow(1));
	});

	it('stamps every message inside the scoring window', () => {
		const batch = generateMockChatBatch('feral', CHANNEL_ID, NOW);
		for (const message of batch) {
			const ageMs = NOW.getTime() - Date.parse(message.createdAt);
			expect(ageMs).toBeGreaterThanOrEqual(0);
			expect(ageMs).toBeLessThan(30_000);
		}
	});

	it('gives each message a unique id and the channel broadcaster id', () => {
		const a = generateMockChatBatch('hyped', CHANNEL_ID, NOW, 10);
		const b = generateMockChatBatch('hyped', CHANNEL_ID, NOW, 10);
		const ids = new Set([...a, ...b].map((m) => m.event.message_id!));
		expect(ids.size).toBe(a.length + b.length);
		for (const message of a) {
			expect(message.event.broadcaster?.user_id).toBe(Number(CHANNEL_ID));
		}
	});

	it('calm scenario uses only viewers', () => {
		const batch = generateMockChatBatch('calm', CHANNEL_ID, NOW);
		for (const message of batch) {
			expect(message.sender.is_moderator).toBeFalsy();
			expect(message.sender.is_founder).toBeFalsy();
			expect(message.sender.is_subscribed).toBeFalsy();
		}
	});

	it('feral scenario includes moderators and founders', () => {
		const batch = generateMockChatBatch('feral', CHANNEL_ID, NOW);
		const roles = batch.map((m) => m.sender);
		expect(roles.some((s) => s.is_moderator)).toBe(true);
		expect(roles.some((s) => s.is_founder)).toBe(true);
	});
});

describe('scoreMockChatBatch real engine tiers', () => {
	const expected: Record<MockChatScenario, 'idle' | 'active' | 'hyped' | 'feral'> = {
		calm: 'idle',
		active: 'active',
		hyped: 'hyped',
		feral: 'feral'
	};

	for (const scenario of MOCK_CHAT_SCENARIOS) {
		it(`${scenario} default batch resolves to ${expected[scenario]} via computeWindowScore`, () => {
			const batch = generateMockChatBatch(scenario, CHANNEL_ID, NOW);
			const { state, score } = scoreMockChatBatch(batch, NOW);
			expect(state).toBe(expected[scenario]);
			expect(score).toBeGreaterThan(0);
		});
	}
});
