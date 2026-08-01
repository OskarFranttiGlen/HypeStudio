<script lang="ts">
	import { onDestroy } from 'svelte';
	import {
		startScoreWobble,
		wobbleBandForState,
		type ScoreWobbleHandle
	} from './preview-score-for-state';
	import HypeStateIcon from './HypeStateIcon.svelte';
	import { HYPE_STATES, resolvePetState, type HypeState } from './studio-config';
	import {
		beginPreviewScrub,
		endPreviewScrub,
		setSessionScore,
		studio
	} from './studio-store.svelte';

	let selected = $state<HypeState | null>(null);
	let wobble: ScoreWobbleHandle | null = null;

	const hypeState = $derived(
		studio.liveHypeState && !studio.previewScrub
			? studio.liveHypeState
			: resolvePetState(studio.sessionScore, studio.sessionVibe, studio.config.levels)
	);
	const previewing = $derived(studio.previewScrub);

	function stopWobble(): void {
		wobble?.stop();
		wobble = null;
	}

	function selectState(next: HypeState): void {
		selected = next;
		beginPreviewScrub();
		stopWobble();
		const band = wobbleBandForState(next, studio.config.levels);
		wobble = startScoreWobble(band, (score) => setSessionScore(score));
	}

	function followLive(): void {
		selected = null;
		stopWobble();
		endPreviewScrub();
	}

	onDestroy(stopWobble);
</script>

<div class="hype-preview-dock">
	<div class="hype-preview-pill" role="group" aria-label="Preview hype state">
		<span class="hype-preview-pill-label">Preview</span>
		{#each HYPE_STATES as item (item)}
			<button
				type="button"
				class={`hype-preview-chip${selected === item || (!selected && hypeState === item) ? ' hype-preview-chip-active' : ''}`}
				aria-pressed={selected === item}
				onclick={() => selectState(item)}
			>
				<HypeStateIcon state={item} size={14} />
				{studio.config.levels[item].label}
			</button>
		{/each}
		{#if previewing}
			<button type="button" class="hype-preview-live" onclick={followLive}>Follow live</button>
		{/if}
	</div>
</div>
