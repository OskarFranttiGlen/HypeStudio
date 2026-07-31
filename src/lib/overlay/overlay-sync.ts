import type { SupabaseClient } from '@supabase/supabase-js';
import type { HypeState } from '$lib/components/dashboard/studio-config';
import {
	OVERLAY_BROADCAST_CHANNEL,
	defaultOverlayDecayConfig,
	isDevOverlayUser,
	type OverlayBroadcastMessage,
	type OverlayDecayConfig,
	type OverlayStatePayload
} from '$lib/overlay/session';
import {
	OVERLAY_FALLBACK_POLL_MS,
	shouldPollFallback,
	subscribeOverlayHypeStates,
	type OverlayHypeSubscription
} from '$lib/overlay/realtime';
import {
	SOFT_DECAY_TICK_MS,
	softDecayHype,
	type SoftDecayAuthority
} from '$lib/overlay/soft-decay';

export interface OverlaySyncCallbacks {
	onUpdate: (state: HypeState, score: number) => void;
}

export interface OverlaySyncOptions {
	userId: string;
	initial: OverlayStatePayload;
	fetchState: () => Promise<OverlayStatePayload>;
	supabase: SupabaseClient;
	callbacks: OverlaySyncCallbacks;
	now?: () => number;
}

export interface OverlaySyncHandle {
	stop: () => void;
}

function decayConfigFromPayload(payload: OverlayStatePayload): OverlayDecayConfig {
	return payload.decay ?? defaultOverlayDecayConfig();
}

function authorityFromSample(
	score: number,
	updatedAtMs: number,
	decay: OverlayDecayConfig
): SoftDecayAuthority {
	return {
		score,
		updatedAtMs,
		windowSeconds: decay.windowSeconds,
		thresholds: decay.thresholds
	};
}

export function startOverlaySync(options: OverlaySyncOptions): OverlaySyncHandle {
	const now = options.now ?? Date.now;
	let sessionId = options.initial.sessionId ?? null;
	let realtimeConnected = false;
	let subscription: OverlayHypeSubscription | null = null;
	let pollTimer: ReturnType<typeof setInterval> | null = null;
	let decayTimer: ReturnType<typeof setInterval> | null = null;
	let stopped = false;
	let decay = decayConfigFromPayload(options.initial);
	let authority = authorityFromSample(
		options.initial.score,
		options.initial.updatedAt ? Date.parse(options.initial.updatedAt) || now() : now(),
		decay
	);

	const emitDisplay = (): void => {
		const display = softDecayHype(authority, now());
		options.callbacks.onUpdate(display.state, display.score);
	};

	const setAuthority = (
		score: number,
		updatedAtMs: number | null | undefined,
		nextDecay?: OverlayDecayConfig
	): void => {
		if (nextDecay) decay = nextDecay;
		authority = authorityFromSample(score, updatedAtMs ?? now(), decay);
		emitDisplay();
	};

	const stopDecayTick = (): void => {
		if (decayTimer !== null) {
			clearInterval(decayTimer);
			decayTimer = null;
		}
	};

	const startDecayTick = (): void => {
		if (stopped || decayTimer !== null) return;
		decayTimer = setInterval(() => {
			if (!stopped) emitDisplay();
		}, SOFT_DECAY_TICK_MS);
	};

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
			onUpdate: (_state, score, updatedAtMs) => {
				setAuthority(score, updatedAtMs);
			},
			onConnectionChange: (connected) => {
				realtimeConnected = connected;
				syncPoll();
			}
		});
	};

	const applyPayload = (payload: OverlayStatePayload): void => {
		if (payload.preview) return;
		const updatedAtMs = payload.updatedAt ? Date.parse(payload.updatedAt) : NaN;
		setAuthority(
			payload.score,
			Number.isFinite(updatedAtMs) ? updatedAtMs : now(),
			decayConfigFromPayload(payload)
		);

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
		setAuthority(msg.score, now());
	};

	emitDisplay();
	startDecayTick();
	if (sessionId) startSubscription(sessionId);
	syncPoll();

	return {
		stop: () => {
			stopped = true;
			channel.close();
			if (pollTimer !== null) clearInterval(pollTimer);
			stopDecayTick();
			stopSubscription();
		}
	};
}
