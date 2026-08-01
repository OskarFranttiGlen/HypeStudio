<script lang="ts">
	import RangeControl from './RangeControl.svelte';
	import { HYPE_STATES, resolvePetState, type HypeState } from './studio-config';
	import { maxPreviewScore, previewScoreForState } from './preview-score-for-state';
	import {
		beginPreviewScrub,
		endPreviewScrub,
		setSessionScore,
		studio
	} from './studio-store.svelte';

	let selected = $state<HypeState | null>(null);
	const hypeState = $derived(
		studio.liveHypeState && !studio.previewScrub
			? studio.liveHypeState
			: resolvePetState(studio.sessionScore, studio.sessionVibe, studio.config.levels)
	);
	const scoreMax = $derived(maxPreviewScore(studio.config.levels, studio.sessionScore));
	const previewing = $derived(studio.previewScrub);

	function selectState(next: HypeState): void {
		selected = next;
		beginPreviewScrub();
		setSessionScore(previewScoreForState(next, studio.config.levels));
	}

	function followLive(): void {
		selected = null;
		endPreviewScrub();
	}
</script>

<div class="hype-scrubber">
	<div class="hype-state-toggles" role="group" aria-label="Preview hype state">
		{#each HYPE_STATES as item (item)}
			<button
				type="button"
				class={`preset-chip${selected === item || (!selected && hypeState === item) ? ' preset-chip-active' : ''}`}
				aria-pressed={selected === item}
				onclick={() => selectState(item)}
			>
				<strong>{studio.config.levels[item].label}</strong>
			</button>
		{/each}
	</div>
	{#if selected || previewing}
		<RangeControl
			id="dashboard-hype-score"
			label="Preview hype score"
			value={studio.sessionScore}
			min={0}
			max={scoreMax}
			step={1}
			hint="Local preview — pet updates here. Poll will not overwrite until you follow live."
			onchange={(value) => {
				beginPreviewScrub();
				setSessionScore(value);
			}}
		/>
		<div class="dash-actions">
			<button type="button" class="ghost-btn" onclick={followLive}>Follow live</button>
		</div>
	{:else}
		<p class="dash-muted">Select a state to preview the pet and open the score slider.</p>
	{/if}
</div>
