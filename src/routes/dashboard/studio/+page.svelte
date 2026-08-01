<script lang="ts">
	import DashboardSkeleton from '$lib/components/dashboard/DashboardSkeleton.svelte';
	import StudioOps from '$lib/components/dashboard/StudioOps.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head><title>Studio · Hype Studio</title></svelte:head>

{#await data.metrics}
	<DashboardSkeleton variant="settings" />
{:then metrics}
	<StudioOps clips={metrics?.clips ?? null} />
{/await}
