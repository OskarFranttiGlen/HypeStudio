<script lang="ts">
	import DashboardPageShell from './DashboardPageShell.svelte';
	import HypeScoreChartCard from './HypeScoreChartCard.svelte';
	import PeakMomentsCard from './PeakMomentsCard.svelte';
	import ProfileSessionsCard from './ProfileSessionsCard.svelte';
	import SentimentFeed from './SentimentFeed.svelte';
	import SessionStats from './SessionStats.svelte';
	import {
		dashboardMock,
		type PastSession,
		type SentimentItem,
		type SessionStat,
		type TimelinePoint
	} from './mock-data';

	interface Props {
		timeline?: TimelinePoint[] | null;
		stats?: SessionStat[] | null;
		pastSessions?: PastSession[];
		sentiments?: SentimentItem[];
	}

	let { timeline = null, stats = null, pastSessions = [], sentiments = [] }: Props = $props();

	const resolvedTimeline = $derived(
		timeline && timeline.length > 0 ? timeline : dashboardMock.timeline
	);
	const resolvedStats = $derived(stats && stats.length > 0 ? stats : dashboardMock.stats);
	const resolvedSessions = $derived(
		pastSessions.length > 0 ? pastSessions : dashboardMock.pastSessions
	);
	const resolvedSentiments = $derived(
		sentiments.length > 0 ? sentiments : dashboardMock.sentiments
	);
</script>

<DashboardPageShell
	class="dash-page--analytics"
	title="Analytics"
	lead="Performance trends across all sessions — peaks, scores, and clip history."
>
	<SessionStats stats={resolvedStats} />
	<div class="dash-grid">
		<PeakMomentsCard timeline={resolvedTimeline} />
		<HypeScoreChartCard timeline={resolvedTimeline} />
	</div>
	<SentimentFeed sentiments={resolvedSentiments} />
	<ProfileSessionsCard sessions={resolvedSessions} />
</DashboardPageShell>
