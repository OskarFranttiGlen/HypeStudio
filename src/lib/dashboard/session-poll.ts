import { HYPE_STATES, type HypeState } from '$lib/components/dashboard/studio-config';

export const DASHBOARD_SESSION_POLL_MS = 5_000;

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

export interface DashboardSessionPollOptions {
	userId: string;
	intervalMs?: number;
	fetchImpl?: typeof fetch;
	onPayload: (payload: OverlayPollPayload) => void;
}

export interface DashboardSessionPoll {
	stop: () => void;
}

/**
 * User-scoped backup poll for the dashboard. Realtime (session-filtered) is the
 * fast path; this keeps the store fresh and discovers sessions that appear after
 * page load (e.g. admin simulate) without a full reload.
 */
export function startDashboardSessionPoll(options: DashboardSessionPollOptions): {
	stop: () => void;
} {
	const fetchImpl = options.fetchImpl ?? fetch;
	const intervalMs = options.intervalMs ?? DASHBOARD_SESSION_POLL_MS;
	let stopped = false;
	let timer: ReturnType<typeof setTimeout> | null = null;

	const tick = async (): Promise<void> => {
		try {
			const res = await fetchImpl(`/api/overlay/${options.userId}`, { cache: 'no-store' });
			if (res.ok) {
				const parsed = parseOverlayPollPayload(await res.json());
				if (parsed) options.onPayload(parsed);
			}
		} catch {
			// Network hiccup — retry next interval.
		}
		if (!stopped) timer = setTimeout(() => void tick(), intervalMs);
	};

	void tick();

	return {
		stop: () => {
			stopped = true;
			if (timer !== null) clearTimeout(timer);
		}
	};
}
