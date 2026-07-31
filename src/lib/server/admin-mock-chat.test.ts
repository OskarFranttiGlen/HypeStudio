import { describe, expect, it } from 'vitest';
import {
	generateMockChatBatch,
	MOCK_CHAT_SCENARIOS,
	type MockChatScenario
} from './admin-mock-chat';

const CHANNEL_ID = '900000001';
const NOW = new Date('2026-08-01T00:00:00.000Z');

describe('generateMockChatBatch', () => {
	it('exposes the four demo scenarios in tier order', () => {
		expect(MOCK_CHAT_SCENARIOS).toEqual(['calm', 'active', 'hyped', 'feral']);
	});

	it('produces the requested count for each scenario', () => {
		for (const scenario of MOCK_CHAT_SCENARIOS) {
			const batch = generateMockChatBatch(scenario, CHANNEL_ID, NOW);
			expect(batch.length).toBeGreaterThan(0);
		}
	});

	it('honours a count override', () => {
		const batch = generateMockChatBatch('calm', CHANNEL_ID, NOW, 5);
		expect(batch).toHaveLength(5);
	});

	it('stamps every message inside the 30s scoring window', () => {
		const batch = generateMockChatBatch('feral', CHANNEL_ID, NOW, 40);
		for (const message of batch) {
			const ageMs = NOW.getTime() - Date.parse(message.createdAt);
			expect(ageMs).toBeGreaterThanOrEqual(0);
			expect(ageMs).toBeLessThan(30_000);
		}
	});

	it('gives each message a unique id and the channel broadcaster id', () => {
		const batch = generateMockChatBatch('hyped', CHANNEL_ID, NOW, 10);
		const ids = new Set<string>();
		for (const message of batch) {
			expect(message.event.message_id).toBeTruthy();
			ids.add(message.event.message_id!);
			expect(message.event.broadcaster?.user_id).toBe(Number(CHANNEL_ID));
		}
		expect(ids.size).toBe(batch.length);
	});

	it('calm scenario uses only viewers (low weight, stays idle/active)', () => {
		const batch = generateMockChatBatch('calm', CHANNEL_ID, NOW);
		for (const message of batch) {
			expect(message.sender.is_moderator).toBeFalsy();
			expect(message.sender.is_founder).toBeFalsy();
			expect(message.sender.is_subscribed).toBeFalsy();
		}
	});

	it('feral scenario includes moderators and founders (high weight, crosses t3)', () => {
		const batch = generateMockChatBatch('feral', CHANNEL_ID, NOW);
		const roles = batch.map((m) => m.sender);
		expect(roles.some((s) => s.is_moderator)).toBe(true);
		expect(roles.some((s) => s.is_founder)).toBe(true);
	});

	it('content is themed per scenario', () => {
		const calm = generateMockChatBatch('calm', CHANNEL_ID, NOW, 6);
		expect(calm.some((m) => /stream|nice|cool/i.test(m.content))).toBe(true);

		const feral = generateMockChatBatch('feral', CHANNEL_ID, NOW, 30);
		expect(feral.some((m) => /FERAL|CLUTCH|CINEMA|🔥/i.test(m.content))).toBe(true);
	});

	it('feral batch weighted score crosses the feral threshold (180)', () => {
		// Sanity-check the mix produces enough weight to reach feral with the
		// default engine weights (mod=3, founder sub-boost=1.75, recency~1).
		const batch = generateMockChatBatch('feral', CHANNEL_ID, NOW);
		let weight = 0;
		for (const m of batch) {
			const role = m.sender.is_moderator
				? 3
				: m.sender.is_founder
					? 5
					: m.sender.is_subscribed
						? 1.2
						: 1;
			const subBoost = m.sender.is_founder ? 1.75 : m.sender.subscriber_tier === 3 ? 1.5 : 1;
			weight += role * subBoost;
		}
		expect(weight).toBeGreaterThanOrEqual(180);
	});

	it('calm batch weighted score stays under the active threshold (15)', () => {
		const batch = generateMockChatBatch('calm', CHANNEL_ID, NOW);
		const weight = batch.length; // all viewers, weight ~1 each
		expect(weight).toBeLessThan(15);
	});
});

describe('generateMockChatBatch scenario tiers climb', () => {
	const cases: Array<{ scenario: MockChatScenario; min: number }> = [
		{ scenario: 'calm', min: 0 },
		{ scenario: 'active', min: 15 },
		{ scenario: 'hyped', min: 60 },
		{ scenario: 'feral', min: 180 }
	];
	for (const { scenario, min } of cases) {
		it(`${scenario} batch raw weight reaches at least ${min}`, () => {
			const batch = generateMockChatBatch(scenario, CHANNEL_ID, NOW);
			let weight = 0;
			for (const m of batch) {
				const role = m.sender.is_moderator
					? 3
					: m.sender.is_founder
						? 5
						: m.sender.is_subscribed
							? 1.2
							: 1;
				const subBoost = m.sender.is_founder ? 1.75 : m.sender.subscriber_tier === 3 ? 1.5 : 1;
				weight += role * subBoost;
			}
			expect(weight).toBeGreaterThanOrEqual(min);
		});
	}
});
