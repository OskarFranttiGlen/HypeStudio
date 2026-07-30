<script lang="ts">
	import ClipSuggestions from '$lib/components/dashboard/ClipSuggestions.svelte';
	import HypeStatusCard from '$lib/components/dashboard/HypeStatusCard.svelte';
	import HypeTimeline from '$lib/components/dashboard/HypeTimeline.svelte';
	import OverlayUrlCard from '$lib/components/dashboard/OverlayUrlCard.svelte';
	import PeakMomentsCard from '$lib/components/dashboard/PeakMomentsCard.svelte';
	import PetPreviewCard from '$lib/components/dashboard/PetPreviewCard.svelte';
	import ScoreSimulatorCard from '$lib/components/dashboard/ScoreSimulatorCard.svelte';
	import SentimentFeed from '$lib/components/dashboard/SentimentFeed.svelte';
	import SessionCharts from '$lib/components/dashboard/SessionCharts.svelte';
	import SessionStats from '$lib/components/dashboard/SessionStats.svelte';
	import { dashboardMock } from '$lib/components/dashboard/mock-data';

	const viewerSeries =
		dashboardMock.stats.find((s) => s.id === 'viewers')?.series ?? [];
</script>

<svelte:head><title>Overview · Hype Studio</title></svelte:head>

<h1 class="dash-page-title">Session overview</h1>
<SessionStats stats={dashboardMock.stats} />
<SessionCharts timeline={dashboardMock.timeline} {viewerSeries} />
<ScoreSimulatorCard />
<div class="dash-grid">
	<PetPreviewCard />
	<PeakMomentsCard timeline={dashboardMock.timeline} />
</div>
<HypeTimeline timeline={dashboardMock.timeline} />
<div class="dash-grid">
	<div class="dash-stack">
		<HypeStatusCard />
		<OverlayUrlCard overlayUrl={dashboardMock.overlayUrl} />
		<ClipSuggestions clips={dashboardMock.clips} />
	</div>
	<SentimentFeed sentiments={dashboardMock.sentiments} />
</div>
