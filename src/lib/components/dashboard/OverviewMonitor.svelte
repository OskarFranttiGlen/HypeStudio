<script lang="ts">
	import { invalidate } from '$app/navigation';
	import { onMount } from 'svelte';
	import AudienceSentimentCard from './AudienceSentimentCard.svelte';
	import DashboardPageShell from './DashboardPageShell.svelte';
	import GlancePet from './GlancePet.svelte';
	import HypeStateScrubber from './HypeStateScrubber.svelte';
	import HypeStatusCard from './HypeStatusCard.svelte';
	import HypeRewardDropCard from './HypeRewardDropCard.svelte';
	import OverviewMiniChat from './OverviewMiniChat.svelte';
	import SuggestedActionCard from './SuggestedActionCard.svelte';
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
		<div class="overview-split">
			<div class="overview-split-stack">
				<AudienceSentimentCard {hypeState} />
				<SuggestedActionCard {hypeState} />
				<HypeRewardDropCard {hypeState} />
			</div>
			<OverviewMiniChat {hypeState} />
		</div>
	</div>
	<HypeStateScrubber />
</DashboardPageShell>
