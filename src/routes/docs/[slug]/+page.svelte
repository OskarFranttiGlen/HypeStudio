<script lang="ts">
	import { page } from '$app/state';
	import DocsPage from '$lib/components/docs/DocsPage.svelte';
	import '$lib/components/docs/docs-page.css';

	let { data } = $props();
</script>

<svelte:head><title>{data.title} · Hype Studio Docs</title></svelte:head>

<DocsPage title={data.title} html={data.html} pathname={page.url.pathname} />
