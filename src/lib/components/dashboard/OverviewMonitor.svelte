<script lang="ts">
	import { invalidate } from '$app/navigation';
	import { onMount } from 'svelte';
	import AudienceSentimentCard from './AudienceSentimentCard.svelte';
	import DashboardPageShell from './DashboardPageShell.svelte';
	import GlancePet from './GlancePet.svelte';
	import HypePulseMetricsStrip from './HypePulseMetricsStrip.svelte';
	import HypeStateScrubber from './HypeStateScrubber.svelte';
	import HypeStatusCard from './HypeStatusCard.svelte';
	import { resolvePetState } from './studio-config';
	import { studio } from './studio-store.svelte';

	const METRICS_POLL_MS = 60_000;

	const hypeState = $derived(
		studio.liveHypeState && !studio.previewScrub
			? studio.liveHypeState
			: resolvePetState(studio.sessionScore, studio.sessionVibe, studio.config.levels)
	);

	onMount(() => {
		const poll = setInterval(() => {
			void invalidate('dashboard:metrics');
		}, METRICS_POLL_MS);
		return () => clearInterval(poll);
	});
</script>

<DashboardPageShell class="dash-page--glance">
	<div class="overview-monitor">
		<div class="overview-hero">
			<HypeStatusCard />
			<GlancePet />
		</div>
		<AudienceSentimentCard {hypeState} />
		<HypePulseMetricsStrip {hypeState} />
	</div>
	<HypeStateScrubber />
</DashboardPageShell>
