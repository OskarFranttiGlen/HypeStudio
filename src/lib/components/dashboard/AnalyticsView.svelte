<script lang="ts">
	import DashboardPageShell from './DashboardPageShell.svelte';
	import HypeScoreChartCard from './HypeScoreChartCard.svelte';
	import PeakMomentsCard from './PeakMomentsCard.svelte';
	import ProfileSessionsCard from './ProfileSessionsCard.svelte';
	import SessionStats from './SessionStats.svelte';
	import { dashboardMock } from './mock-data';
</script>

<DashboardPageShell
	class="dash-page--analytics"
	title="Analytics"
	lead="Performance trends across all sessions — peaks, scores, and clip history."
>
	<SessionStats stats={dashboardMock.stats} />
	<div class="dash-grid">
		<PeakMomentsCard timeline={dashboardMock.timeline} />
		<HypeScoreChartCard timeline={dashboardMock.timeline} />
	</div>
	<ProfileSessionsCard sessions={dashboardMock.pastSessions} />
</DashboardPageShell>
