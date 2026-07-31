<script lang="ts">
	import { invalidate } from '$app/navigation';
	import { onMount, untrack } from 'svelte';
	import DashboardPageShell from './DashboardPageShell.svelte';
	import GlancePet from './GlancePet.svelte';
	import HypeScoreChartCard from './HypeScoreChartCard.svelte';
	import HypeStatusCard from './HypeStatusCard.svelte';
	import SentimentFeed from './SentimentFeed.svelte';
	import { currentHypeState, studio } from './studio-store.svelte';
	import type { SentimentItem, TimelinePoint } from './mock-data';
	import { appendLiveTimelinePoint } from '$lib/dashboard/hype-timeline';

	const METRICS_POLL_MS = 60_000;

	interface Props {
		timeline?: TimelinePoint[] | null;
		sentiments?: SentimentItem[];
		sessionStartedAt?: string | null;
	}

	let { timeline = null, sentiments = [], sessionStartedAt = null }: Props = $props();

	let liveTimeline = $state<TimelinePoint[]>([]);
	let lastAppendedAtMs = $state<number | null>(null);

	$effect(() => {
		liveTimeline = timeline ?? [];
		lastAppendedAtMs = null;
	});

	$effect(() => {
		if (!sessionStartedAt) return;
		const score = studio.sessionScore;
		const state = currentHypeState();
		const currentPoints = untrack(() => liveTimeline);
		const currentLast = untrack(() => lastAppendedAtMs);
		const next = appendLiveTimelinePoint(
			{ points: currentPoints, lastAppendedAtMs: currentLast },
			{ score, state },
			sessionStartedAt,
			new Date()
		);
		if (next.points !== currentPoints || next.lastAppendedAtMs !== currentLast) {
			liveTimeline = next.points;
			lastAppendedAtMs = next.lastAppendedAtMs;
		}
	});

	onMount(() => {
		const refreshMetrics = (): void => {
			void invalidate('dashboard:metrics');
		};
		const onVisible = (): void => {
			if (document.visibilityState === 'visible') refreshMetrics();
		};

		refreshMetrics();
		const poll = setInterval(refreshMetrics, METRICS_POLL_MS);
		document.addEventListener('visibilitychange', onVisible);
		window.addEventListener('focus', onVisible);
		return () => {
			clearInterval(poll);
			document.removeEventListener('visibilitychange', onVisible);
			window.removeEventListener('focus', onVisible);
		};
	});
</script>

<DashboardPageShell class="dash-page--glance">
	<div class="overview-monitor">
		<div class="overview-hero">
			<HypeStatusCard />
			<GlancePet />
		</div>
		<HypeScoreChartCard timeline={liveTimeline} />
		<SentimentFeed {sentiments} />
	</div>
</DashboardPageShell>
