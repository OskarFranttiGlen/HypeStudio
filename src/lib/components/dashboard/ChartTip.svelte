<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		open: boolean;
		leftPct: number;
		rows: Snippet;
	}

	let { open, leftPct, rows }: Props = $props();
</script>

{#if open}
	<span class="chart-tip" role="tooltip" style="left: {leftPct}%">
		{@render rows()}
	</span>
{/if}
