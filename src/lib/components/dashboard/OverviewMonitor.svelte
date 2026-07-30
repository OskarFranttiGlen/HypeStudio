<script lang="ts">
	import DashboardPageShell from './DashboardPageShell.svelte';
	import GlancePet from './GlancePet.svelte';
	import HypeScoreChartCard from './HypeScoreChartCard.svelte';
	import HypeStatusCard from './HypeStatusCard.svelte';
	import { dashboardMock } from './mock-data';
</script>

<DashboardPageShell class="dash-page--glance">
	<div class="overview-monitor">
		<div class="overview-hero">
			<HypeStatusCard />
			<GlancePet />
		</div>
		<HypeScoreChartCard timeline={dashboardMock.timeline} />
	</div>
</DashboardPageShell>
