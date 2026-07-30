<script lang="ts">
	import AnalyticsView from '$lib/components/dashboard/AnalyticsView.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head><title>Analytics · Hype Studio</title></svelte:head>

<AnalyticsView
	timeline={data.metrics?.timeline ?? null}
	stats={data.metrics?.stats ?? null}
	pastSessions={data.pastSessions}
	sentiments={data.sentiments ?? []}
/>
