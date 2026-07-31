<script lang="ts">
	import { wireDashboardLivePoll } from '../dashboard-sync';
	import type { DashboardSessionPollOptions } from '../session-poll';

	interface Props {
		authBypass: boolean;
		overlayUserId: string | null;
		activeSessionId: string | null;
		refreshSessions: () => void;
		poll: (options: DashboardSessionPollOptions) => { stop: () => void };
	}

	let { authBypass, overlayUserId, activeSessionId, refreshSessions, poll }: Props = $props();

	$effect(() => {
		if (authBypass || !overlayUserId) return;

		return wireDashboardLivePoll({
			userId: overlayUserId,
			activeSessionId,
			refreshSessions: () => refreshSessions(),
			poll: (options) => poll(options)
		});
	});
</script>
