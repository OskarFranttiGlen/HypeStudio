<script lang="ts">
	import type { TimelinePoint } from './mock-data';
	import HypeScoreChartCard from './HypeScoreChartCard.svelte';
	import ViewersChartCard from './ViewersChartCard.svelte';

	interface Props {
		timeline: TimelinePoint[];
		trendSeries?: number[];
	}

	let { timeline, trendSeries = [] }: Props = $props();
</script>

<div class="charts-row">
	<ViewersChartCard series={trendSeries} />
	<HypeScoreChartCard {timeline} />
</div>
