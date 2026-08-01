<script lang="ts">
	import DashboardPageShell from '$lib/components/dashboard/DashboardPageShell.svelte';
	import FutureEnhancementsView from '$lib/components/dashboard/FutureEnhancementsView.svelte';
</script>

<svelte:head><title>Future enhancements · Hype Studio</title></svelte:head>

<DashboardPageShell
	title="Future enhancements"
	lead="Planned ideas for Hype Studio — drop context here as the roadmap fills in."
>
	<FutureEnhancementsView />
</DashboardPageShell>
