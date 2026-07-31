import { HYPE_STATES, type HypeState } from '$lib/components/dashboard/studio-config';
import type { OverlayDecayConfig } from '$lib/overlay/session';

/** Dashboard live-view cadence. API polling stays independent from Realtime health. */
export const DASHBOARD_SESSION_POLL_MS = 1_000;

export interface OverlayPollPayload {
	state: HypeState;
	score: number;
	sessionId: string | null;
	decay?: OverlayDecayConfig;
}

function parseDecayConfig(value: unknown): OverlayDecayConfig | null {
	if (!value || typeof value !== 'object') return null;
	const row = value as Record<string, unknown>;
	const thresholds =
		row.thresholds && typeof row.thresholds === 'object'
			? (row.thresholds as Record<string, unknown>)
			: null;
	const values = [row.windowSeconds, thresholds?.t1, thresholds?.t2, thresholds?.t3];
	if (!values.every((entry) => typeof entry === 'number' && Number.isFinite(entry))) return null;
	const [windowSeconds, t1, t2, t3] = values as [number, number, number, number];
	return { windowSeconds, thresholds: { t1, t2, t3 } };
}

/** Minimal validation of /api/overlay/[userId] payloads for dashboard polling. */
export function parseOverlayPollPayload(body: unknown): OverlayPollPayload | null {
	if (!body || typeof body !== 'object') return null;
	const row = body as Record<string, unknown>;
	if (row.preview === true) return null;
	if (typeof row.state !== 'string' || !(HYPE_STATES as readonly string[]).includes(row.state)) {
		return null;
	}
	const score = Number(row.score);
	if (!Number.isFinite(score)) return null;
	const decay = parseDecayConfig(row.decay);
	return {
		state: row.state as HypeState,
		score,
		sessionId: typeof row.sessionId === 'string' && row.sessionId.length > 0 ? row.sessionId : null,
		...(decay ? { decay } : {})
	};
}

/** True when the polled session differs from what the layout SSR currently knows. */
export function sessionMismatch(current: string | null, discovered: string | null): boolean {
	return current !== discovered;
}

export interface DashboardSessionPollOptions {
	userId: string;
	intervalMs?: number;
	requestTimeoutMs?: number;
	fetchImpl?: typeof fetch;
	onPayload: (payload: OverlayPollPayload) => void;
	documentRef?: Document | null;
	windowRef?: Window | null;
}

/**
 * Poll the same overlay API OBS uses. This intentionally avoids Realtime,
 * cached layout data, soft-decay, and session subscriptions on the dashboard.
 */
export function startDashboardSessionPoll(options: DashboardSessionPollOptions): {
	stop: () => void;
} {
	const fetchImpl = options.fetchImpl ?? fetch;
	const intervalMs = options.intervalMs ?? DASHBOARD_SESSION_POLL_MS;
	const requestTimeoutMs = options.requestTimeoutMs ?? 3_000;
	const doc = options.documentRef === undefined ? globalThis.document : options.documentRef;
	const win = options.windowRef === undefined ? globalThis.window : options.windowRef;
	let stopped = false;
	let timer: ReturnType<typeof setTimeout> | null = null;
	let currentAbort: AbortController | null = null;
	let inFlight = false;

	const clearTimer = (): void => {
		if (timer !== null) {
			clearTimeout(timer);
			timer = null;
		}
	};

	const schedule = (): void => {
		clearTimer();
		if (!stopped) timer = setTimeout(() => void tick(), intervalMs);
	};

	const tick = async (): Promise<void> => {
		if (stopped || inFlight) {
			if (!stopped) schedule();
			return;
		}
		inFlight = true;
		const abort = new AbortController();
		currentAbort = abort;
		const requestTimeout = setTimeout(() => abort.abort(), requestTimeoutMs);
		try {
			const res = await fetchImpl(`/api/overlay/${options.userId}`, {
				cache: 'no-store',
				signal: abort.signal
			});
			if (res.ok) {
				const parsed = parseOverlayPollPayload(await res.json());
				if (parsed) {
					options.onPayload(parsed);
				}
			}
		} catch {
			/* retry next interval */
		} finally {
			clearTimeout(requestTimeout);
			if (currentAbort === abort) currentAbort = null;
			inFlight = false;
			if (!stopped) schedule();
		}
	};

	const onVisible = (): void => {
		if (stopped) return;
		if (doc && doc.visibilityState !== 'visible') return;
		clearTimer();
		void tick();
	};

	if (doc) doc.addEventListener('visibilitychange', onVisible);
	if (win) win.addEventListener('focus', onVisible);

	void tick();

	return {
		stop: () => {
			stopped = true;
			clearTimer();
			currentAbort?.abort();
			currentAbort = null;
			if (doc) doc.removeEventListener('visibilitychange', onVisible);
			if (win) win.removeEventListener('focus', onVisible);
		}
	};
}
