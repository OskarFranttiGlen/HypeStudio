<script lang="ts">
	import { HYPE_STATES } from './studio-config';
	import { studio } from './studio-store.svelte';
	import { hypeStateColor, toTimelineBarData } from './analytics-charts';
	import HypeTimelineBarCanvas from './HypeTimelineBarCanvas.svelte';
	import type { TimelinePoint } from './mock-data';

	interface Props {
		timeline: TimelinePoint[];
	}

	let { timeline }: Props = $props();

	const chartData = $derived(toTimelineBarData(timeline));
</script>

<section class="dash-card chart-panel hype-timeline-chart">
	<h2>Hype timeline</h2>
	<p class="dash-muted">Score per sample — bar color matches pet state.</p>
	{#if timeline.length === 0}
		<p class="dash-muted chart-empty">No timeline samples yet.</p>
	{:else}
		<HypeTimelineBarCanvas data={chartData} />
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
