import { HYPE_STATES, type HypeState } from '$lib/components/dashboard/studio-config';

export const DASHBOARD_SESSION_POLL_MS = 5_000;
const LAST_HYPE_STORAGE_PREFIX = 'hype-studio:last-hype:';

export interface OverlayPollPayload {
	state: HypeState;
	score: number;
	sessionId: string | null;
}

/** Minimal validation of /api/overlay/[userId] payloads for dashboard polling. */
export function parseOverlayPollPayload(body: unknown): OverlayPollPayload | null {
	if (!body || typeof body !== 'object') return null;
	const row = body as Record<string, unknown>;
	if (typeof row.state !== 'string' || !(HYPE_STATES as readonly string[]).includes(row.state)) {
		return null;
	}
	const score = Number(row.score);
	if (!Number.isFinite(score)) return null;
	return {
		state: row.state as HypeState,
		score,
		sessionId: typeof row.sessionId === 'string' && row.sessionId.length > 0 ? row.sessionId : null
	};
}

/** True when the polled session differs from what the layout SSR currently knows. */
export function sessionMismatch(current: string | null, discovered: string | null): boolean {
	return current !== discovered;
}

/** Survive leaving /dashboard so remount can paint last known score before the first poll. */
export function persistLastHype(userId: string, payload: OverlayPollPayload): void {
	if (typeof sessionStorage === 'undefined') return;
	try {
		sessionStorage.setItem(`${LAST_HYPE_STORAGE_PREFIX}${userId}`, JSON.stringify(payload));
	} catch {
		/* private mode / quota */
	}
}

export function readLastHype(userId: string): OverlayPollPayload | null {
	if (typeof sessionStorage === 'undefined') return null;
	try {
		const raw = sessionStorage.getItem(`${LAST_HYPE_STORAGE_PREFIX}${userId}`);
		if (!raw) return null;
		return parseOverlayPollPayload(JSON.parse(raw) as unknown);
	} catch {
		return null;
	}
}

export interface DashboardSessionPollOptions {
	userId: string;
	intervalMs?: number;
	fetchImpl?: typeof fetch;
	onPayload: (payload: OverlayPollPayload) => void;
	/** Defaults to document/window — injectable for tests. */
	documentRef?: Document | null;
	windowRef?: Window | null;
}

/**
 * User-scoped backup poll for the dashboard. Realtime (session-filtered) is the
 * fast path; this keeps the store fresh and discovers sessions that appear after
 * page load (e.g. admin simulate) without a full reload.
 *
 * Also forces a poll when the tab becomes visible again — background tabs throttle
 * timers, which is why the dashboard lags after you leave and come back.
 */
export function startDashboardSessionPoll(options: DashboardSessionPollOptions): {
	stop: () => void;
} {
	const fetchImpl = options.fetchImpl ?? fetch;
	const intervalMs = options.intervalMs ?? DASHBOARD_SESSION_POLL_MS;
	const doc = options.documentRef === undefined ? globalThis.document : options.documentRef;
	const win = options.windowRef === undefined ? globalThis.window : options.windowRef;
	let stopped = false;
	let timer: ReturnType<typeof setTimeout> | null = null;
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
		try {
			const res = await fetchImpl(`/api/overlay/${options.userId}`, { cache: 'no-store' });
			if (res.ok) {
				const parsed = parseOverlayPollPayload(await res.json());
				if (parsed) {
					persistLastHype(options.userId, parsed);
					options.onPayload(parsed);
				}
			}
		} catch {
			// Network hiccup — retry next interval.
		} finally {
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
			if (doc) doc.removeEventListener('visibilitychange', onVisible);
			if (win) win.removeEventListener('focus', onVisible);
		}
	};
}
