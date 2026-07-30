<script lang="ts">
	import {
		createDefaultPet,
		petSrcFor,
		type HypeState
	} from '$lib/components/dashboard/studio-config';
	import { posToCornerStyle, type OverlayPos } from '$lib/overlay/params';

	interface Props {
		state: HypeState;
		pos: OverlayPos;
		scale: number;
		opacity: number;
	}

	let { state, pos, scale, opacity }: Props = $props();

	const petSrc = $derived(petSrcFor(createDefaultPet(state)));
	const anchor = $derived(posToCornerStyle(pos));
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
	data-state={state}
	aria-label="Hype pet {state}"
>
	<img src={petSrc} alt="" width="256" height="256" />
</div>

<style>
	.overlay-pet {
		position: fixed;
		z-index: 1;
		width: calc(180px * var(--overlay-scale, 1));
		height: calc(180px * var(--overlay-scale, 1));
		pointer-events: none;
		transition: opacity 200ms ease-out;
	}
	.overlay-pet img {
		width: 100%;
		height: 100%;
		object-fit: contain;
		image-rendering: pixelated;
		transition: opacity 200ms ease-out;
	}
</style>
