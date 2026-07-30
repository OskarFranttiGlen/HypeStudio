<script lang="ts">
	import StudioOps from '$lib/components/dashboard/StudioOps.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head><title>Studio · Hype Studio</title></svelte:head>

<StudioOps clips={data.metrics?.clips ?? null} />
