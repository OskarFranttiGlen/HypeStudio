<script lang="ts">
	import HypeStateIcon from './HypeStateIcon.svelte';
	import { HYPE_STATES, petSrcFor, type HypeState } from './studio-config';
	import { clearPetUpload, studio, uploadPet } from './studio-store.svelte';

	let uploadErrors = $state<Partial<Record<HypeState, string>>>({});

	function onPetNameInput(event: Event): void {
		studio.config = {
			...studio.config,
			petName: (event.currentTarget as HTMLInputElement).value
		};
	}

	async function onUpload(state: HypeState, event: Event): Promise<void> {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;
		const err = await uploadPet(state, file);
		uploadErrors = { ...uploadErrors, [state]: err ?? '' };
		input.value = '';
	}

	function onReset(state: HypeState): void {
		clearPetUpload(state);
		uploadErrors = { ...uploadErrors, [state]: '' };
	}
</script>

<section class="dash-card">
	<h2>Pets</h2>
	<div class="field">
		<label for="pet-name">Pet name</label>
		<input id="pet-name" value={studio.config.petName} oninput={onPetNameInput} />
	</div>
	<div class="pet-upload-grid">
		{#each HYPE_STATES as state (state)}
			{@const pet = studio.config.levels[state].pet}
			<div class="pet-slot">
				<div class="pet-slot-title">
					<HypeStateIcon {state} size={18} />
					<strong>{studio.config.levels[state].label}</strong>
				</div>
				<div class="pet-slot-preview" data-state={state}>
					{#if pet.mode === 'default'}
						<span class="pet-slot-icon">
							<HypeStateIcon {state} size={40} />
						</span>
					{:else}
						<img src={petSrcFor(pet)} alt="" aria-hidden="true" />
					{/if}
				</div>
				<p class="dash-muted">
					{pet.mode === 'custom' ? (pet.customName ?? 'Custom upload') : 'Default pet'}
				</p>
				<div class="pet-slot-actions">
					<label class="ghost-btn primary file-btn">
						Upload
						<input type="file" accept="image/*" onchange={(e) => onUpload(state, e)} />
					</label>
					{#if pet.mode === 'custom'}
						<button type="button" class="ghost-btn" onclick={() => onReset(state)}>
							Use default
						</button>
					{/if}
				</div>
				{#if uploadErrors[state]}
					<p class="dash-muted" style="color: #ff7b7b">{uploadErrors[state]}</p>
				{/if}
			</div>
		{/each}
	</div>
</section>
