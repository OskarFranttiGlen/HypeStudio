<script lang="ts">
	import DashboardSkeleton from '$lib/components/dashboard/DashboardSkeleton.svelte';
	import AnalyticsView from '$lib/components/dashboard/AnalyticsView.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const bundle = $derived(
		Promise.all([data.metrics, data.pastSessions]).then(([metrics, pastSessions]) => ({
			metrics,
			pastSessions
		}))
	);
</script>

<svelte:head><title>Analytics · Hype Studio</title></svelte:head>

{#await bundle}
	<DashboardSkeleton variant="overview" />
{:then loaded}
	<AnalyticsView
		timeline={loaded.metrics?.timeline ?? null}
		stats={loaded.metrics?.stats ?? null}
		pastSessions={loaded.pastSessions}
	/>
{/await}
