<script lang="ts">
	import { untrack } from 'svelte';
	import { startDashboardLiveSync } from '../dashboard-sync.svelte';
	import type { LiveHypeStore } from '../live-hype';
	import type { DashboardSessionPollOptions } from '../session-poll';

	interface Props {
		authBypass: boolean;
		overlayUserId: string | null;
		activeSessionId: string | null;
		store: LiveHypeStore;
		refreshSessions: () => void;
		poll: (options: DashboardSessionPollOptions) => { stop: () => void };
	}

	let { authBypass, overlayUserId, activeSessionId, store, refreshSessions, poll }: Props =
		$props();

	startDashboardLiveSync({
		store: untrack(() => store),
		authBypass: () => authBypass,
		overlayUserId: () => overlayUserId,
		activeSessionId: () => activeSessionId,
		refreshSessions: () => refreshSessions(),
		poll: (options) => poll(options)
	});
</script>
