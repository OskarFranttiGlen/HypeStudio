<script lang="ts">
	import './admin-simulate-panel.css';
	import AdminStreamerSelect from './AdminStreamerSelect.svelte';
	import AdminChatSimulator from './AdminChatSimulator.svelte';
	import { HYPE_STATES, type HypeState } from '$lib/components/dashboard/studio-config';
	import type { AdminSimulateTarget } from '$lib/server/admin-targets';
	import {
		fetchAdminTargets,
		postSimulateHype,
		type SimulateHypeResult
	} from './admin-simulate-panel';
	import { onMount } from 'svelte';

	interface Props {
		targets: AdminSimulateTarget[];
	}

	let { targets: initialTargets }: Props = $props();

	let targets = $state<AdminSimulateTarget[]>([]);
	let query = $state('');
	let selectedId = $state('');
	let hypeState = $state<HypeState>('hyped');
	let busy = $state(false);
	let loadingTargets = $state(true);
	let loadError = $state<string | null>(null);
	let result = $state<SimulateHypeResult | null>(null);

	const filtered = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return targets;
		return targets.filter(
			(target) =>
				target.username.toLowerCase().includes(q) || target.authUserId.toLowerCase().includes(q)
		);
	});

	const effectiveSelectedId = $derived(selectedId || filtered[0]?.authUserId || '');

	onMount(() => {
		void (async () => {
			const { targets: fresh, error: fetchError } = await fetchAdminTargets();
			targets = fresh.length > 0 ? fresh : initialTargets;
			loadError = fetchError;
			loadingTargets = false;
		})();
	});

	async function simulate(): Promise<void> {
		if (!effectiveSelectedId || busy) return;
		busy = true;
		result = null;
		try {
			result = await postSimulateHype(effectiveSelectedId, hypeState);
		} catch {
			result = { ok: false, error: 'request_failed' };
		} finally {
			busy = false;
		}
	}
</script>

<section class="admin-card">
	<h2>Simulate hype</h2>

	<AdminStreamerSelect
		{targets}
		{filtered}
		{query}
		selectedId={effectiveSelectedId}
		loading={loadingTargets}
		error={loadError}
		onQueryChange={(value) => {
			query = value;
		}}
		onSelect={(authUserId) => {
			selectedId = authUserId;
		}}
	/>

	<label class="admin-field" for="admin-hype-state">Chat vibe</label>
	<select id="admin-hype-state" bind:value={hypeState}>
		{#each HYPE_STATES as state (state)}
			<option value={state}>{state}</option>
		{/each}
	</select>

	<button
		type="button"
		class="admin-submit"
		disabled={!effectiveSelectedId || busy || loadingTargets}
		onclick={simulate}
	>
		{busy ? 'Simulating…' : 'Simulate'}
	</button>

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

<AdminChatSimulator authUserId={effectiveSelectedId} disabled={loadingTargets} />
