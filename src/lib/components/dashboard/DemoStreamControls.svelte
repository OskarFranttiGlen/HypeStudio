<script lang="ts">
	import { HYPE_STATES, type HypeState } from './studio-config';
	import { demoStateLabel } from './demo-stream-mock';
	import { studio } from './studio-store.svelte';

	interface Props {
		selected: HypeState;
		onSelect: (state: HypeState) => void;
	}

	let { selected, onSelect }: Props = $props();
</script>

<div class="demo-controls" aria-label="Demo stream controls">
	<span class="demo-controls-label">State</span>
	<div class="demo-controls-toggles" role="group" aria-label="Demo hype state">
		{#each HYPE_STATES as item (item)}
			<button
				type="button"
				class={`demo-chip${selected === item ? ' demo-chip-active' : ''}`}
				aria-pressed={selected === item}
				onclick={() => onSelect(item)}
			>
				{studio.config.levels[item].label || demoStateLabel(item)}
			</button>
		{/each}
	</div>
</div>
