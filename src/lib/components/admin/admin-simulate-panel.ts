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
	return targets.find((target) => target.username === username);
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
	return (await response.json()) as SimulateHypeResult;
}
