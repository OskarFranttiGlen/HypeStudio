<script lang="ts">
	import { petSrcFor, type HypeState, type PetSlot } from '$lib/components/dashboard/studio-config';
	import OverlayHypeBar from '$lib/components/overlay/OverlayHypeBar.svelte';
	import { createPetCrossfade } from '$lib/components/overlay/pet-crossfade.svelte';
	import type { HypeThresholds } from '$lib/hype-engine/score';
	import { posToCornerStyle, posToPetTransform, type OverlayPos } from '$lib/overlay/params';

	interface Props {
		state: HypeState;
		pets: Record<HypeState, PetSlot>;
		pos: OverlayPos;
		scale: number;
		opacity: number;
		showHypeBar?: boolean;
		hypeScore?: number;
		hypeThresholds?: HypeThresholds | null;
	}

	let {
		state: targetState,
		pets,
		pos,
		scale,
		opacity,
		showHypeBar = false,
		hypeScore = 0,
		hypeThresholds = null
	}: Props = $props();

	const pet = createPetCrossfade(() => targetState);
	const anchor = $derived(posToCornerStyle(pos));
	const petTransform = $derived(posToPetTransform(pos, showHypeBar));
	const incomingPet = $derived(pets[pet.displayState]);
	const outgoingPet = $derived(pet.outgoingState ? pets[pet.outgoingState] : null);
</script>

<div
	class="overlay-pet"
	class:overlay-pet--center={pos === 'center'}
	style:top={anchor.top}
	style:right={anchor.right}
	style:bottom={anchor.bottom}
	style:left={anchor.left}
	style:transform={petTransform}
	style:--overlay-scale={scale}
	style:opacity
	data-state={pet.displayState}
	aria-label="Hype pet {pet.displayState}"
>
	{#if outgoingPet && pet.outgoingState}
		<img
			class="pet-layer pet-layer--out"
			src={petSrcFor(outgoingPet)}
			alt=""
			width="256"
			height="256"
			style:opacity={1 - pet.mix}
		/>
	{/if}
	<img
		class="pet-layer pet-layer--in"
		src={petSrcFor(incomingPet)}
		alt=""
		width="256"
		height="256"
		style:opacity={pet.outgoingState ? pet.mix : 1}
	/>
	{#if showHypeBar && hypeThresholds}
		<OverlayHypeBar state={pet.displayState} score={hypeScore} thresholds={hypeThresholds} />
	{/if}
</div>

<style>
	.overlay-pet {
		position: fixed;
		z-index: 1;
		width: calc(180px * var(--overlay-scale, 1));
		height: calc(180px * var(--overlay-scale, 1));
		pointer-events: none;
	}
	.pet-layer {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: contain;
		image-rendering: pixelated;
		transition: opacity 80ms linear;
	}
</style>
