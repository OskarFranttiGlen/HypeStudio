<script lang="ts">
	import SiteFooter from '$lib/components/SiteFooter.svelte';
	import { page } from '$app/state';
	import '../app.css';

	let { children } = $props();

	const showFooter = $derived(
		!page.url.pathname.startsWith('/dashboard') &&
			!page.url.pathname.startsWith('/overlay') &&
			!page.url.pathname.startsWith('/admin')
	);
</script>

<div class="app-shell">
	<div class="app-main">
		{@render children()}
	</div>
	{#if showFooter}
		<SiteFooter />
	{/if}
</div>

<style>
	.app-shell {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}
	.app-main {
		flex: 1;
		display: flex;
		flex-direction: column;
		width: 100%;
		min-width: 0;
	}
</style>
