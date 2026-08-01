<script lang="ts">
	import { hypePulseMetricsForState, type HypePulseMetric } from './hype-pulse-metrics';
	import type { HypeState } from './studio-config';

	interface Props {
		hypeState: HypeState;
		metrics?: HypePulseMetric[];
	}

	let { hypeState, metrics }: Props = $props();

	const items = $derived(metrics ?? hypePulseMetricsForState(hypeState));
</script>

<section class="dash-card hype-pulse" aria-label="Hype pulse metrics">
	<div class="hype-pulse-grid">
		{#each items as metric (metric.id)}
			<article class="hype-pulse-cell">
				<p class="hype-pulse-label">{metric.label}</p>
				<div class="hype-pulse-value-row">
					<strong class="hype-pulse-value">{metric.value}</strong>
					<span class="hype-pulse-unit">{metric.unit}</span>
				</div>
				<div
					class="hype-pulse-track"
					role="meter"
					aria-label="{metric.label} intensity"
					aria-valuemin={0}
					aria-valuemax={100}
					aria-valuenow={metric.fillPct}
				>
					<span
						class="hype-pulse-fill hype-pulse-fill--{metric.accent}"
						style="width: {metric.fillPct}%"
					></span>
				</div>
			</article>
		{/each}
	</div>
</section>
