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

function parseSimulatedUntil(iso: string | null | undefined): number | null {
	if (!iso) return null;
	const ms = Date.parse(iso);
	return Number.isFinite(ms) ? ms : null;
}

function decayConfigFromPayload(payload: OverlayStatePayload): OverlayDecayConfig {
	return payload.decay ?? defaultOverlayDecayConfig();
}

function authorityFromSample(
	score: number,
	state: HypeState | undefined,
	updatedAtMs: number,
	decay: OverlayDecayConfig,
	simulatedUntilMs?: number | null
): SoftDecayAuthority {
	return {
		score,
		...(state ? { state } : {}),
		updatedAtMs,
		windowSeconds: decay.windowSeconds,
		thresholds: decay.thresholds,
		...(simulatedUntilMs ? { heldUntilMs: simulatedUntilMs } : {})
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
	let heldUntilMs = parseSimulatedUntil(options.initial.simulatedUntil);
	let authority = authorityFromSample(
		options.initial.score,
		options.initial.state,
		options.initial.updatedAt ? Date.parse(options.initial.updatedAt) || now() : now(),
		decay,
		heldUntilMs
	);

	const emitDisplay = (): void => {
		const display = softDecayHype(authority, now());
		options.callbacks.onUpdate(display.state, display.score);
	};

	const setAuthority = (
		score: number,
		state: HypeState | undefined,
		updatedAtMs: number | null | undefined,
		nextDecay?: OverlayDecayConfig,
		simulatedUntil?: string | null
	): void => {
		if (nextDecay) decay = nextDecay;
		if (simulatedUntil !== undefined) {
			heldUntilMs = parseSimulatedUntil(simulatedUntil);
		}
		authority = authorityFromSample(score, state, updatedAtMs ?? now(), decay, heldUntilMs);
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
			onUpdate: (state, score, updatedAtMs, simulatedUntil) => {
				setAuthority(score, state, updatedAtMs, undefined, simulatedUntil);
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
			payload.state,
			Number.isFinite(updatedAtMs) ? updatedAtMs : now(),
			decayConfigFromPayload(payload),
			payload.simulatedUntil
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
		setAuthority(msg.score, msg.state, now());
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
