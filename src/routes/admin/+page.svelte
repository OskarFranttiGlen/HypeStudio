<script lang="ts">
	import AdminSimulatePanel from '$lib/components/admin/AdminSimulatePanel.svelte';
	import type { AdminSimulateTarget } from '$lib/server/admin-targets';

	interface Props {
		data: {
			targets: AdminSimulateTarget[];
			user: { id: string; email: string | null };
		};
	}

	let { data }: Props = $props();
</script>

<svelte:head><title>Admin · Hype Studio</title></svelte:head>

<main class="admin-page">
	<header class="admin-header">
		<h1>Admin</h1>
		<p class="admin-lead">
			Full dashboard-style simulation — hype chips, suggested actions, exclusive drops, and real
			engine chat. Overlay + OBS panels follow via Realtime.
		</p>
	</header>
	<AdminSimulatePanel targets={data.targets} />
</main>

<style>
	.admin-page {
		max-width: 72rem;
		margin: 0 auto;
		padding: 2rem 1.25rem 3rem;
	}
	.admin-header {
		margin-bottom: 1.5rem;
	}
	.admin-lead {
		color: var(--muted-foreground, #888);
		margin: 0.35rem 0 0;
		max-width: 42rem;
	}
</style>
