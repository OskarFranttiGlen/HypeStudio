<script lang="ts">
	import type { HypeState } from '$lib/components/dashboard/studio-config';
	import OverlayHypeBar from '$lib/components/overlay/OverlayHypeBar.svelte';
	import OverlayStateChip from '$lib/components/overlay/OverlayStateChip.svelte';
	import type { HypeThresholds } from '$lib/hype-engine/score';

	interface Props {
		state: HypeState;
		score: number;
		thresholds: HypeThresholds;
		reason: string;
	}

	let { state, score, thresholds, reason }: Props = $props();
</script>

<div class="overlay-hype-stack">
	<OverlayHypeBar {state} {score} {thresholds} />
	<OverlayStateChip {reason} />
</div>

<style>
	.overlay-hype-stack {
		position: absolute;
		top: calc(100% - 2px);
		left: 50%;
		transform: translateX(-50%);
		width: 92%;
		pointer-events: none;
	}
</style>
