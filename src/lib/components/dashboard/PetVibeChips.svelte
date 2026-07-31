<script lang="ts">
	import {
		CHAT_SENTIMENTS,
		HYPE_STATES,
		type ChatSentiment,
		type HypeState
	} from './studio-config';
	import { studio, toggleLevelVibe } from './studio-store.svelte';

	interface Props {
		petState: HypeState;
		label: string;
		vibes: ChatSentiment[];
	}

	let { petState, label, vibes }: Props = $props();

	function vibeOwner(vibe: ChatSentiment): HypeState | null {
		for (const candidate of HYPE_STATES) {
			if (studio.config.levels[candidate].vibes.includes(vibe)) return candidate;
		}
		return null;
	}
</script>

<fieldset class="pet-vibe-field">
	<legend>Chat vibe</legend>
	<div class="vibe-chip-row" role="group" aria-label="{label} chat vibe tags">
		{#each CHAT_SENTIMENTS as vibe (vibe)}
			{@const owner = vibeOwner(vibe)}
			{@const selected = vibes.includes(vibe)}
			<button
				type="button"
				class={`vibe-chip${owner !== null && owner !== petState ? ' vibe-chip-foreign' : ''}`}
				aria-pressed={selected}
				title={owner !== null && owner !== petState
					? `Assigned to ${studio.config.levels[owner].label}`
					: undefined}
				onclick={() => toggleLevelVibe(petState, vibe)}
			>
				{vibe}
			</button>
		{/each}
	</div>
</fieldset>
