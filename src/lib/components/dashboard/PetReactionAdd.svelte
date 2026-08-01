<script lang="ts">
	import {
		PET_REACTION_TRIGGERS,
		petReactionTriggerLabel,
		type PetReactionTrigger
	} from './pet-reactions';
	import { addPetReaction, studio } from './studio-store.svelte';

	let isOpen = $state(false);
	let label = $state('');
	let trigger = $state<PetReactionTrigger>('gift_sub');

	function reset(): void {
		label = '';
		trigger = 'gift_sub';
	}

	function submit(): void {
		const id = addPetReaction({ label, trigger });
		if (!id) return;
		reset();
		isOpen = false;
	}

	function cancel(): void {
		reset();
		isOpen = false;
	}
</script>

<div class="pet-reaction-add">
	{#if isOpen}
		<div class="dash-card pet-reaction-form">
			<h3>Add pet reaction</h3>
			<div class="field pet-reaction-field">
				<label for="new-reaction-label">Reaction name</label>
				<input
					id="new-reaction-label"
					value={label}
					placeholder="e.g. Gift sub, Donation, Raid"
					oninput={(e) => (label = (e.currentTarget as HTMLInputElement).value)}
				/>
			</div>
			<div class="field pet-reaction-field">
				<label for="new-reaction-trigger">Trigger</label>
				<select
					id="new-reaction-trigger"
					value={trigger}
					onchange={(e) =>
						(trigger = (e.currentTarget as HTMLSelectElement).value as PetReactionTrigger)}
				>
					{#each PET_REACTION_TRIGGERS as option (option)}
						<option value={option}>{petReactionTriggerLabel(option)}</option>
					{/each}
				</select>
			</div>
			<div class="dash-actions">
				<button type="button" class="ghost-btn primary" onclick={submit}>Add reaction</button>
				<button type="button" class="ghost-btn" onclick={cancel}>Cancel</button>
			</div>
			{#if studio.levelErrors.length}
				<p class="dash-muted" style="color: #ff7b7b">{studio.levelErrors[0]}</p>
			{/if}
		</div>
	{:else}
		<button
			type="button"
			class="ghost-btn primary pet-reaction-add-btn"
			onclick={() => (isOpen = true)}
		>
			+ Add reaction
		</button>
	{/if}
</div>
