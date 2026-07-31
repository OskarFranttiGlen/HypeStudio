<script lang="ts">
	import './admin-simulate-panel.css';
	import { HYPE_STATES, type HypeState } from '$lib/components/dashboard/studio-config';
	import type { AdminSimulateTarget } from '$lib/server/admin-targets';
	import {
		filterAdminTargets,
		findTargetByUsername,
		postSimulateHype,
		type SimulateHypeResult
	} from './admin-simulate-panel';

	interface Props {
		targets: AdminSimulateTarget[];
	}

	let { targets }: Props = $props();

	let query = $state('');
	let selectedId = $state('');
	let hypeState = $state<HypeState>('hyped');
	let busy = $state(false);
	let result = $state<SimulateHypeResult | null>(null);

	const selected = $derived(targets.find((target) => target.authUserId === selectedId) ?? null);
	const filtered = $derived(filterAdminTargets(targets, query));

	$effect(() => {
		if (!selectedId && targets[0]) selectedId = targets[0].authUserId;
	});

	function pickTarget(target: AdminSimulateTarget): void {
		selectedId = target.authUserId;
		query = target.username;
		result = null;
	}

	async function simulate(): Promise<void> {
		if (!selectedId || busy) return;
		busy = true;
		result = null;
		try {
			result = await postSimulateHype(selectedId, hypeState);
		} catch {
			result = { ok: false, error: 'request_failed' };
		} finally {
			busy = false;
		}
	}
</script>

<section class="admin-card">
	<h2>Simulate hype</h2>

	<label class="admin-field" for="admin-user-search">Streamer</label>
	<input
		id="admin-user-search"
		type="search"
		placeholder="Search streamers…"
		autocomplete="off"
		bind:value={query}
		oninput={() => {
			const match = findTargetByUsername(targets, query);
			if (match) selectedId = match.authUserId;
		}}
		onfocus={() => {
			if (selected && query === selected.username) query = '';
		}}
	/>

	<ul class="admin-target-list" role="listbox" aria-label="Streamers">
		{#each filtered as target (target.authUserId)}
			<li>
				<button
					type="button"
					class="admin-target"
					class:admin-target--selected={selectedId === target.authUserId}
					role="option"
					aria-selected={selectedId === target.authUserId}
					onclick={() => pickTarget(target)}
				>
					<strong>{target.username}</strong>
					<span>{target.activeSessionId ? 'Live session' : 'No active session'}</span>
				</button>
			</li>
		{/each}
	</ul>

	<label class="admin-field" for="admin-hype-state">Chat vibe</label>
	<select id="admin-hype-state" bind:value={hypeState}>
		{#each HYPE_STATES as state (state)}
			<option value={state}>{state}</option>
		{/each}
	</select>

	<button type="button" class="admin-submit" disabled={!selectedId || busy} onclick={simulate}>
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
