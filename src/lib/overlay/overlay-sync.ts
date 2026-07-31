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
	onDecayChange?: (decay: OverlayDecayConfig) => void;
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
	let inFlight = false;
	let pollGeneration = 0;
	let lastAuthorityMs = 0;
	let decay = decayConfigFromPayload(options.initial);
	let heldUntilMs = parseSimulatedUntil(options.initial.simulatedUntil);
	const initialUpdatedAt = options.initial.updatedAt
		? Date.parse(options.initial.updatedAt) || now()
		: now();
	let authority = authorityFromSample(
		options.initial.score,
		options.initial.state,
		initialUpdatedAt,
		decay,
		heldUntilMs
	);
	lastAuthorityMs = authority.updatedAtMs;

	const emitDisplay = (): void => {
		const display = softDecayHype(authority, now());
		options.callbacks.onUpdate(display.state, display.score);
	};

	const setAuthority = (
		score: number,
		state: HypeState | undefined,
		updatedAtMs: number | null | undefined,
		nextDecay?: OverlayDecayConfig,
		simulatedUntil?: string | null,
		force = false
	): void => {
		if (stopped) return;
		if (nextDecay) decay = nextDecay;
		if (simulatedUntil !== undefined) {
			heldUntilMs = parseSimulatedUntil(simulatedUntil);
		}
		const at = updatedAtMs ?? now();
		// Ignore stale samples (out-of-order polls / late Realtime) unless forced.
		if (!force && Number.isFinite(at) && at < lastAuthorityMs) return;
		lastAuthorityMs = Number.isFinite(at) ? at : now();
		authority = authorityFromSample(score, state, lastAuthorityMs, decay, heldUntilMs);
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
				setAuthority(score, state, updatedAtMs ?? now(), undefined, simulatedUntil);
			},
			onConnectionChange: () => {
				void pollOnce();
			}
		});
	};

	const applyPayload = (payload: OverlayStatePayload): void => {
		if (stopped) return;
		// Error/fallback preview payloads must not clobber live state.
		if (payload.preview) return;
		options.callbacks.onPlacementChange?.(payload.placement);
		const nextDecay = decayConfigFromPayload(payload);
		options.callbacks.onDecayChange?.(nextDecay);
		const updatedAtMs = payload.updatedAt ? Date.parse(payload.updatedAt) : NaN;
		const holdMs = parseSimulatedUntil(payload.simulatedUntil);
		// Anchor decay to the DB write time so dashboard + OBS stay 1:1.
		// Active simulate holds still freeze via softDecay heldUntilMs.
		const authorityAt =
			holdMs !== null && holdMs > now()
				? now()
				: Number.isFinite(updatedAtMs)
					? updatedAtMs
					: now();
		setAuthority(payload.score, payload.state, authorityAt, nextDecay, payload.simulatedUntil);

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
	};

	const pollOnce = async (): Promise<void> => {
		if (stopped || inFlight) return;
		inFlight = true;
		const generation = ++pollGeneration;
		try {
			const payload = await options.fetchState();
			if (stopped || generation !== pollGeneration) return;
			applyPayload(payload);
		} catch {
			/* keep last known state */
		} finally {
			inFlight = false;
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

	let channel: BroadcastChannel | null = null;
	try {
		channel = new BroadcastChannel(OVERLAY_BROADCAST_CHANNEL);
		channel.onmessage = (event: MessageEvent<OverlayBroadcastMessage>) => {
			const msg = event.data;
			if (!msg || msg.type !== 'hype' || msg.userId !== options.userId) return;
			// Only force-apply manual preview broadcasts; live overrides
			// would arrive via Realtime/poll with proper updatedAt anchoring.
			if (!msg.preview) return;
			setAuthority(msg.score, msg.state, now(), undefined, undefined, true);
		};
	} catch {
		/* BroadcastChannel unavailable (SSR / some embeds) */
	}

	/** OBS/CEF can suspend hidden pages; resync immediately when the source becomes visible. */
	const onVisibilityChange = (): void => {
		if (stopped || typeof document === 'undefined') return;
		if (document.visibilityState !== 'visible') return;
		void pollOnce();
		if (sessionId && !isDevOverlayUser(options.userId)) startSubscription(sessionId);
	};

	const onFocus = (): void => {
		if (stopped) return;
		void pollOnce();
	};

	if (typeof document !== 'undefined') {
		document.addEventListener('visibilitychange', onVisibilityChange);
	}
	if (typeof window !== 'undefined') {
		window.addEventListener('focus', onFocus);
	}

	emitDisplay();
	startDecayTick();
	if (sessionId) startSubscription(sessionId);
	syncPoll();

	return {
		stop: () => {
			stopped = true;
			pollGeneration += 1;
			channel?.close();
			channel = null;
			if (typeof document !== 'undefined') {
				document.removeEventListener('visibilitychange', onVisibilityChange);
			}
			if (typeof window !== 'undefined') {
				window.removeEventListener('focus', onFocus);
			}
			if (pollTimer !== null) clearInterval(pollTimer);
			stopDecayTick();
			stopSubscription();
		}
	};
}
