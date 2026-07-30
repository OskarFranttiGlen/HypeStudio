<script lang="ts">
	import DashboardPageShell from '$lib/components/dashboard/DashboardPageShell.svelte';
	import SettingsPanels from '$lib/components/dashboard/SettingsPanels.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head><title>Settings · Hype Studio</title></svelte:head>

<DashboardPageShell
	title="Settings"
	lead="Customize pets, hype levels, overlay behavior, and engine tuning."
>
	<SettingsPanels overlayUserId={data.overlayUserId} />
</DashboardPageShell>
