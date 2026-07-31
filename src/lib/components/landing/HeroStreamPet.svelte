<script lang="ts">
	import { onMount } from 'svelte';
	import {
		createDefaultPet,
		petSrcFor,
		type HypeState
	} from '$lib/components/dashboard/studio-config';
	import {
		beginPetCrossfade,
		createPetCrossfadeLayer,
		finishPetCrossfade,
		nextLandingDemoState,
		PET_CROSSFADE_MS,
		revealPetCrossfade,
		type PetCrossfadeLayer
	} from './hero-stream-demo';

	let demoState = $state<HypeState>('hyped');
	let layerId = $state(1);
	let layers = $state<PetCrossfadeLayer[]>([
		createPetCrossfadeLayer('hyped', petSrcFor(createDefaultPet('hyped')), 1, true)
	]);
	let fadeTimers: number[] = [];

	function clearFadeTimers(): void {
		for (const timer of fadeTimers) window.clearTimeout(timer);
		fadeTimers = [];
	}

	function advancePet(): void {
		const outgoingId = layers.find((layer) => layer.visible)?.id;
		const nextState = nextLandingDemoState(demoState);
		layerId += 1;
		const incomingId = layerId;
		demoState = nextState;
		layers = beginPetCrossfade(
			layers,
			nextState,
			petSrcFor(createDefaultPet(nextState)),
			incomingId
		);

		requestAnimationFrame(() => {
			layers = revealPetCrossfade(layers, incomingId);
		});

		if (outgoingId === undefined) return;
		fadeTimers.push(
			window.setTimeout(() => {
				layers = finishPetCrossfade(layers, outgoingId);
			}, PET_CROSSFADE_MS)
		);
	}

	onMount(() => {
		const timer = setInterval(advancePet, 3500);
		return () => {
			clearInterval(timer);
			clearFadeTimers();
		};
	});
</script>

<div class="stream-pet" data-state={demoState} aria-live="polite">
	{#each layers as layer (layer.id)}
		<img
			class={`stream-pet-img${layer.visible ? ' is-visible' : ''}`}
			data-state={layer.state}
			src={layer.src}
			alt={layer.visible ? `Hype pet in ${layer.state} state` : ''}
			aria-hidden={!layer.visible}
		/>
	{/each}
</div>
