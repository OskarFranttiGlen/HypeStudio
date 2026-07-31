import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';
import type { HypeState } from '$lib/components/dashboard/studio-config';
import { DEFAULT_THRESHOLDS } from '$lib/hype-engine/score';
import { startSessionForChannel } from '$lib/server/kick/provision';

export interface SimulateHypeInput {
	authUserId: string;
	username: string;
	state: HypeState;
}

export type SimulateHypeResult =
	| {
			ok: true;
			sessionId: string;
			score: number;
			state: HypeState;
			channelBootstrapped: boolean;
	  }
	| { ok: false; error: 'invalid_state' | 'bootstrap_failed' };

export function scoreForHypeState(state: HypeState): number {
	switch (state) {
		case 'idle':
			return 0;
		case 'active':
			return DEFAULT_THRESHOLDS.t1 + 5;
		case 'hyped':
			return DEFAULT_THRESHOLDS.t2 + 10;
		case 'feral':
			return DEFAULT_THRESHOLDS.t3 + 20;
	}
}

function hackathonChannelId(authUserId: string): string {
	const digits = authUserId.replace(/\D/g, '').slice(0, 9);
	return `9${digits.padEnd(9, '0').slice(0, 9)}`;
}

async function ensureStreamerChannel(
	admin: SupabaseClient<Database>,
	authUserId: string,
	username: string
): Promise<{ channelId: string; bootstrapped: boolean }> {
	const { data: existing } = await admin
		.from('channels')
		.select('kick_channel_id')
		.eq('auth_user_id', authUserId)
		.maybeSingle();

	if (existing?.kick_channel_id) {
		return { channelId: existing.kick_channel_id, bootstrapped: false };
	}

	const channelId = hackathonChannelId(authUserId);
	const { error } = await admin.from('channels').upsert(
		{
			kick_channel_id: channelId,
			auth_user_id: authUserId,
			username,
			owner_user_id: channelId
		},
		{ onConflict: 'kick_channel_id' }
	);

	if (error) return { channelId: '', bootstrapped: false };
	return { channelId, bootstrapped: true };
}

/** Set hype_states directly so overlay + dashboard pets jump to the chosen state. */
export async function simulateHypeForUser(
	admin: SupabaseClient<Database>,
	input: SimulateHypeInput
): Promise<SimulateHypeResult> {
	if (!['idle', 'active', 'hyped', 'feral'].includes(input.state)) {
		return { ok: false, error: 'invalid_state' };
	}

	const channel = await ensureStreamerChannel(admin, input.authUserId, input.username);
	if (!channel.channelId) return { ok: false, error: 'bootstrap_failed' };

	const sessionId = await startSessionForChannel(admin, channel.channelId);
	const score = scoreForHypeState(input.state);
	const now = new Date().toISOString();

	const { error: stateError } = await admin.from('hype_states').upsert({
		session_id: sessionId,
		state: input.state,
		score,
		updated_at: now
	});

	if (stateError) return { ok: false, error: 'bootstrap_failed' };

	await admin.from('hype_scores').insert({
		session_id: sessionId,
		score,
		state: input.state,
		sampled_at: now
	});

	return {
		ok: true,
		sessionId,
		score,
		state: input.state,
		channelBootstrapped: channel.bootstrapped
	};
}
