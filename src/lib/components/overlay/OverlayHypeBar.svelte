<script lang="ts">
	import type { HypeState } from '$lib/components/dashboard/studio-config';
	import type { HypeThresholds } from '$lib/hype-engine/score';
	import {
		hypeBarColor,
		hypeBarPercent,
		hypeBarSegmentFills,
		hypeBarStatusText
	} from '$lib/overlay/hype-bar';
	import './overlay-hype-bar.css';

	interface Props {
		state: HypeState;
		score: number;
		thresholds: HypeThresholds;
	}

	let { state, score, thresholds }: Props = $props();

	const percent = $derived(hypeBarPercent(score, thresholds));
	const fills = $derived(hypeBarSegmentFills(percent));
	const color = $derived(hypeBarColor(state));
	const status = $derived(hypeBarStatusText(state));
</script>

<div
	class={`hype-bar${state === 'feral' ? ' hype-bar--feral' : ''}`}
	role="meter"
	aria-label="Hype level"
	aria-valuemin={0}
	aria-valuemax={100}
	aria-valuenow={percent}
	data-state={state}
>
	<div class="hype-bar__track" style:--bar-color={color}>
		{#each fills as fill, i (i)}
			<span class="hype-bar__seg" data-filled={fill >= 1} style="--seg-fill: {fill}">
				<span class="hype-bar__seg-fill"></span>
			</span>
		{/each}
	</div>
	<span class="hype-bar__status" style:color>{status}</span>
</div>
