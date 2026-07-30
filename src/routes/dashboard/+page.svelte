<script lang="ts">
	import OverviewMonitor from '$lib/components/dashboard/OverviewMonitor.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head><title>Overview · Hype Studio</title></svelte:head>

<OverviewMonitor timeline={data.metrics?.timeline ?? null} />
