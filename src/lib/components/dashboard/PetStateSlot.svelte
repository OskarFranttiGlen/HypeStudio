<script lang="ts">
	import HypeStateIcon from './HypeStateIcon.svelte';
	import PetVibeChips from './PetVibeChips.svelte';
	import { petSrcFor, type HypeState } from './studio-config';
	import { clearPetUpload, studio, updateLevelMinScore, uploadPet } from './studio-store.svelte';

	interface Props {
		petState: HypeState;
	}

	let { petState }: Props = $props();

	let uploadError = $state('');

	const level = $derived(studio.config.levels[petState]);
	const pet = $derived(level.pet);

	function onMinScore(event: Event): void {
		updateLevelMinScore(petState, Number((event.currentTarget as HTMLInputElement).value));
	}

	async function onUpload(event: Event): Promise<void> {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;
		uploadError = (await uploadPet(petState, file)) ?? '';
		input.value = '';
	}
</script>

<div class="pet-slot">
	<div class="pet-slot-title">
		<HypeStateIcon state={petState} size={18} />
		<strong>{level.label}</strong>
	</div>
	<div class="pet-slot-preview" data-state={petState}>
		<img class="pet-slot-anim" src={petSrcFor(pet)} alt="{petState} pet" />
	</div>
	<div class="field pet-score-field">
		<label for="pet-score-{petState}">Plays from score</label>
		<input
			id="pet-score-{petState}"
			type="number"
			min="0"
			step="1"
			disabled={petState === 'idle'}
			aria-label="{level.label} plays from score"
			value={level.minScore}
			oninput={onMinScore}
		/>
	</div>
	<PetVibeChips {petState} label={level.label} vibes={level.vibes} />
	<p class="dash-muted">
		{petState === 'idle'
			? 'Always on from 0'
			: pet.mode === 'custom'
				? (pet.customName ?? 'Custom upload')
				: 'Score or vibe triggers this pet'}
	</p>
	<div class="pet-slot-actions">
		<label class="ghost-btn primary file-btn">
			Upload
			<input type="file" accept="image/*" onchange={onUpload} />
		</label>
		{#if pet.mode === 'custom'}
			<button type="button" class="ghost-btn" onclick={() => clearPetUpload(petState)}>
				Use default
			</button>
		{/if}
	</div>
	{#if uploadError}
		<p class="dash-muted" style="color: #ff7b7b">{uploadError}</p>
	{/if}
</div>
