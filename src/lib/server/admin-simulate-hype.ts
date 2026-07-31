import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';
import type { HypeState } from '$lib/components/dashboard/studio-config';
import { DEFAULT_THRESHOLDS, type HypeThresholds } from '$lib/hype-engine/score';
import { studioConfigToPayload } from '$lib/components/dashboard/hype-config-persist';
import { scoreForHypeState } from '$lib/hype-engine/score-for-state';
import { loadHypeConfigPayload, upsertHypeConfigForSession } from '$lib/server/hype-config';
import { getKickIdentity } from '$lib/server/kick/identity';
import { startSessionForChannel } from '$lib/server/kick/provision';
import { resolveStudioConfig } from '$lib/server/studio-settings';
import { databasePermissionHint, isDatabasePermissionError } from '$lib/server/database-permission';

/** How long hype-tick must leave a simulated state alone (demo-friendly). */
export const ADMIN_SIMULATE_HOLD_MS = 10 * 60_000;

export interface SimulateHypeInput {
	authUserId: string;
	username: string;
	state: HypeState;
}

export type SimulateHypeBootstrapStep = 'auth' | 'user' | 'channel' | 'session' | 'hype_state';

export type SimulateHypeResult =
	| {
			ok: true;
			sessionId: string;
			score: number;
			state: HypeState;
			channelBootstrapped: boolean;
	  }
	| {
			ok: false;
			error: 'invalid_state' | 'bootstrap_failed' | 'database_permission_denied';
			step?: SimulateHypeBootstrapStep;
			detail?: string;
	  };

async function loadSessionThresholds(
	admin: SupabaseClient<Database>,
	sessionId: string
): Promise<HypeThresholds> {
	const { data } = await admin
		.from('hype_config')
		.select('t1, t2, t3')
		.eq('session_id', sessionId)
		.maybeSingle();

	return {
		t1: Number(data?.t1 ?? DEFAULT_THRESHOLDS.t1),
		t2: Number(data?.t2 ?? DEFAULT_THRESHOLDS.t2),
		t3: Number(data?.t3 ?? DEFAULT_THRESHOLDS.t3)
	};
}

function syntheticKickUserId(authUserId: string): string {
	const digits = authUserId.replace(/\D/g, '').slice(0, 9);
	return `9${digits.padEnd(9, '0').slice(0, 9)}`;
}

async function clearStaleAuthChannelLink(
	admin: SupabaseClient<Database>,
	authUserId: string,
	keepChannelId: string
): Promise<string | null> {
	const { data: stale, error } = await admin
		.from('channels')
		.select('kick_channel_id')
		.eq('auth_user_id', authUserId)
		.neq('kick_channel_id', keepChannelId)
		.maybeSingle();

	if (error) return error.message;
	if (!stale?.kick_channel_id) return null;

	const { error: clearError } = await admin
		.from('channels')
		.update({ auth_user_id: null })
		.eq('kick_channel_id', stale.kick_channel_id);

	return clearError?.message ?? null;
}

async function linkChannelAuthUser(
	admin: SupabaseClient<Database>,
	channelId: string,
	authUserId: string
): Promise<string | null> {
	const clearError = await clearStaleAuthChannelLink(admin, authUserId, channelId);
	if (clearError) return clearError;

	const { data: channel, error: readError } = await admin
		.from('channels')
		.select('auth_user_id')
		.eq('kick_channel_id', channelId)
		.maybeSingle();

	if (readError) return readError.message;
	if (channel?.auth_user_id === authUserId) return null;

	const { error: linkError } = await admin
		.from('channels')
		.update({ auth_user_id: authUserId })
		.eq('kick_channel_id', channelId);

	return linkError?.message ?? null;
}

function permissionFailure(
	step: SimulateHypeBootstrapStep,
	error: { message: string; code?: string } | null | undefined
): {
	ok: false;
	error: 'database_permission_denied' | 'bootstrap_failed';
	step: SimulateHypeBootstrapStep;
	detail?: string;
} {
	if (isDatabasePermissionError(error)) {
		return {
			ok: false,
			error: 'database_permission_denied',
			step,
			detail: databasePermissionHint()
		};
	}
	return { ok: false, error: 'bootstrap_failed', step };
}

async function ensureStreamerChannel(
	admin: SupabaseClient<Database>,
	authUserId: string,
	username: string
): Promise<
	| { ok: true; channelId: string; bootstrapped: boolean }
	| {
			ok: false;
			step: SimulateHypeBootstrapStep;
			error: 'database_permission_denied' | 'bootstrap_failed';
			detail?: string;
	  }
