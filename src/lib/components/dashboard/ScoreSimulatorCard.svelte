<script lang="ts">
	import HypeStateIcon from './HypeStateIcon.svelte';
	import { currentHypeState, setSessionScore, studio } from './studio-store.svelte';

	const state = $derived(currentHypeState());
	const level = $derived(studio.config.levels[state]);
	const maxScore = $derived(
		Math.max(studio.config.levels.feral.minScore, studio.sessionScore, 300)
	);

	function onScoreInput(event: Event): void {
		const target = event.currentTarget as HTMLInputElement;
		setSessionScore(Number(target.value));
	}
</script>

<section class="dash-card score-scrub">
	<h2>Score simulator</h2>
	<p class="dash-muted score-preview">
		Preview hype state at <strong>{studio.sessionScore}</strong> —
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
</section>
