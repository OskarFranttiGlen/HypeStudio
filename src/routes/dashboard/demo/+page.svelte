<script lang="ts">
	import DashboardPageShell from '$lib/components/dashboard/DashboardPageShell.svelte';
	import DemoStreamView from '$lib/components/dashboard/DemoStreamView.svelte';
</script>

<svelte:head><title>Demo · Hype Studio</title></svelte:head>

<DashboardPageShell
	title="Demo stream"
	lead="Local preview only — scripted chat and score scrubbing. Overlay pet behavior matches OBS; this is not a live Kick session."
>
	<DemoStreamView />
</DashboardPageShell>
