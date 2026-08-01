<script lang="ts">
	import AdminChatSimulator from './AdminChatSimulator.svelte';
	import AdminHypeStateChips from './AdminHypeStateChips.svelte';
	import AdminStreamerSelect from './AdminStreamerSelect.svelte';
	import type { HypeState } from '$lib/components/dashboard/studio-config';
	import type { AdminSimulateTarget } from '$lib/server/admin-targets';
	import type { SimulateHypeResult } from './admin-simulate-panel';

	interface Props {
		targets: AdminSimulateTarget[];
		filtered: AdminSimulateTarget[];
		query: string;
		selectedId: string;
		loading: boolean;
		error: string | null;
		hypeState: HypeState;
		busy: boolean;
		result: SimulateHypeResult | null;
		onQueryChange: (value: string) => void;
		onSelect: (authUserId: string) => void;
		onSimulate: (state: HypeState) => void;
	}

	let {
		targets,
		filtered,
		query,
		selectedId,
		loading,
		error,
		hypeState,
		busy,
		result,
		onQueryChange,
		onSelect,
		onSimulate
	}: Props = $props();
</script>

<div class="admin-simulate-controls">
	<section class="admin-card">
		<h2>Simulate hype</h2>
		<p class="admin-muted">
			Pins live overlay + dashboard for the streamer (same Realtime path as Kick).
		</p>

		<AdminStreamerSelect
			{targets}
			{filtered}
			{query}
			{selectedId}
			{loading}
			{error}
			{onQueryChange}
			{onSelect}
		/>

		<p class="admin-field">Hype state</p>
		<AdminHypeStateChips
			selected={hypeState}
			disabled={!selectedId || busy || loading}
			onSelect={onSimulate}
		/>

		{#if result}
			<p class="admin-result" data-ok={result.ok}>
				{#if result.ok}
					Pet set to {result.state} (score {result.score}).
				{:else}
					Simulate failed: {result.error ?? 'unknown'}{result.step
						? ` (${result.step})`
						: ''}.{result.detail ? ` ${result.detail}` : ''}
				{/if}
			</p>
		{/if}
	</section>

	<AdminChatSimulator authUserId={selectedId} disabled={loading} scenario={hypeState} />
</div>
