<script lang="ts">
	import { petSrcFor } from './studio-config';
	import { currentHypeState, studio } from './studio-store.svelte';

	const state = $derived(currentHypeState());
	const level = $derived(studio.config.levels[state]);
	const petSrc = $derived(petSrcFor(level.pet));
</script>

<section class="dash-card pet-card">
	<div class="pet-stage" data-state={state}>
		<img class="pet-img" src={petSrc} alt="" aria-hidden="true" />
		<div class="pet-pulse" aria-hidden="true"></div>
	</div>
	<div>
		<h2>Overlay pet</h2>
		<p class="dash-muted">
			<strong>{studio.config.petName}</strong> · {level.label}
		</p>
		<p class="dash-muted">
			Reactive companion on your OBS overlay — pulses with chat hype in real time.
		</p>
	</div>
</section>
