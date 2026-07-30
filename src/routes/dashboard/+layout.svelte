<script lang="ts">
	import type { LayoutData } from './$types';
	import DashboardHeader from '$lib/components/dashboard/DashboardHeader.svelte';
	import DashboardTabs from '$lib/components/dashboard/DashboardTabs.svelte';
	import { dashboardMock } from '$lib/components/dashboard/mock-data';
	import {
		hydrateStudioConfig,
		setOverlayOwnerId
	} from '$lib/components/dashboard/studio-store.svelte';
	import '$lib/components/dashboard/dashboard.css';
	import { page } from '$app/state';

	let { children, data }: { children: import('svelte').Snippet; data: LayoutData } = $props();

	$effect(() => {
		setOverlayOwnerId(data.overlayUserId);
		hydrateStudioConfig(data.hypeConfig);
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
		data.metrics?.stats.find((stat) => stat.id === 'messages')?.value ?? null
	);
	const viewers = $derived(
		data.activeSession
			? (messagesStat ?? dashboardMock.stats.find((stat) => stat.id === 'viewers')?.value ?? null)
			: null
	);
</script>

<main class="dash">
	<DashboardHeader live={Boolean(data.activeSession)} {viewers} {sessionStatus} {clipsReady} />
	<DashboardTabs current={currentTab} />
	{@render children()}
</main>
