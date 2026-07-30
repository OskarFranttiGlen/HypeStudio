<script lang="ts">
	import PetGeneratePanel from './PetGeneratePanel.svelte';
	import PetStateSlot from './PetStateSlot.svelte';
	import { HYPE_STATES } from './studio-config';
	import { studio } from './studio-store.svelte';

	function onPetNameInput(event: Event): void {
		studio.config = {
			...studio.config,
			petName: (event.currentTarget as HTMLInputElement).value
		};
	}
</script>

<PetGeneratePanel />

<section class="dash-card">
	<h2>Pets</h2>
	<p class="dash-muted">Defaults work for most streams — drag sliders only if you want to tune.</p>
	<div class="field">
		<label for="pet-name">Pet name</label>
		<input id="pet-name" value={studio.config.petName} oninput={onPetNameInput} />
	</div>
	<div class="pet-upload-grid">
		{#each HYPE_STATES as petState (petState)}
			<PetStateSlot {petState} />
		{/each}
	</div>
	{#if studio.levelErrors.length}
		<ul class="error-list">
			{#each studio.levelErrors as error, i (i)}
				<li>{error}</li>
			{/each}
		</ul>
	{/if}
</section>
