<script lang="ts">
	import RangeControl from './RangeControl.svelte';
	import { petSrcFor, type HypeState } from './studio-config';
	import { clearPetUpload, studio, updateLevelMinScore, uploadPet } from './studio-store.svelte';
	import PetVibeChips from './PetVibeChips.svelte';
	import HypeStateIcon from './HypeStateIcon.svelte';

	interface Props {
		petState: HypeState;
	}

	let { petState }: Props = $props();

	let uploadError = $state('');
	const scoreMax = $derived(Math.max(300, studio.config.levels.feral.minScore + 40));
	const level = $derived(studio.config.levels[petState]);
	const pet = $derived(level.pet);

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
	<RangeControl
		id="pet-score-{petState}"
		label="{level.label} plays from score"
		value={level.minScore}
		min={0}
		max={scoreMax}
		step={5}
		disabled={petState === 'idle'}
		hint={petState === 'idle' ? 'Always on from zero' : 'Drag to set when this pet appears'}
		onchange={(value) => updateLevelMinScore(petState, value)}
	/>
	<PetVibeChips {petState} label={level.label} vibes={level.vibes} />
	<div class="pet-slot-actions">
		<label class="ghost-btn primary file-btn">
			Upload custom sprite
			<input type="file" accept="image/*" onchange={onUpload} />
		</label>
		{#if pet.mode === 'custom'}
			<button type="button" class="ghost-btn" onclick={() => void clearPetUpload(petState)}>
				Use default
			</button>
		{/if}
	</div>
	{#if uploadError}
		<p class="dash-muted" style="color: #ff7b7b">{uploadError}</p>
	{/if}
</div>
