<script lang="ts">
	import { onDestroy } from 'svelte';
	import {
		AUTO_MESSAGE_COUNT,
		createChatSimulator,
		MOCK_CHAT_SCENARIOS,
		type MockChatScenario
	} from './admin-chat-simulator.svelte';

	interface Props {
		authUserId: string;
		disabled?: boolean;
		/** Keep scenario aligned with admin hype chips (idle → calm). */
		scenario?: MockChatScenario | 'idle';
	}

	let { authUserId, disabled = false, scenario }: Props = $props();

	const sim = createChatSimulator(
		() => authUserId,
		() => disabled
	);

	$effect(() => {
		const next = scenario === 'idle' ? 'calm' : scenario;
		if (next && (MOCK_CHAT_SCENARIOS as readonly string[]).includes(next)) {
			sim.scenario = next as MockChatScenario;
		}
	});

	onDestroy(() => sim.destroy());

	const countLabel = $derived(
		sim.count === AUTO_MESSAGE_COUNT ? 'auto (scenario default)' : String(sim.count)
	);
</script>

<section class="admin-card admin-chat-sim">
	<h2>Simulate chat (real engine)</h2>
	<p class="admin-muted">
		Injects mock Kick chat through the weighted hype engine — the overlay reacts live via Realtime.
	</p>

	<label class="admin-field" for="admin-chat-scenario">Scenario</label>
	<select id="admin-chat-scenario" bind:value={sim.scenario} {disabled}>
		{#each MOCK_CHAT_SCENARIOS as s (s)}
			<option value={s}>{s}</option>
		{/each}
	</select>

	<label class="admin-field" for="admin-chat-count">Messages per wave: {countLabel}</label>
	<input
		id="admin-chat-count"
		type="range"
		min="0"
		max="70"
		step="5"
		bind:value={sim.count}
		{disabled}
	/>

	<label class="admin-field" for="admin-chat-rate">Live rate: {sim.rateMs}ms</label>
	<input
		id="admin-chat-rate"
		type="range"
		min="600"
		max="3000"
		step="200"
		value={sim.rateMs}
		{disabled}
		onchange={(e) => sim.onRateChange(Number((e.target as HTMLInputElement).value))}
	/>

	<div class="admin-chat-actions">
		<button
			type="button"
			class="admin-submit"
			disabled={!authUserId || sim.busy || disabled}
			onclick={sim.sendWave}
		>
			{sim.busy ? 'Sending…' : 'Send hype wave'}
		</button>
		<button
			type="button"
			class="admin-submit admin-submit--ghost"
			disabled={!authUserId || disabled}
			onclick={sim.toggleLive}
		>
			{sim.liveLabel}
		</button>
	</div>

	{#if sim.result}
		<p class="admin-result" data-ok={sim.result.ok}>
			{#if sim.result.ok}
				{sim.result.messagesSent} msgs → {sim.result.state} (score {sim.result.score}){sim.result
					.spike
					? ' · spike'
					: ''}
			{:else}
				Chat sim failed: {sim.result.error ?? 'unknown'}{sim.result.step
					? ` (${sim.result.step})`
					: ''}.
			{/if}
		</p>
	{/if}
</section>
