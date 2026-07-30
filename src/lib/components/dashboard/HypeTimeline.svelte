<script lang="ts">
	import { Clock3, Gauge } from '@lucide/svelte';
	import HypeStateIcon from './HypeStateIcon.svelte';
	import { HYPE_STATES } from './studio-config';
	import type { TimelinePoint } from './mock-data';
	import { studio } from './studio-store.svelte';

	interface Props {
		timeline: TimelinePoint[];
	}

	let { timeline }: Props = $props();

	let activeMinute = $state<number | null>(null);

	const maxScore = $derived(Math.max(...timeline.map((point) => point.score), 1));

	function barHeight(score: number): number {
		return (score / maxScore) * 100;
	}

	function bucketLabel(minute: number): string {
		const end = minute + 10;
		const fmt = (m: number): string => {
			const h = Math.floor(m / 60);
			const mins = m % 60;
			return h > 0 ? `${h}:${String(mins).padStart(2, '0')}` : `${mins}m`;
		};
		return `${fmt(minute)} – ${fmt(end)}`;
	}
</script>

<section class="dash-card">
	<h2>Hype timeline</h2>
	<p class="dash-muted">Score per 10-minute bucket this session.</p>
	<div class="timeline-chart" role="group" aria-label="Hype score timeline chart">
		{#each timeline as point (point.minute)}
			{@const level = studio.config.levels[point.state]}
			<button
				type="button"
				class="timeline-bar"
				data-state={point.state}
				style="height: {barHeight(point.score)}%"
				aria-label="{bucketLabel(point.minute)}: {point.score} score, {level.label}"
				aria-describedby="tip-{point.minute}"
				onmouseenter={() => (activeMinute = point.minute)}
				onmouseleave={() => (activeMinute = null)}
				onfocus={() => (activeMinute = point.minute)}
				onblur={() => (activeMinute = null)}
			>
				<span
					id="tip-{point.minute}"
					class="timeline-tip"
					role="tooltip"
					data-open={activeMinute === point.minute}
				>
					<span class="timeline-tip-row">
						<Clock3 size={12} strokeWidth={2.25} aria-hidden="true" />
						<strong>{bucketLabel(point.minute)}</strong>
					</span>
					<span class="timeline-tip-row">
						<Gauge size={12} strokeWidth={2.25} aria-hidden="true" />
						<span>Score {point.score}</span>
					</span>
					<span class="timeline-tip-row">
						<HypeStateIcon state={point.state} size={12} />
						<span>{level.label}</span>
					</span>
				</span>
			</button>
		{/each}
	</div>
	<div class="timeline-legend">
		{#each HYPE_STATES as state (state)}
			<span class="legend-item {state}">
				<HypeStateIcon {state} size={12} />
				{studio.config.levels[state].label}
			</span>
		{/each}
	</div>
</section>
