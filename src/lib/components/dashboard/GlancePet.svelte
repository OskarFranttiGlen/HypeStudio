<script lang="ts">
	import { petSrcFor } from './studio-config';
	import { currentHypeState, studio } from './studio-store.svelte';

	const state = $derived(currentHypeState());
	const level = $derived(studio.config.levels[state]);
	const petSrc = $derived(petSrcFor(level.pet));
</script>

<div class="glance-pet" data-state={state} aria-label="Overlay pet {level.label}">
	<img class="glance-pet-img" src={petSrc} alt="{level.label} pet animation" />
</div>
