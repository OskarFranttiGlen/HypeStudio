<script lang="ts">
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

<section class="dash-card">
	<h2>Pets</h2>
	<p class="dash-muted">Each pet plays when hype score or AI chat vibe matches.</p>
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
