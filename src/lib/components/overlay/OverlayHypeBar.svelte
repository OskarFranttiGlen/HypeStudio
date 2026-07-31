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
	import './overlay-hype-bar.css';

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
	class={`hype-bar${state === 'feral' ? ' hype-bar--feral' : ''}`}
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
