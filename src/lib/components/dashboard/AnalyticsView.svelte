<script lang="ts">
	import DashboardPageShell from './DashboardPageShell.svelte';
	import HypeTimeline from './HypeTimeline.svelte';
	import PeakMomentsCard from './PeakMomentsCard.svelte';
	import ProfileSessionsCard from './ProfileSessionsCard.svelte';
	import SentimentFeed from './SentimentFeed.svelte';
	import SessionCharts from './SessionCharts.svelte';
	import SessionStats from './SessionStats.svelte';
	import type { PastSession, SentimentItem, SessionStat, TimelinePoint } from './mock-data';

	interface Props {
		timeline?: TimelinePoint[] | null;
		stats?: SessionStat[] | null;
		pastSessions?: PastSession[];
		sentiments?: SentimentItem[];
	}

	let { timeline = null, stats = null, pastSessions = [], sentiments = [] }: Props = $props();

	const resolvedTimeline = $derived(timeline ?? []);
	const resolvedStats = $derived(stats ?? []);
	const trendSeries = $derived(
		resolvedStats.find((stat) => stat.id === 'messages' || stat.id === 'viewers')?.series ?? []
	);
	const hasCharts = $derived(resolvedTimeline.length > 0 || trendSeries.length > 0);
</script>

<DashboardPageShell
	class="dash-page--analytics"
	title="Analytics"
	lead="Performance trends across all sessions — peaks, scores, and clip history."
>
	<SessionStats stats={resolvedStats} />
	{#if hasCharts}
		<SessionCharts timeline={resolvedTimeline} {trendSeries} />
	{/if}
	<div class="dash-grid">
		<PeakMomentsCard timeline={resolvedTimeline} />
		<HypeTimeline timeline={resolvedTimeline} />
	</div>
	<SentimentFeed {sentiments} />
	<ProfileSessionsCard sessions={pastSessions} />
</DashboardPageShell>
