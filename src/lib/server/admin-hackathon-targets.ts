import type { AdminSimulateTarget } from '$lib/server/admin-targets';

/** Hackathon/demo streamers — always available in admin picker. */
export const HACKATHON_STREAMERS: AdminSimulateTarget[] = [
	{
		authUserId: '0f7861b0-0f83-4ff0-b4d7-39dcc6d755c9',
		username: 'Nick (overlay)',
		channelId: 'hackathon-nick',
		activeSessionId: null
	},
	{
		authUserId: '00000000-0000-4000-8000-000000000001',
		username: 'Dev bypass',
		channelId: 'hackathon-dev',
		activeSessionId: null
	},
	{
		authUserId: '11111111-1111-4111-8111-111111111111',
		username: 'Demo streamer A',
		channelId: 'hackathon-a',
		activeSessionId: null
	},
	{
		authUserId: '22222222-2222-4222-8222-222222222222',
		username: 'Demo streamer B',
		channelId: 'hackathon-b',
		activeSessionId: null
	}
];

export function mergeAdminTargets(dbTargets: AdminSimulateTarget[]): AdminSimulateTarget[] {
	const byId = new Map<string, AdminSimulateTarget>();
	for (const target of HACKATHON_STREAMERS) {
		byId.set(target.authUserId, target);
	}
	for (const target of dbTargets) {
		byId.set(target.authUserId, { ...byId.get(target.authUserId), ...target });
	}
	return [...byId.values()].sort((a, b) => a.username.localeCompare(b.username));
}
