<script lang="ts">
	import DashboardPageShell from './DashboardPageShell.svelte';
	import GlancePet from './GlancePet.svelte';
	import HypeScoreChartCard from './HypeScoreChartCard.svelte';
	import HypeStatusCard from './HypeStatusCard.svelte';
	import { dashboardMock, type TimelinePoint } from './mock-data';

	interface Props {
		timeline?: TimelinePoint[] | null;
	}

	let { timeline = null }: Props = $props();

	const resolvedTimeline = $derived(
		timeline && timeline.length > 0 ? timeline : dashboardMock.timeline
	);
</script>

<DashboardPageShell class="dash-page--glance">
	<div class="overview-monitor">
		<div class="overview-hero">
			<HypeStatusCard />
			<GlancePet />
		</div>
		<HypeScoreChartCard timeline={resolvedTimeline} />
	</div>
</DashboardPageShell>
