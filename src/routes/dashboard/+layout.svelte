<script lang="ts">
	import type { LayoutData } from './$types';
	import DashboardHeader from '$lib/components/dashboard/DashboardHeader.svelte';
	import DashboardTabs from '$lib/components/dashboard/DashboardTabs.svelte';
	import { dashboardMock } from '$lib/components/dashboard/mock-data';
	import '$lib/components/dashboard/dashboard.css';
	import { page } from '$app/state';

	let { children, data }: { children: import('svelte').Snippet; data: LayoutData } = $props();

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

	const displayName = $derived(
		data.channel?.username ??
			data.user.user_metadata?.name ??
			data.user.email ??
			'Streamer'
	);

	const sessionStatus = $derived<'bypass' | 'live' | 'offline'>(
		data.authBypass ? 'bypass' : data.activeSession ? 'live' : 'offline'
	);

	const clipsReady = $derived(
		Number(dashboardMock.stats.find((stat) => stat.id === 'clips')?.value ?? 0)
	);
</script>

<main class="dash">
	<DashboardHeader
		streamer={displayName}
		channel={data.channel?.username ?? dashboardMock.channel}
		live={Boolean(data.activeSession)}
		viewers={dashboardMock.stats.find((stat) => stat.id === 'viewers')?.value ?? null}
		{sessionStatus}
		{clipsReady}
	/>
	<DashboardTabs current={currentTab} />
	{@render children()}
</main>
