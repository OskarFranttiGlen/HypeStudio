<script lang="ts">
	import '$lib/components/overlay/overlay-chrome.css';

	let { children }: { children: import('svelte').Snippet } = $props();
</script>

{@render children()}
