<script lang="ts">
	import type { LayoutData } from './$types';
	import DashboardHeader from '$lib/components/dashboard/DashboardHeader.svelte';
	import DashboardOutlet from '$lib/components/dashboard/DashboardOutlet.svelte';
	import DashboardTabs from '$lib/components/dashboard/DashboardTabs.svelte';
	import { createDefaultConfig } from '$lib/components/dashboard/studio-config';
	import { tabIdFromPath } from '$lib/components/dashboard/dashboard-nav';
	import {
		applyDecayThresholds,
		applyLiveHypeFromPoll,
		hydrateStudioConfig,
		setHasLiveSession,
		setOverlayOwnerId,
		studio
	} from '$lib/components/dashboard/studio-store.svelte';
	import {
		wireDashboardShellLoad,
		wireDashboardVisibilityRefresh
	} from '$lib/dashboard/dashboard-shell-effects';
	import { wireDashboardLiveSync } from '$lib/dashboard/wire-dashboard-live-sync';
	import '$lib/components/dashboard/dashboard.css';
	import { invalidate } from '$app/navigation';
	import { navigating, page } from '$app/state';
	import { untrack } from 'svelte';

	let { children, data }: { children: import('svelte').Snippet; data: LayoutData } = $props();

	const overlayUserId = $derived(data.overlayUserId);
	const activeSessionId = $derived(data.activeSession?.id ?? null);
	const authBypass = $derived(data.authBypass);

	let messageCount = $state<string | null>(null);

	$effect(() => {
		const uid = overlayUserId;
		const sessionId = activeSessionId;
		const bypass = authBypass;
		// Store writes must be untracked — hydrateStudioConfig does
		// configEpoch += 1 (read+write), which otherwise re-triggers this
		// effect forever and freezes Svelte update scheduling (dead tabs).
		untrack(() => {
			setOverlayOwnerId(uid);
			setHasLiveSession(Boolean(sessionId) && !bypass);
			if (bypass) {
				hydrateStudioConfig(createDefaultConfig());
				messageCount = null;
			}
		});
		if (bypass || !uid) return;
		return wireDashboardShellLoad({
			overlayUserId: uid,
			activeSessionId: sessionId,
			studio,
			hydrateStudioConfig,
			applyLive: applyLiveHypeFromPoll,
			setMessageCount: (count) => {
				messageCount = count;
			}
		});
	});

	$effect(() => {
		if (!overlayUserId) return;
		// Session invalidation must not restart this independent live poll.
		const seedSessionId = untrack(() => activeSessionId);
		return wireDashboardLiveSync({
			userId: overlayUserId,
			activeSessionId: seedSessionId,
			applyLive: applyLiveHypeFromPoll,
			onDecayChange: (decay) => applyDecayThresholds(decay.thresholds),
			invalidate: (key) => void invalidate(key)
		});
	});

	$effect(() => {
		if (!overlayUserId) return;
		return wireDashboardVisibilityRefresh((key) => void invalidate(key));
	});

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