> {
	const { data: linked, error: linkedError } = await admin
		.from('channels')
		.select('kick_channel_id')
		.eq('auth_user_id', authUserId)
		.maybeSingle();

	if (linkedError) {
		console.error('admin sim channel lookup failed', linkedError.message);
		return permissionFailure('channel', linkedError);
	}

	if (linked?.kick_channel_id) {
		return { ok: true, channelId: linked.kick_channel_id, bootstrapped: false };
	}

	const { data: authData, error: authError } = await admin.auth.admin.getUserById(authUserId);
	if (authError || !authData.user) {
		console.error('admin sim auth lookup failed', authError?.message ?? 'missing user');
		return { ok: false, step: 'auth', error: 'bootstrap_failed' };
	}

	const identity = getKickIdentity(authData.user);
	const kickUserId = identity?.kickUserId ?? syntheticKickUserId(authUserId);
	const channelUsername = identity?.username ?? username;

	if (identity?.kickUserId) {
		const { data: kickChannel, error: kickChannelError } = await admin
			.from('channels')
			.select('kick_channel_id')
			.eq('kick_channel_id', identity.kickUserId)
			.maybeSingle();

		if (kickChannelError) {
			console.error('admin sim kick channel lookup failed', kickChannelError.message);
			return permissionFailure('channel', kickChannelError);
		}

		if (kickChannel?.kick_channel_id) {
			const linkError = await linkChannelAuthUser(admin, kickChannel.kick_channel_id, authUserId);
			if (linkError) {
				console.error('admin sim channel link failed', linkError);
				return permissionFailure('channel', { message: linkError });
			}
			return { ok: true, channelId: kickChannel.kick_channel_id, bootstrapped: false };
		}
	}

	const now = new Date().toISOString();
	const { error: userError } = await admin.from('users').upsert(
		{
			kick_user_id: kickUserId,
			username: channelUsername,
			display_name: identity?.displayName ?? channelUsername,
			is_broadcaster: true,
			last_seen_at: now
		},
		{ onConflict: 'kick_user_id' }
	);

	if (userError) {
		console.error('admin sim user bootstrap failed', userError.message);
		return permissionFailure('user', userError);
	}

	const clearError = await clearStaleAuthChannelLink(admin, authUserId, kickUserId);
	if (clearError) {
		console.error('admin sim stale channel clear failed', clearError);
		return permissionFailure('channel', { message: clearError });
	}

	const { error: channelError } = await admin.from('channels').upsert(
		{
			kick_channel_id: kickUserId,
			auth_user_id: authUserId,
			username: channelUsername,
			owner_user_id: kickUserId
		},
		{ onConflict: 'kick_channel_id' }
	);

	if (channelError) {
		console.error('admin sim channel bootstrap failed', channelError.message);
		return permissionFailure('channel', channelError);
	}

	return { ok: true, channelId: kickUserId, bootstrapped: true };
}

/** Bootstrap (or reuse) a streamer channel + active session + hype config for simulation. */
export async function bootstrapSimSession(
	admin: SupabaseClient<Database>,
	authUserId: string,
	username: string
): Promise<
	| { ok: true; sessionId: string; channelId: string; bootstrapped: boolean }
	| {
			ok: false;
			error: 'database_permission_denied' | 'bootstrap_failed';
			step: SimulateHypeBootstrapStep;
			detail?: string;
	  }
> {
	const channel = await ensureStreamerChannel(admin, authUserId, username);
	if (!channel.ok) {
		return {
			ok: false,
			error: channel.error,
			step: channel.step,
			...(channel.detail ? { detail: channel.detail } : {})
		};
	}

	let sessionId: string;
	try {
		sessionId = await startSessionForChannel(admin, channel.channelId);
	} catch (error) {
		console.error('admin sim session bootstrap failed', error);
		return { ok: false, error: 'bootstrap_failed', step: 'session' };
	}

	const studioConfig = await resolveStudioConfig(admin, authUserId);
	const existingConfig = await loadHypeConfigPayload(admin, sessionId);
	const payload = studioConfigToPayload(studioConfig);
	if (existingConfig) payload.captionEnabled = existingConfig.captionEnabled;
	await upsertHypeConfigForSession(admin, sessionId, payload);

	return {
		ok: true,
		sessionId,
		channelId: channel.channelId,
		bootstrapped: channel.bootstrapped
	};
}

/** Set hype_states directly so overlay + dashboard pets jump to the chosen state. */
export async function simulateHypeForUser(
	admin: SupabaseClient<Database>,
	input: SimulateHypeInput
): Promise<SimulateHypeResult> {
	if (!['idle', 'active', 'hyped', 'feral'].includes(input.state)) {
		return { ok: false, error: 'invalid_state' };
	}

	const boot = await bootstrapSimSession(admin, input.authUserId, input.username);
	if (!boot.ok) {
		return {
			ok: false,
			error: boot.error,
			step: boot.step,
			...(boot.detail ? { detail: boot.detail } : {})
		};
	}
	const sessionId = boot.sessionId;

	const thresholds = await loadSessionThresholds(admin, sessionId);
	const score = scoreForHypeState(input.state, thresholds);
	const now = new Date();
	const nowIso = now.toISOString();
	const simulatedUntil =
		input.state === 'idle' ? null : new Date(now.getTime() + ADMIN_SIMULATE_HOLD_MS).toISOString();

	const { error: stateError } = await admin.from('hype_states').upsert(
		{
			session_id: sessionId,
			state: input.state,
			score,
			simulated_until: simulatedUntil,
			updated_at: nowIso
		},
		{ onConflict: 'session_id' }
	);

	if (stateError) {
		console.error('admin sim hype state upsert failed', stateError.message);
		const failure = permissionFailure('hype_state', stateError);
		return failure.detail ? failure : { ok: false, error: 'bootstrap_failed', step: 'hype_state' };
	}

	await admin.from('hype_scores').insert({
		session_id: sessionId,
		score,
		state: input.state,
		sampled_at: nowIso
	});

	return {
		ok: true,
		sessionId,
		score,
		state: input.state,
		channelBootstrapped: boot.bootstrapped
	};
}
