<script lang="ts">
	import HypeStateIcon from './HypeStateIcon.svelte';
	import { CHAT_SENTIMENTS, resolvePetState } from './studio-config';
	import {
		beginPreviewScrub,
		setSessionScore,
		setSessionVibe,
		studio
	} from './studio-store.svelte';

	const state = $derived(
		studio.liveHypeState && !studio.previewScrub
			? studio.liveHypeState
			: resolvePetState(studio.sessionScore, studio.sessionVibe, studio.config.levels)
	);
	const level = $derived(studio.config.levels[state]);
	const maxScore = $derived(
		Math.max(studio.config.levels.feral.minScore, studio.sessionScore, 300)
	);

	function onScoreInput(event: Event): void {
		beginPreviewScrub();
		setSessionScore(Number((event.currentTarget as HTMLInputElement).value));
	}

	function onVibeChange(event: Event): void {
		const value = (event.currentTarget as HTMLSelectElement).value;
		beginPreviewScrub();
		setSessionVibe(value === '' ? null : (value as (typeof CHAT_SENTIMENTS)[number]));
	}
</script>

<section class="dash-card score-scrub">
	<h2>Score simulator</h2>
	<p class="dash-muted score-preview">
		Preview hype state at <strong>{studio.sessionScore}</strong>
		{#if studio.sessionVibe}
			with <strong>{studio.sessionVibe}</strong> vibe
		{/if}
		—
		<HypeStateIcon {state} size={16} />
		{level.label}
	</p>
	<input
		type="range"
		min="0"
		max={maxScore}
		value={studio.sessionScore}
		aria-label="Session hype score"
		oninput={onScoreInput}
	/>
	<div class="field score-vibe-field">
		<label for="session-vibe">Chat vibe</label>
		<select id="session-vibe" value={studio.sessionVibe ?? ''} onchange={onVibeChange}>
			<option value="">None</option>
			{#each CHAT_SENTIMENTS as vibe (vibe)}
				<option value={vibe}>{vibe}</option>
			{/each}
		</select>
	</div>
</section>
