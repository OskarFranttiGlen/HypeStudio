import type { SupabaseClient } from '@supabase/supabase-js';
import type { HypeState } from '$lib/components/dashboard/studio-config';
import type { OverlayPlacement } from '$lib/overlay/params';
import {
	OVERLAY_BROADCAST_CHANNEL,
	defaultOverlayDecayConfig,
	isDevOverlayUser,
	type OverlayBroadcastMessage,
	type OverlayDecayConfig,
	type OverlayStatePayload
} from '$lib/overlay/session';
import {
	OVERLAY_SYNC_POLL_MS,
	shouldPollOverlay,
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
	onPlacementChange?: (placement: OverlayPlacement) => void;
	/** Fires when the synced session id changes (or ends) so callers can refresh SSR data. */
	onSessionChange?: (sessionId: string | null) => void;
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
			onConnectionChange: () => {
				syncPoll();
			}
		});
	};

	const applyPayload = (payload: OverlayStatePayload): void => {
		if (payload.preview) return;
		options.callbacks.onPlacementChange?.(payload.placement);
		const updatedAtMs = payload.updatedAt ? Date.parse(payload.updatedAt) : NaN;
		const holdMs = parseSimulatedUntil(payload.simulatedUntil);
		// Poll is source of truth for demos/admin simulate. Soft-decay ages from the
		// last successful poll (now), not the possibly-stale DB updated_at — otherwise
		// a simulate sample older than the decay window paints idle immediately.
		const authorityAt =
			(holdMs !== null && holdMs > now()) || payload.live
				? now()
				: Number.isFinite(updatedAtMs)
					? updatedAtMs
					: now();
		setAuthority(
			payload.score,
			payload.state,
			authorityAt,
			decayConfigFromPayload(payload),
			payload.simulatedUntil
		);

		const nextSessionId = payload.sessionId ?? null;
		if (nextSessionId && nextSessionId !== sessionId) {
			startSubscription(nextSessionId);
			options.callbacks.onSessionChange?.(nextSessionId);
			return;
		}
		if (!nextSessionId && sessionId) {
			stopSubscription();
			sessionId = null;
			options.callbacks.onSessionChange?.(null);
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
		if (stopped || !shouldPollOverlay()) return;
		if (pollTimer === null) {
			pollTimer = setInterval(() => {
				void pollOnce();
			}, OVERLAY_SYNC_POLL_MS);
			void pollOnce();
		}
	};

	const channel = new BroadcastChannel(OVERLAY_BROADCAST_CHANNEL);
	channel.onmessage = (event: MessageEvent<OverlayBroadcastMessage>) => {
		const msg = event.data;
		if (!msg || msg.type !== 'hype' || msg.userId !== options.userId) return;
		setAuthority(msg.score, msg.state, now());
	};

	/** OBS/CEF can suspend hidden pages; resync immediately when the source becomes visible. */
	const onVisibilityChange = (): void => {
		if (stopped || typeof document === 'undefined') return;
		if (document.visibilityState !== 'visible') return;
		void pollOnce();
		if (sessionId && !isDevOverlayUser(options.userId)) startSubscription(sessionId);
	};

	if (typeof document !== 'undefined') {
		document.addEventListener('visibilitychange', onVisibilityChange);
	}

	emitDisplay();
	startDecayTick();
	if (sessionId) startSubscription(sessionId);
	syncPoll();

	return {
		stop: () => {
			stopped = true;
			channel.close();
			if (typeof document !== 'undefined') {
				document.removeEventListener('visibilitychange', onVisibilityChange);
			}
			if (pollTimer !== null) clearInterval(pollTimer);
			stopDecayTick();
			stopSubscription();
		}
	};
}
