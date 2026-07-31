<script lang="ts">
	import type { LayoutData } from './$types';
	import DashboardHeader from '$lib/components/dashboard/DashboardHeader.svelte';
	import DashboardOutlet from '$lib/components/dashboard/DashboardOutlet.svelte';
	import DashboardTabs from '$lib/components/dashboard/DashboardTabs.svelte';
	import { createDefaultConfig } from '$lib/components/dashboard/studio-config';
	import { tabIdFromPath } from '$lib/components/dashboard/dashboard-nav';
	import {
		hydrateStudioConfig,
		setOverlayOwnerId,
		studio
	} from '$lib/components/dashboard/studio-store.svelte';
	import { startDashboardLiveSync } from '$lib/dashboard/dashboard-sync.svelte';
	import { fetchDashboardShell } from '$lib/dashboard/shell-cache';
	import { supabaseBrowser } from '$lib/supabase-browser';
	import '$lib/components/dashboard/dashboard.css';
	import { invalidate } from '$app/navigation';
	import { navigating, page } from '$app/state';

	let { children, data }: { children: import('svelte').Snippet; data: LayoutData } = $props();

	const overlayUserId = $derived(data.overlayUserId);
	const activeSessionId = $derived(data.activeSession?.id ?? null);
	const authBypass = $derived(data.authBypass);

	let messageCount = $state<string | null>(null);
	let shellReady = $state(false);
	let initialHypeState = $state<{ state: string; score: number } | null>(null);

	$effect(() => {
		setOverlayOwnerId(overlayUserId);

		if (authBypass) {
			hydrateStudioConfig(createDefaultConfig());
			messageCount = null;
			shellReady = true;
			initialHypeState = null;
			return;
		}

		if (!overlayUserId) return;

		let cancelled = false;
		shellReady = false;

		void fetchDashboardShell(overlayUserId, activeSessionId).then((shell) => {
			if (cancelled) return;
			hydrateStudioConfig(shell.studioConfig);
			messageCount = shell.messageCount;
			initialHypeState = shell.hypeState;
			shellReady = true;
		});

		return () => {
			cancelled = true;
		};
	});

	startDashboardLiveSync({
		supabase: supabaseBrowser,
		store: studio,
		authBypass: () => authBypass,
		overlayUserId: () => overlayUserId,
		activeSessionId: () => activeSessionId,
		shellReady: () => shellReady,
		initialHypeState: () => initialHypeState,
		refreshSessions: () => {
			void invalidate('dashboard:session');
			void invalidate('dashboard:metrics');
		}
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
