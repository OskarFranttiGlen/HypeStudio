<script lang="ts">
	import { petSrcFor, type HypeState, type PetSlot } from '$lib/components/dashboard/studio-config';
	import { createHypeSpikeToast } from '$lib/components/overlay/create-hype-spike-toast.svelte';
	import OverlayHypeStack from '$lib/components/overlay/OverlayHypeStack.svelte';
	import OverlayHypeToast from '$lib/components/overlay/OverlayHypeToast.svelte';
	import { createPetCrossfade } from '$lib/components/overlay/pet-crossfade.svelte';
	import './overlay-pet.css';
	import type { HypeThresholds } from '$lib/hype-engine/score';
	import { hypeStateReason } from '$lib/overlay/hype-state-reason';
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
	const spikeToast = createHypeSpikeToast(() => targetState);
	const anchor = $derived(posToCornerStyle(pos));
	const petTransform = $derived(posToPetTransform(pos, showHypeBar));
	const incomingPet = $derived(pets[pet.displayState]);
	const outgoingPet = $derived(pet.outgoingState ? pets[pet.outgoingState] : null);
	const stateReason = $derived(
		showHypeBar && hypeThresholds
			? hypeStateReason(pet.displayState, hypeScore, hypeThresholds)
			: null
	);
</script>

<div
	class={`overlay-pet${pos === 'center' ? ' overlay-pet--center' : ''}`}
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
	{#if spikeToast.toastText}
		<OverlayHypeToast text={spikeToast.toastText} />
	{/if}
	{#if showHypeBar && hypeThresholds && stateReason}
		<OverlayHypeStack
			state={pet.displayState}
			score={hypeScore}
			thresholds={hypeThresholds}
			reason={stateReason}
		/>
	{/if}
</div>
