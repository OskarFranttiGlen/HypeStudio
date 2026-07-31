<script lang="ts">
	import HypeStateIcon from './HypeStateIcon.svelte';
	import { CHAT_SENTIMENTS } from './studio-config';
	import { currentHypeState, setSessionScore, setSessionVibe, studio } from './studio-store.svelte';

	const state = $derived(currentHypeState());
	const level = $derived(studio.config.levels[state]);
	const maxScore = $derived(
		Math.max(studio.config.levels.feral.minScore, studio.sessionScore, 300)
	);
	const locked = $derived(studio.hasLiveSession);

	function onScoreInput(event: Event): void {
		setSessionScore(Number((event.currentTarget as HTMLInputElement).value));
	}

	function onVibeChange(event: Event): void {
		const value = (event.currentTarget as HTMLSelectElement).value;
		setSessionVibe(value === '' ? null : (value as (typeof CHAT_SENTIMENTS)[number]));
	}
</script>

<section class="dash-card score-scrub">
	<h2>Score simulator</h2>
	{#if locked}
		<p class="dash-muted score-preview">
			Live session drives score — stop the session to scrub locally.
		</p>
	{:else}
		<p class="dash-muted score-preview">
			Preview hype state at <strong>{studio.sessionScore}</strong>
			{#if studio.sessionVibe}
				with <strong>{studio.sessionVibe}</strong> vibe
			{/if}
			—
			<HypeStateIcon {state} size={16} />
			{level.label}
		</p>
	{/if}
	<input
		type="range"
		min="0"
		max={maxScore}
		value={studio.sessionScore}
		aria-label="Session hype score"
		disabled={locked}
		oninput={onScoreInput}
	/>
	<div class="field score-vibe-field">
		<label for="session-vibe">Chat vibe</label>
		<select
			id="session-vibe"
			value={studio.sessionVibe ?? ''}
			disabled={locked}
			onchange={onVibeChange}
		>
			<option value="">None</option>
			{#each CHAT_SENTIMENTS as vibe (vibe)}
				<option value={vibe}>{vibe}</option>
			{/each}
		</select>
	</div>
</section>
