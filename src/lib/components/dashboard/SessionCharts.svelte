<script lang="ts">
	import type { TimelinePoint } from './mock-data';
	import HypeScoreChartCard from './HypeScoreChartCard.svelte';
	import ViewersChartCard from './ViewersChartCard.svelte';

	interface Props {
		timeline: TimelinePoint[];
		viewerSeries: number[];
	}

	let { timeline, viewerSeries }: Props = $props();
</script>

<div class="charts-row">
	<ViewersChartCard {viewerSeries} />
	<HypeScoreChartCard {timeline} />
</div>
