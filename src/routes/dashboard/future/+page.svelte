<script lang="ts">
	import DashboardPageShell from '$lib/components/dashboard/DashboardPageShell.svelte';
	import FutureEnhancementsView from '$lib/components/dashboard/FutureEnhancementsView.svelte';
</script>

<svelte:head><title>Future enhancements · Hype Studio</title></svelte:head>

<DashboardPageShell
	title="Future enhancements"
	lead="Pitch backlog for what comes next — interactive pets, discoverability, and battles built around viewership."
>
	<FutureEnhancementsView />
</DashboardPageShell>
