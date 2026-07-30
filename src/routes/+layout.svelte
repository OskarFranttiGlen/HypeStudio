<script lang="ts">
	import SiteFooter from '$lib/components/SiteFooter.svelte';
	import '../app.css';

	let { children } = $props();
</script>

<div class="app-shell">
	<div class="app-main">
		{@render children()}
	</div>
	<SiteFooter />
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
