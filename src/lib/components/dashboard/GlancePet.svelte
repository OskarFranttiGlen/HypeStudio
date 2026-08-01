<script lang="ts">
	import OverlayHypeBar from '$lib/components/overlay/OverlayHypeBar.svelte';
	import { petSrcFor, resolvePetState } from './studio-config';
	import { studio } from './studio-store.svelte';

	const state = $derived(
		studio.liveHypeState && !studio.previewScrub
			? studio.liveHypeState
			: resolvePetState(studio.sessionScore, studio.sessionVibe, studio.config.levels)
	);
	const level = $derived(studio.config.levels[state]);
	const petSrc = $derived(petSrcFor(level.pet));
	const showHypeBar = $derived(studio.config.overlay.hypeBar);
	const thresholds = $derived({
		t1: studio.config.levels.active.minScore,
		t2: studio.config.levels.hyped.minScore,
		t3: studio.config.levels.feral.minScore
	});
</script>

<div
	class={`glance-pet${showHypeBar ? ' glance-pet--bar' : ''}`}
	data-state={state}
	aria-label="Overlay pet {level.label}"
>
	<p class="glance-pet-name">{studio.config.petName}</p>
	<div class="glance-pet-stage" style:--overlay-scale={1}>
		{#key state}
			<img class="glance-pet-img" src={petSrc} alt="{level.label} pet animation" />
		{/key}
		{#if showHypeBar}
			<OverlayHypeBar {state} score={studio.sessionScore} {thresholds} />
		{/if}
	</div>
</div>
