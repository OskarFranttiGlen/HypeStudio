<script lang="ts">
	import { petSrcFor } from './studio-config';
	import {
		PET_REACTION_TRIGGERS,
		petReactionTriggerLabel,
		type PetReaction,
		type PetReactionTrigger
	} from './pet-reactions';
	import { removePetReaction, updatePetReaction } from './studio-store.svelte';

	interface Props {
		reaction: PetReaction;
	}

	let { reaction }: Props = $props();
	const pet = $derived(reaction.pet);

	function onLabelInput(event: Event): void {
		updatePetReaction(reaction.id, {
			label: (event.currentTarget as HTMLInputElement).value
		});
	}

	function onTriggerChange(event: Event): void {
		updatePetReaction(reaction.id, {
			trigger: (event.currentTarget as HTMLSelectElement).value as PetReactionTrigger
		});
	}
</script>

<div class="pet-slot pet-reaction-slot">
	<div class="pet-slot-title">
		<strong>{reaction.label}</strong>
		<button
			type="button"
			class="ghost-btn pet-reaction-remove"
			aria-label={`Remove ${reaction.label} reaction`}
			onclick={() => removePetReaction(reaction.id)}
		>
			Remove
		</button>
	</div>
	<div class="pet-slot-preview pet-reaction-preview" data-trigger={reaction.trigger}>
		<img class="pet-slot-anim" src={petSrcFor(pet)} alt="{reaction.label} reaction pet" />
	</div>
	<div class="field pet-reaction-field">
		<label for={`reaction-label-${reaction.id}`}>Label</label>
		<input id={`reaction-label-${reaction.id}`} value={reaction.label} oninput={onLabelInput} />
	</div>
	<div class="field pet-reaction-field">
		<label for={`reaction-trigger-${reaction.id}`}>Trigger</label>
		<select
			id={`reaction-trigger-${reaction.id}`}
			value={reaction.trigger}
			onchange={onTriggerChange}
		>
			{#each PET_REACTION_TRIGGERS as trigger (trigger)}
				<option value={trigger}>{petReactionTriggerLabel(trigger)}</option>
			{/each}
		</select>
	</div>
	<p class="dash-muted pet-reaction-hint">Preview only — overlay playback is not wired yet.</p>
</div>
