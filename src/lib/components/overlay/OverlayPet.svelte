<script lang="ts">
	import { petSrcFor, type HypeState, type PetSlot } from '$lib/components/dashboard/studio-config';
	import { crossfadeMix } from '$lib/components/overlay/overlay-pet-transition';
	import { posToCornerStyle, type OverlayPos } from '$lib/overlay/params';

	interface Props {
		state: HypeState;
		pets: Record<HypeState, PetSlot>;
		pos: OverlayPos;
		scale: number;
		opacity: number;
	}

	let { state: targetState, pets, pos, scale, opacity }: Props = $props();

	let displayState = $state<HypeState>('idle');
	let outgoingState = $state<HypeState | null>(null);
	let mix = $state(1);

	const anchor = $derived(posToCornerStyle(pos));
	const incomingPet = $derived(pets[displayState]);
	const outgoingPet = $derived(outgoingState ? pets[outgoingState] : null);

	$effect(() => {
		const next = targetState;
		if (next === displayState && mix >= 1) return;

		outgoingState = displayState;
		displayState = next;
		mix = 0;

		const started = performance.now();
		let frame = 0;

		const tick = (now: number): void => {
			mix = crossfadeMix(now - started);
			if (mix < 1) {
				frame = requestAnimationFrame(tick);
				return;
			}
			outgoingState = null;
		};

		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	});
</script>

<div
	class="overlay-pet"
	class:overlay-pet--center={pos === 'center'}
	style:top={anchor.top}
	style:right={anchor.right}
	style:bottom={anchor.bottom}
	style:left={anchor.left}
	style:transform={anchor.transform}
	style:--overlay-scale={scale}
	style:opacity
	data-state={displayState}
	aria-label="Hype pet {displayState}"
>
	{#if outgoingPet && outgoingState}
		<img
			class="pet-layer pet-layer--out"
			src={petSrcFor(outgoingPet)}
			alt=""
			width="256"
			height="256"
			style:opacity={1 - mix}
		/>
	{/if}
	<img
		class="pet-layer pet-layer--in"
		src={petSrcFor(incomingPet)}
		alt=""
		width="256"
		height="256"
		style:opacity={outgoingState ? mix : 1}
	/>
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
