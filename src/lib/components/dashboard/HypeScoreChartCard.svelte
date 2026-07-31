<script lang="ts">
	import { HYPE_STATES } from './studio-config';
	import { studio } from './studio-store.svelte';
	import { hypeStateColor, toHypeScoreChartData } from './analytics-charts';
	import HypeScoreChartCanvas from './HypeScoreChartCanvas.svelte';
	import type { TimelinePoint } from './mock-data';

	interface Props {
		timeline: TimelinePoint[];
	}

	let { timeline }: Props = $props();

	const chartData = $derived(toHypeScoreChartData(timeline));
</script>

<section class="dash-card chart-panel hype-score-chart">
	<h2>Hype score</h2>
	<p class="dash-muted">Score over time — dots match pet state.</p>
	{#if timeline.length === 0}
		<p class="dash-muted chart-empty">No samples yet.</p>
	{:else}
		<HypeScoreChartCanvas data={chartData} />
		<ul class="hype-score-chart__legend" aria-label="Hype state colors">
			{#each HYPE_STATES as state (state)}
				<li>
					<span class="hype-score-chart__swatch" style="background: {hypeStateColor(state)}"></span>
					{studio.config.levels[state].label}
				</li>
			{/each}
		</ul>
	{/if}
</section>

<style>
	.chart-empty {
		min-height: 6rem;
		display: grid;
		place-items: center;
	}
</style>
