<script lang="ts">
	import type { LayoutData } from './$types';
	import DashboardHeader from '$lib/components/dashboard/DashboardHeader.svelte';
	import DashboardOutlet from '$lib/components/dashboard/DashboardOutlet.svelte';
	import DashboardTabs from '$lib/components/dashboard/DashboardTabs.svelte';
	import { createDefaultConfig, type HypeState } from '$lib/components/dashboard/studio-config';
	import { tabIdFromPath } from '$lib/components/dashboard/dashboard-nav';
	import {
		applyLiveHypeFromPoll,
		hydrateStudioConfig,
		setOverlayOwnerId,
		studio
	} from '$lib/components/dashboard/studio-store.svelte';
	import { wireDashboardLivePoll } from '$lib/dashboard/dashboard-sync';
	import { wireDashboardVisibilitySync } from '$lib/dashboard/dashboard-visibility-sync.svelte';
	import { shouldSeedHypeFromInitial } from '$lib/dashboard/live-hype';
	import { fetchDashboardShell } from '$lib/dashboard/shell-cache';
	import '$lib/components/dashboard/dashboard.css';
	import { invalidate } from '$app/navigation';
	import { navigating, page } from '$app/state';

	let { children, data }: { children: import('svelte').Snippet; data: LayoutData } = $props();

	const overlayUserId = $derived(data.overlayUserId);
	const activeSessionId = $derived(data.activeSession?.id ?? null);
	const authBypass = $derived(data.authBypass);

	let messageCount = $state<string | null>(null);

	$effect(() => {
		setOverlayOwnerId(overlayUserId);

		if (authBypass) {
			hydrateStudioConfig(createDefaultConfig());
			messageCount = null;
			return;
		}

		if (!overlayUserId) return;

		let cancelled = false;
		void fetchDashboardShell(overlayUserId, activeSessionId).then((shell) => {
			if (cancelled) return;
			hydrateStudioConfig(shell.studioConfig);
			messageCount = shell.messageCount;
			if (shell.hypeState && shouldSeedHypeFromInitial(studio)) {
				applyLiveHypeFromPoll(shell.hypeState.state as HypeState, shell.hypeState.score);
			}
		});

		return () => {
			cancelled = true;
		};
	});

	// Demo: poll overlay state every 5s (same endpoint OBS uses).
	$effect(() => {
		if (authBypass || !overlayUserId) return;

		return wireDashboardLivePoll({
			userId: overlayUserId,
			activeSessionId,
			refreshSessions: () => {
				void invalidate('dashboard:session');
				void invalidate('dashboard:metrics');
			}
		});
	});

	// Refresh on tab/window regain so a simulated state changed elsewhere is
	// reflected immediately (the 5s poll is throttled while hidden).
	$effect(() => {
		if (authBypass || !overlayUserId) return;
		return wireDashboardVisibilitySync({
			userId: overlayUserId,
			invalidate,
			applyLive: applyLiveHypeFromPoll
		});
	});

	/** Highlight target as soon as nav starts (SvelteKit navigating state). */
	const currentTab = $derived(tabIdFromPath(navigating?.to?.url.pathname ?? page.url.pathname));

	const sessionStatus = $derived<'bypass' | 'live' | 'offline'>(
		authBypass ? 'bypass' : data.activeSession ? 'live' : 'offline'
	);

	const clipsReady = $derived(
		typeof page.data.metrics?.clipsReady === 'number' ? page.data.metrics.clipsReady : null
	);

	const messagesStat = $derived(data.activeSession ? messageCount : null);
	const webhookConnected = $derived(
		data.authBypass || !data.channel ? null : Boolean(data.channel.webhook_subscription_id)
	);
</script>

<main class="dash">
	<DashboardHeader
		live={Boolean(data.activeSession)}
		messages={messagesStat}
		{sessionStatus}
		{clipsReady}
		{webhookConnected}
	/>
	<DashboardTabs current={currentTab} />
	<DashboardOutlet>
		{@render children()}
	</DashboardOutlet>
</main>
