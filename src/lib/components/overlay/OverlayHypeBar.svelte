<script lang="ts">
	import type { HypeState } from '$lib/components/dashboard/studio-config';
	import type { HypeThresholds } from '$lib/hype-engine/score';
	import {
		HYPE_BAR_SEGMENTS,
		hypeBarColor,
		hypeBarFilledSegments,
		hypeBarPercent,
		hypeBarStatusText
	} from '$lib/overlay/hype-bar';

	interface Props {
		state: HypeState;
		score: number;
		thresholds: HypeThresholds;
	}

	let { state, score, thresholds }: Props = $props();

	const percent = $derived(hypeBarPercent(score, thresholds));
	const filled = $derived(hypeBarFilledSegments(percent));
	const color = $derived(hypeBarColor(state));
	const status = $derived(hypeBarStatusText(state));
	const segments = $derived(Array.from({ length: HYPE_BAR_SEGMENTS }, (_, i) => i < filled));
</script>

<div
	class="hype-bar"
	class:hype-bar--feral={state === 'feral'}
	role="meter"
	aria-label="Hype level"
	aria-valuemin={0}
	aria-valuemax={100}
	aria-valuenow={percent}
	data-state={state}
>
	<div class="hype-bar__track" style:--bar-color={color}>
		{#each segments as isFilled, i (i)}
			<span class="hype-bar__seg" data-filled={isFilled}></span>
		{/each}
	</div>
	<span class="hype-bar__status" style:color>{status}</span>
</div>

<style>
	.hype-bar {
		position: absolute;
		/* Sit flush under the sprite — part of the pet stack, not a floating HUD */
		top: calc(100% - 2px);
		left: 50%;
		transform: translateX(-50%);
		width: 92%;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: calc(4px * var(--overlay-scale, 1));
		pointer-events: none;
	}
	.hype-bar__track {
		display: grid;
		grid-template-columns: repeat(10, 1fr);
		gap: calc(3px * var(--overlay-scale, 1));
		width: 100%;
		padding: calc(3px * var(--overlay-scale, 1));
		background: #0d1117;
		border: calc(2px * var(--overlay-scale, 1)) solid #30363d;
		box-shadow: 0 calc(3px * var(--overlay-scale, 1)) 0 #010409;
	}
	.hype-bar__seg {
		display: block;
		height: calc(12px * var(--overlay-scale, 1));
		background: #161b22;
	}
	.hype-bar__seg[data-filled='true'] {
		background: var(--bar-color, #53fc18);
		box-shadow: inset 0 calc(-4px * var(--overlay-scale, 1)) 0 rgba(0, 0, 0, 0.35);
	}
	.hype-bar__status {
		font-family: 'Press Start 2P', monospace;
		font-size: calc(8px * var(--overlay-scale, 1));
		letter-spacing: 1px;
		text-shadow: calc(1px * var(--overlay-scale, 1)) calc(1px * var(--overlay-scale, 1)) 0 #010409;
	}
	.hype-bar--feral .hype-bar__track {
		border-color: var(--bar-color, #fbbf24);
		animation: hype-bar-pulse 0.6s steps(2, jump-none) infinite;
	}
	@keyframes hype-bar-pulse {
		0%,
		100% {
			box-shadow: 0 calc(3px * var(--overlay-scale, 1)) 0 #010409;
		}
		50% {
			box-shadow:
				0 calc(3px * var(--overlay-scale, 1)) 0 #010409,
				0 0 calc(12px * var(--overlay-scale, 1)) var(--bar-color, #fbbf24);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.hype-bar--feral .hype-bar__track {
			animation: none;
		}
	}
</style>
