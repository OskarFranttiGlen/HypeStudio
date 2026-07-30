<script lang="ts">
	import OverlayStage from '$lib/components/overlay/OverlayStage.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>Hype Overlay</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<OverlayStage userId={data.userId} initial={data.initial} />
