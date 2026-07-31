import { afterEach, describe, expect, it, vi } from 'vitest';

const { postSimulateChat } = vi.hoisted(() => ({
	postSimulateChat: vi.fn()
}));

vi.mock('./admin-simulate-panel', () => ({ postSimulateChat }));

import { AUTO_MESSAGE_COUNT, createChatSimulator } from './admin-chat-simulator.svelte';

describe('createChatSimulator', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('defaults to auto message count and omits count override', async () => {
		postSimulateChat.mockResolvedValueOnce({
			ok: true,
			messagesSent: 45,
			state: 'hyped',
			score: 90
		});
		const sim = createChatSimulator(
			() => 'user-1',
			() => false
		);
		expect(sim.count).toBe(AUTO_MESSAGE_COUNT);
		await sim.sendWave();
		expect(postSimulateChat).toHaveBeenCalledWith('user-1', 'hyped', undefined);
		sim.destroy();
	});

	it('sends explicit count when overridden', async () => {
		postSimulateChat.mockResolvedValueOnce({
			ok: true,
			messagesSent: 20,
			state: 'active',
			score: 30
		});
		const sim = createChatSimulator(
			() => 'user-1',
			() => false
		);
		sim.count = 20;
		await sim.sendWave();
		expect(postSimulateChat).toHaveBeenCalledWith('user-1', 'hyped', 20);
		sim.destroy();
	});

	it('queues a follow-up wave when live and busy', async () => {
		let resolveFirst:
			| ((value: { ok: true; messagesSent: number; state: string; score: number }) => void)
			| undefined;
		postSimulateChat
			.mockImplementationOnce(
				() =>
					new Promise((resolve) => {
						resolveFirst = resolve;
					})
			)
			.mockResolvedValueOnce({ ok: true, messagesSent: 20, state: 'active', score: 30 });

		const sim = createChatSimulator(
			() => 'user-1',
			() => false
		);
		sim.count = 20;

		const livePromise = sim.toggleLive();
		await Promise.resolve();
		expect(sim.busy).toBe(true);
		expect(sim.live).toBe(true);

		// Second tick while first wave is in flight should queue.
		void sim.sendWave();
		resolveFirst?.({ ok: true, messagesSent: 20, state: 'active', score: 30 });
		await livePromise;
		await vi.waitFor(() => {
			expect(postSimulateChat.mock.calls.length).toBeGreaterThanOrEqual(2);
		});
		sim.destroy();
	});

	it('destroy stops live timers', async () => {
		vi.useFakeTimers();
		postSimulateChat.mockResolvedValue({ ok: true, messagesSent: 5, state: 'calm', score: 5 });
		const sim = createChatSimulator(
			() => 'user-1',
			() => false
		);
		await sim.toggleLive();
		expect(sim.live).toBe(true);
		sim.destroy();
		expect(sim.live).toBe(false);
		const calls = postSimulateChat.mock.calls.length;
		await vi.advanceTimersByTimeAsync(5000);
		expect(postSimulateChat.mock.calls.length).toBe(calls);
		vi.useRealTimers();
	});
});
