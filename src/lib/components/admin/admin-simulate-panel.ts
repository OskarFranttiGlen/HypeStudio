import type { HypeState } from '$lib/components/dashboard/studio-config';
import type { AdminSimulateTarget } from '$lib/server/admin-targets';

export interface SimulateHypeResult {
	ok: boolean;
	error?: string;
	step?: string;
	detail?: string;
	score?: number;
	state?: string;
}

export function filterAdminTargets(
	targets: AdminSimulateTarget[],
	query: string
): AdminSimulateTarget[] {
	const q = query.trim().toLowerCase();
	if (!q) return targets;
	return targets.filter(
		(target) =>
			target.username.toLowerCase().includes(q) || target.authUserId.toLowerCase().includes(q)
	);
}

export function findTargetByUsername(
	targets: AdminSimulateTarget[],
	username: string
): AdminSimulateTarget | undefined {
	const q = username.trim().toLowerCase();
	if (!q) return undefined;
	return targets.find((target) => target.username.toLowerCase() === q);
}

export async function fetchAdminTargets(query = ''): Promise<{
	targets: AdminSimulateTarget[];
	error: string | null;
}> {
	const params = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : '';
	const response = await fetch(`/api/admin/targets${params}`);
	const payload = (await response.json()) as {
		targets?: AdminSimulateTarget[];
		error?: string;
	};
	if (!response.ok) {
		return { targets: [], error: payload.error ?? 'targets_unavailable' };
	}
	return { targets: payload.targets ?? [], error: null };
}

export async function postSimulateHype(
	authUserId: string,
	state: HypeState
): Promise<SimulateHypeResult> {
	const response = await fetch('/api/admin/simulate-hype', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ authUserId, state })
	});
	let payload: SimulateHypeResult;
	try {
		payload = (await response.json()) as SimulateHypeResult;
	} catch {
		return { ok: false, error: 'request_failed' };
	}
	if (!response.ok) {
		return {
			ok: false,
			error: payload.error ?? 'request_failed',
			...(payload.step ? { step: payload.step } : {}),
			...(payload.detail ? { detail: payload.detail } : {})
		};
	}
	return payload;
}

export interface SimulateChatResult {
	ok: boolean;
	error?: string;
	step?: string;
	detail?: string;
	sessionId?: string;
	score?: number;
	state?: string;
	spike?: boolean;
	messagesSent?: number;
	channelBootstrapped?: boolean;
}

export async function postSimulateChat(
	authUserId: string,
	scenario: string,
	count?: number
): Promise<SimulateChatResult> {
	const body: { authUserId: string; scenario: string; count?: number } = {
		authUserId,
		scenario
	};
	if (count !== undefined && count > 0) body.count = count;

	const response = await fetch('/api/admin/simulate-chat', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(body)
	});
	let payload: SimulateChatResult;
	try {
		payload = (await response.json()) as SimulateChatResult;
	} catch {
		return { ok: false, error: 'request_failed' };
	}
	if (!response.ok) {
		return {
			ok: false,
			error: payload.error ?? 'request_failed',
			...(payload.step ? { step: payload.step } : {}),
			...(payload.detail ? { detail: payload.detail } : {})
		};
	}
	return payload;
}
