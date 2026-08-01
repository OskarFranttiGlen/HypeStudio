<script lang="ts">
	import { EyeOff } from '@lucide/svelte';
	import OverlayHypeBar from '$lib/components/overlay/OverlayHypeBar.svelte';
	import { petSrcFor, resolvePetState } from './studio-config';
	import { studio } from './studio-store.svelte';

	let revealed = $state(false);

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
	class={`glance-pet${showHypeBar && revealed ? ' glance-pet--bar' : ''}${revealed ? ' glance-pet--revealed' : ' glance-pet--mystery'}`}
	data-state={state}
	aria-label={revealed ? `Overlay pet ${level.label}` : 'Who’s that pet?'}
>
	{#if revealed}
		<button
			type="button"
			class="glance-pet-hide"
			aria-label="Hide pet"
			onclick={() => (revealed = false)}
		>
			<EyeOff size={14} strokeWidth={2.25} aria-hidden="true" />
		</button>
		<p class="glance-pet-name">{studio.config.petName}</p>
		<div class="glance-pet-stage glance-pet-stage--pop" style:--overlay-scale={1}>
			{#key state}
				<img class="glance-pet-img" src={petSrc} alt="{level.label} pet animation" />
			{/key}
			{#if showHypeBar}
				<OverlayHypeBar {state} score={studio.sessionScore} {thresholds} />
			{/if}
		</div>
	{:else}
		<p class="glance-pet-name glance-pet-name--mystery">???</p>
		<button
			type="button"
			class="glance-pet-mystery"
			aria-label="Reveal pet"
			onclick={() => (revealed = true)}
		>
			<span aria-hidden="true">?</span>
		</button>
	{/if}
</div>
