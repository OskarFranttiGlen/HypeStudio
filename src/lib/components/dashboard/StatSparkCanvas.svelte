<script lang="ts">
	import AnalyticsAreaCanvas from './AnalyticsAreaCanvas.svelte';
	import AnalyticsBarCanvas from './AnalyticsBarCanvas.svelte';
	import { statTheme, toIndexSeries } from './analytics-charts';
	import type { SessionStat } from './mock-data';

	interface Props {
		stat: SessionStat;
	}

	let { stat }: Props = $props();

	const data = $derived(toIndexSeries(stat.series));
	const theme = $derived(statTheme(stat.id));
</script>

{#if stat.chart === 'area'}
	<AnalyticsAreaCanvas {data} {theme} ariaLabel="{stat.label} trend" height={52} compact />
{:else}
	<AnalyticsBarCanvas {data} {theme} ariaLabel="{stat.label} trend" height={52} compact />
{/if}
