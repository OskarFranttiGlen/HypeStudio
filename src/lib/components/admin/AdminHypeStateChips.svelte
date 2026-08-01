<script lang="ts">
	import HypeStateIcon from '$lib/components/dashboard/HypeStateIcon.svelte';
	import {
		createDefaultConfig,
		HYPE_STATES,
		type HypeState
	} from '$lib/components/dashboard/studio-config';

	interface Props {
		selected: HypeState;
		disabled?: boolean;
		onSelect: (state: HypeState) => void;
	}

	let { selected, disabled = false, onSelect }: Props = $props();

	const labels = createDefaultConfig().levels;
</script>

<div class="admin-hype-chips" role="group" aria-label="Hype state">
	{#each HYPE_STATES as state (state)}
		<button
			type="button"
			class={`admin-hype-chip${selected === state ? ' is-active' : ''}`}
			aria-pressed={selected === state}
			{disabled}
			onclick={() => onSelect(state)}
		>
			<HypeStateIcon {state} size={14} />
			{labels[state].label}
		</button>
	{/each}
</div>
