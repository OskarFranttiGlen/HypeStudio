import { HYPE_STATES, type HypeState } from '$lib/components/dashboard/studio-config';

const LAST_HYPE_STORAGE_PREFIX = 'hype-studio:last-hype:';

export interface LastHypeSnapshot {
	state: HypeState;
	score: number;
	sessionId: string | null;
	updatedAt: string | null;
	simulatedUntil: string | null;
}

function isHypeState(value: unknown): value is HypeState {
	return typeof value === 'string' && (HYPE_STATES as readonly string[]).includes(value);
}

export function persistLastHype(userId: string, snapshot: LastHypeSnapshot): void {
	if (typeof sessionStorage === 'undefined') return;
	try {
		sessionStorage.setItem(`${LAST_HYPE_STORAGE_PREFIX}${userId}`, JSON.stringify(snapshot));
	} catch {
		/* private mode / quota */
	}
}

export function readLastHype(userId: string): LastHypeSnapshot | null {
	if (typeof sessionStorage === 'undefined') return null;
	try {
		const raw = sessionStorage.getItem(`${LAST_HYPE_STORAGE_PREFIX}${userId}`);
		if (!raw) return null;
		const parsed = JSON.parse(raw) as Record<string, unknown>;
		if (!isHypeState(parsed.state)) return null;
		const score = Number(parsed.score);
		if (!Number.isFinite(score)) return null;
		return {
			state: parsed.state,
			score,
			sessionId:
				typeof parsed.sessionId === 'string' && parsed.sessionId.length > 0
					? parsed.sessionId
					: null,
			updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
			simulatedUntil: typeof parsed.simulatedUntil === 'string' ? parsed.simulatedUntil : null
		};
	} catch {
		return null;
	}
}
