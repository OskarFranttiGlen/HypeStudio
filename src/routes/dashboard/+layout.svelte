<script lang="ts">
	import { page } from '$app/state';
	import DashboardHeader from '$lib/components/dashboard/DashboardHeader.svelte';
	import DashboardTabs from '$lib/components/dashboard/DashboardTabs.svelte';
	import { dashboardMock } from '$lib/components/dashboard/mock-data';
	import '$lib/components/dashboard/dashboard.css';

	let { children } = $props();

	const currentTab = $derived(
		page.url.pathname === '/dashboard/settings'
			? 'settings'
			: page.url.pathname === '/dashboard/profile'
				? 'profile'
				: 'overview'
	);
</script>

<main class="dash">
	<DashboardHeader
		streamer={dashboardMock.streamer}
		channel={dashboardMock.channel}
		live={dashboardMock.live}
	/>
	<DashboardTabs current={currentTab} />
	<p class="dash-banner">
		<strong>Mock dashboard</strong> — sample data only.
	</p>
	{@render children()}
</main>
