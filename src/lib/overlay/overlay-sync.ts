import type { SupabaseClient } from '@supabase/supabase-js';
import type { HypeState } from '$lib/components/dashboard/studio-config';
import {
	OVERLAY_BROADCAST_CHANNEL,
	isDevOverlayUser,
	type OverlayBroadcastMessage,
	type OverlayStatePayload
} from '$lib/overlay/session';
import {
	OVERLAY_FALLBACK_POLL_MS,
	shouldPollFallback,
	subscribeOverlayHypeStates,
	type OverlayHypeSubscription
} from '$lib/overlay/realtime';

export interface OverlaySyncCallbacks {
	onUpdate: (state: HypeState, score: number) => void;
}

export interface OverlaySyncOptions {
	userId: string;
	initial: OverlayStatePayload;
	fetchState: () => Promise<OverlayStatePayload>;
	supabase: SupabaseClient;
	callbacks: OverlaySyncCallbacks;
}

export interface OverlaySyncHandle {
	stop: () => void;
}

export function startOverlaySync(options: OverlaySyncOptions): OverlaySyncHandle {
	let sessionId = options.initial.sessionId ?? null;
	let realtimeConnected = false;
	let subscription: OverlayHypeSubscription | null = null;
	let pollTimer: ReturnType<typeof setInterval> | null = null;
	let stopped = false;

	const stopSubscription = (): void => {
		subscription?.stop();
		subscription = null;
		realtimeConnected = false;
	};

	const startSubscription = (nextSessionId: string): void => {
		if (stopped || isDevOverlayUser(options.userId)) return;
		stopSubscription();
		sessionId = nextSessionId;
		subscription = subscribeOverlayHypeStates(options.supabase, {
			sessionId: nextSessionId,
			onUpdate: options.callbacks.onUpdate,
			onConnectionChange: (connected) => {
				realtimeConnected = connected;
				syncPoll();
			}
		});
	};

	const applyPayload = (payload: OverlayStatePayload): void => {
		if (payload.preview) return;
		options.callbacks.onUpdate(payload.state, payload.score);

		const nextSessionId = payload.sessionId ?? null;
		if (nextSessionId && nextSessionId !== sessionId) {
			startSubscription(nextSessionId);
			return;
		}
		if (!nextSessionId && sessionId) {
			stopSubscription();
			sessionId = null;
		}
		syncPoll();
	};

	const pollOnce = async (): Promise<void> => {
		try {
			const payload = await options.fetchState();
			applyPayload(payload);
		} catch {
			/* keep last known state */
		}
	};

	const syncPoll = (): void => {
		if (stopped) return;
		const needsPoll = shouldPollFallback(realtimeConnected, sessionId);
		if (needsPoll && pollTimer === null) {
			pollTimer = setInterval(() => {
				void pollOnce();
			}, OVERLAY_FALLBACK_POLL_MS);
			void pollOnce();
			return;
		}
		if (!needsPoll && pollTimer !== null) {
			clearInterval(pollTimer);
			pollTimer = null;
		}
	};

	const channel = new BroadcastChannel(OVERLAY_BROADCAST_CHANNEL);
	channel.onmessage = (event: MessageEvent<OverlayBroadcastMessage>) => {
		const msg = event.data;
		if (!msg || msg.type !== 'hype' || msg.userId !== options.userId) return;
		options.callbacks.onUpdate(msg.state, msg.score);
	};

	if (sessionId) startSubscription(sessionId);
	syncPoll();

	return {
		stop: () => {
			stopped = true;
			channel.close();
			if (pollTimer !== null) clearInterval(pollTimer);
			stopSubscription();
		}
	};
}
