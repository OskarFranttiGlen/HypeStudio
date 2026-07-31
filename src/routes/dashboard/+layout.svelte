<script lang="ts">
	import type { LayoutData } from './$types';
	import DashboardHeader from '$lib/components/dashboard/DashboardHeader.svelte';
	import DashboardOutlet from '$lib/components/dashboard/DashboardOutlet.svelte';
	import DashboardTabs from '$lib/components/dashboard/DashboardTabs.svelte';
	import { tabIdFromPath } from '$lib/components/dashboard/dashboard-nav';
	import {
		hydrateStudioConfig,
		setOverlayOwnerId,
		studio
	} from '$lib/components/dashboard/studio-store.svelte';
	import { parseInitialHypeState, startDashboardHypeSync } from '$lib/dashboard/live-hype';
	import { supabaseBrowser } from '$lib/supabase-browser';
	import '$lib/components/dashboard/dashboard.css';
	import { navigating, page } from '$app/state';

	let { children, data }: { children: import('svelte').Snippet; data: LayoutData } = $props();

	const overlayUserId = $derived(data.overlayUserId);
	const studioConfig = $derived(data.studioConfig);
	const activeSessionId = $derived(data.activeSession?.id ?? null);
	const hypeState = $derived(data.hypeState);
	const authBypass = $derived(data.authBypass);

	$effect(() => {
		setOverlayOwnerId(overlayUserId);
		hydrateStudioConfig(studioConfig);

		if (authBypass || !activeSessionId) return;

		const sync = startDashboardHypeSync({
			supabase: supabaseBrowser,
			sessionId: activeSessionId,
			initial: parseInitialHypeState(hypeState),
			store: studio
		});

		return () => sync.stop();
	});

	/** Highlight target as soon as nav starts (no custom optimistic store). */
	const currentTab = $derived(tabIdFromPath(navigating?.to?.url.pathname ?? page.url.pathname));

	const sessionStatus = $derived<'bypass' | 'live' | 'offline'>(
		authBypass ? 'bypass' : data.activeSession ? 'live' : 'offline'
	);

	const clipsReady = $derived(
		typeof page.data.metrics?.clipsReady === 'number' ? page.data.metrics.clipsReady : null
	);

	const messagesStat = $derived(data.activeSession ? data.messageCount : null);
</script>

<main class="dash">
	<DashboardHeader
		live={Boolean(data.activeSession)}
		messages={messagesStat}
		{sessionStatus}
		{clipsReady}
	/>
	<DashboardTabs current={currentTab} />
	<DashboardOutlet>
		{@render children()}
	</DashboardOutlet>
</main>
