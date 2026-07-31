<script lang="ts">
	import AnalyticsAreaCanvas from './AnalyticsAreaCanvas.svelte';
	import { STAT_CHART_THEMES, toIndexSeries } from './analytics-charts';

	interface Props {
		series: number[];
		title?: string;
		lead?: string;
	}

	let {
		series,
		title = 'Chat activity',
		lead = 'Message-weighted hype samples this session.'
	}: Props = $props();

	const data = $derived(toIndexSeries(series));
	const theme = STAT_CHART_THEMES.messages;
</script>

<section class="dash-card chart-panel analytics-chart">
	<h2>{title}</h2>
	<p class="dash-muted">{lead}</p>
	{#if series.length === 0}
		<p class="dash-muted chart-empty">No activity samples yet.</p>
	{:else}
		<AnalyticsAreaCanvas {data} {theme} ariaLabel="Chat activity chart" />
	{/if}
</section>

<style>
	.chart-empty {
		min-height: 6rem;
		display: grid;
		place-items: center;
	}
</style>
