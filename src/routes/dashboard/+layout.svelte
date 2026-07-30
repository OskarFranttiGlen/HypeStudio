<script lang="ts">
	import type { LayoutData } from './$types';
	import DashboardHeader from '$lib/components/dashboard/DashboardHeader.svelte';
	import DashboardTabs from '$lib/components/dashboard/DashboardTabs.svelte';
	import { dashboardMock } from '$lib/components/dashboard/mock-data';
	import {
		hydrateStudioConfig,
		setOverlayOwnerId,
		studio
	} from '$lib/components/dashboard/studio-store.svelte';
	import { parseInitialHypeState, startDashboardHypeSync } from '$lib/dashboard/live-hype';
	import { supabaseBrowser } from '$lib/supabase-browser';
	import '$lib/components/dashboard/dashboard.css';
	import { page } from '$app/state';

	let { children, data }: { children: import('svelte').Snippet; data: LayoutData } = $props();

	$effect(() => {
		setOverlayOwnerId(data.overlayUserId);
		hydrateStudioConfig(data.studioConfig);

		if (data.authBypass || !data.activeSession?.id) return;

		const sync = startDashboardHypeSync({
			supabase: supabaseBrowser,
			sessionId: data.activeSession.id,
			initial: parseInitialHypeState(data.hypeState),
			store: studio
		});

		return () => sync.stop();
	});

	const currentTab = $derived(
		page.url.pathname === '/dashboard/studio'
			? 'studio'
			: page.url.pathname === '/dashboard/analytics'
				? 'analytics'
				: page.url.pathname === '/dashboard/settings'
					? 'settings'
					: page.url.pathname === '/dashboard/profile'
						? 'profile'
						: 'overview'
	);

	const sessionStatus = $derived<'bypass' | 'live' | 'offline'>(
		data.authBypass ? 'bypass' : data.activeSession ? 'live' : 'offline'
	);

	const clipsReady = $derived(
		data.metrics?.clipsReady ??
			Number(dashboardMock.stats.find((stat) => stat.id === 'clips')?.value ?? 0)
	);

	const messagesStat = $derived(
		data.activeSession
			? (data.metrics?.stats.find((stat) => stat.id === 'messages')?.value ?? null)
			: null
	);
</script>

<main class="dash">
	<DashboardHeader
		live={Boolean(data.activeSession)}
		messages={messagesStat}
		{sessionStatus}
		{clipsReady}
	/>
	<DashboardTabs current={currentTab} />
	{@render children()}
</main>
