<script lang="ts">
	import OverlayPanelStage from '$lib/components/overlay/OverlayPanelStage.svelte';
	import { overlayPanelMeta } from '$lib/overlay/panel';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const meta = $derived(overlayPanelMeta(data.panel));
</script>

<svelte:head>
	<title>{meta.label} · Hype Overlay</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<OverlayPanelStage userId={data.userId} panel={data.panel} initial={data.initial} />
