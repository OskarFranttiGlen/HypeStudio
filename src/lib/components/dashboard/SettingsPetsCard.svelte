<script lang="ts">
	import PetReactionAdd from './PetReactionAdd.svelte';
	import PetReactionSlot from './PetReactionSlot.svelte';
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
			{#each studio.levelErrors as error (error)}
				<li>{error}</li>
			{/each}
		</ul>
	{/if}
</section>

<section class="dash-card pet-reactions" aria-labelledby="pet-reactions-title">
	<h2 id="pet-reactions-title">Pet reactions</h2>
	<p class="dash-muted">
		Extra emotes for events like gift subs, donations, and raids. Preview only — overlay playback is
		not wired yet.
	</p>
	{#if studio.config.reactions.length}
		<div class="pet-upload-grid">
			{#each studio.config.reactions as reaction (reaction.id)}
				<PetReactionSlot {reaction} />
			{/each}
		</div>
	{/if}
	<PetReactionAdd />
</section>
