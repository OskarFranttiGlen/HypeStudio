<script lang="ts">
	import DashboardPageShell from '$lib/components/dashboard/DashboardPageShell.svelte';
	import HypeBridgeView from '$lib/components/dashboard/HypeBridgeView.svelte';
</script>

<svelte:head><title>Hype Bridge · Hype Studio</title></svelte:head>

<DashboardPageShell
	title="Hype Bridge"
	lead="Interactive mock — preview device connections, hype triggers, and viewer opt-in flows."
>
	<HypeBridgeView />
</DashboardPageShell>
