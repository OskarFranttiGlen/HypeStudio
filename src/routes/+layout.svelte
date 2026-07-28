<script lang="ts">
	import '../app.css';

	let { children } = $props();
</script>

<svelte:head>
	<!-- Favicon links are in app.html so they apply to every route including the overlay. -->
</svelte:head>

{@render children()}
