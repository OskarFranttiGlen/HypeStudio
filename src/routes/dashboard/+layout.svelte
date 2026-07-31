<script lang="ts">
	import type { LayoutData } from './$types';
	import DashboardHeader from '$lib/components/dashboard/DashboardHeader.svelte';
	import DashboardOutlet from '$lib/components/dashboard/DashboardOutlet.svelte';
	import DashboardTabs from '$lib/components/dashboard/DashboardTabs.svelte';
	import { createDefaultConfig, type HypeState } from '$lib/components/dashboard/studio-config';
	import { tabIdFromPath } from '$lib/components/dashboard/dashboard-nav';
	import { supabaseBrowser } from '$lib/supabase-browser';
	import {
		applyLiveHypeFromPoll,
		hydrateStudioConfig,
		setOverlayOwnerId,
		studio
	} from '$lib/components/dashboard/studio-store.svelte';
	import { wireDashboardOverlaySync } from '$lib/dashboard/dashboard-overlay-sync';
	import { shouldSeedHypeFromInitial } from '$lib/dashboard/live-hype';
	import { fetchDashboardShell, resetDashboardShellCache } from '$lib/dashboard/shell-cache';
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

	// Drive the studio store from the SAME engine the OBS overlay uses
	// (Realtime + soft-decay + 5s poll) so dashboard and stream match 1:1.
	$effect(() => {
		if (authBypass || !overlayUserId) return;

		return wireDashboardOverlaySync({
			userId: overlayUserId,
			activeSessionId,
			supabase: supabaseBrowser,
			applyLive: applyLiveHypeFromPoll,
			onSessionChange: () => {
				void invalidate('dashboard:session');
				void invalidate('dashboard:metrics');
			}
		});
	});

	// On tab/window regain, refresh SSR-loaded metrics/session (the overlay sync
	// above already resyncs the studio store on visibility).
	$effect(() => {
		if (authBypass || !overlayUserId) return;

		const onVisible = (): void => {
			if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
			resetDashboardShellCache();
			void invalidate('dashboard:session');
			void invalidate('dashboard:metrics');
		};
		if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisible);
		if (typeof window !== 'undefined') window.addEventListener('focus', onVisible);

		return () => {
			if (typeof document !== 'undefined')
				document.removeEventListener('visibilitychange', onVisible);
			if (typeof window !== 'undefined') window.removeEventListener('focus', onVisible);
		};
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
