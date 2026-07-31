<script lang="ts">
	import DashboardSkeleton from '$lib/components/dashboard/DashboardSkeleton.svelte';
	import OverviewMonitor from '$lib/components/dashboard/OverviewMonitor.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head><title>Overview · Hype Studio</title></svelte:head>

{#await data.metrics}
	<DashboardSkeleton variant="overview" />
{:then metrics}
	{#await data.sentiments then sentiments}
		<OverviewMonitor
			timeline={metrics?.timeline ?? null}
			{sentiments}
			sessionStartedAt={data.sessionStartedAt}
		/>
	{/await}
{/await}
