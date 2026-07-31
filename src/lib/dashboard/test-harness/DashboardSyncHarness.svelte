<script lang="ts">
	import type { SupabaseClient } from '@supabase/supabase-js';
	import { untrack } from 'svelte';
	import type { OverlayHypeSubscription } from '$lib/overlay/realtime';
	import { startDashboardLiveSync } from '../dashboard-sync.svelte';
	import type { DashboardHypeSyncOptions, LiveHypeStore } from '../live-hype';
	import type { DashboardSessionPollOptions } from '../session-poll';

	interface Props {
		authBypass: boolean;
		overlayUserId: string | null;
		activeSessionId: string | null;
		shellReady: boolean;
		initialHypeState: { state: string; score: number } | null;
		store: LiveHypeStore;
		refreshSessions: () => void;
		realtime: (options: DashboardHypeSyncOptions) => OverlayHypeSubscription;
		poll: (options: DashboardSessionPollOptions) => { stop: () => void };
	}

	let {
		authBypass,
		overlayUserId,
		activeSessionId,
		shellReady,
		initialHypeState,
		store,
		refreshSessions,
		realtime,
		poll
	}: Props = $props();

	startDashboardLiveSync({
		supabase: {} as SupabaseClient,
		store: untrack(() => store),
		authBypass: () => authBypass,
		overlayUserId: () => overlayUserId,
		activeSessionId: () => activeSessionId,
		shellReady: () => shellReady,
		initialHypeState: () => initialHypeState,
		refreshSessions: () => refreshSessions(),
		realtime: (options) => realtime(options),
		poll: (options) => poll(options)
	});
</script>
