<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		children: Snippet;
	}

	let { children }: Props = $props();
</script>

<!-- Always keep prior page mounted until Kit swaps — never blank/block tabs. -->
<div class="dash-outlet">
	{@render children()}
</div>
