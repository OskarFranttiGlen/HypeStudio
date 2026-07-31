import { MOCK_CHAT_SCENARIOS, type MockChatScenario } from '$lib/admin/mock-chat-scenarios';
import { postSimulateChat, type SimulateChatResult } from './admin-simulate-panel';

export { MOCK_CHAT_SCENARIOS, type MockChatScenario };

/** 0 = use calibrated scenario default on the server. */
export const AUTO_MESSAGE_COUNT = 0;

export interface ChatSimulator {
	scenario: MockChatScenario;
	count: number;
	rateMs: number;
	busy: boolean;
	live: boolean;
	result: SimulateChatResult | null;
	liveLabel: string;
	sendWave: () => Promise<void>;
	toggleLive: () => Promise<void>;
	stopLive: () => void;
	destroy: () => void;
	onRateChange: (value: number) => void;
}

export function createChatSimulator(
	getAuthUserId: () => string,
	isDisabled: () => boolean
): ChatSimulator {
	let scenario = $state<MockChatScenario>('hyped');
	let count = $state(AUTO_MESSAGE_COUNT);
	let rateMs = $state(1200);
	let busy = $state(false);
	let live = $state(false);
	let result = $state<SimulateChatResult | null>(null);
	let liveTimer: ReturnType<typeof setInterval> | null = null;
	let pendingLive = false;
	let destroyed = false;

	const liveLabel = $derived(live ? 'Stop live chat' : 'Start live chat');

	function stopLive(): void {
		if (liveTimer) {
			clearInterval(liveTimer);
			liveTimer = null;
		}
		live = false;
		pendingLive = false;
	}

	function destroy(): void {
		destroyed = true;
		stopLive();
	}

	async function sendWave(): Promise<void> {
		const authUserId = getAuthUserId();
		if (!authUserId || destroyed || isDisabled()) return;
		if (busy) {
			if (live) pendingLive = true;
			return;
		}
		busy = true;
		try {
			const override = count > 0 ? count : undefined;
			result = await postSimulateChat(authUserId, scenario, override);
		} catch {
			result = { ok: false, error: 'request_failed' };
		} finally {
			busy = false;
			if (!destroyed && pendingLive && live) {
				pendingLive = false;
				void sendWave();
			}
		}
	}

	async function toggleLive(): Promise<void> {
		if (live) {
			stopLive();
			return;
		}
		if (!getAuthUserId() || destroyed) return;
		live = true;
		await sendWave();
		if (!live || destroyed) return;
		liveTimer = setInterval(() => {
			void sendWave();
		}, rateMs);
	}

	function onRateChange(value: number): void {
		rateMs = value;
		if (live && liveTimer) {
			clearInterval(liveTimer);
			liveTimer = setInterval(() => void sendWave(), rateMs);
		}
	}

	return {
		get scenario() {
			return scenario;
		},
		set scenario(v: MockChatScenario) {
			scenario = v;
		},
		get count() {
			return count;
		},
		set count(v: number) {
			count = v;
		},
		get rateMs() {
			return rateMs;
		},
		set rateMs(v: number) {
			rateMs = v;
		},
		get busy() {
			return busy;
		},
		get live() {
			return live;
		},
		get result() {
			return result;
		},
		get liveLabel() {
			return liveLabel;
		},
		sendWave,
		toggleLive,
		stopLive,
		destroy,
		onRateChange
	};
}
