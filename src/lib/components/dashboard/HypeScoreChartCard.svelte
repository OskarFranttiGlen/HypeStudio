<script lang="ts">
	import { Clock3, Gauge } from '@lucide/svelte';
	import ChartTip from './ChartTip.svelte';
	import HypeStateIcon from './HypeStateIcon.svelte';
	import { sparkAreaPath, sparklineCoords, sparklinePoints } from './chart-paths';
	import type { TimelinePoint } from './mock-data';
	import { studio } from './studio-store.svelte';

	interface Props {
		timeline: TimelinePoint[];
	}

	let { timeline }: Props = $props();

	const w = 320;
	const h = 110;
	let hover = $state<number | null>(null);

	const scores = $derived(timeline.map((point) => point.score));
	const coords = $derived(sparklineCoords(scores, w, h, 6));
	const points = $derived(sparklinePoints(scores, w, h, 6));
	const area = $derived(sparkAreaPath(points, w, h));
	const active = $derived(hover !== null ? timeline[hover] : undefined);
	const activeCoord = $derived(hover !== null ? coords[hover] : undefined);

	function minuteLabel(minute: number): string {
		const hrs = Math.floor(minute / 60);
		const mins = minute % 60;
		return hrs > 0 ? `${hrs}:${String(mins).padStart(2, '0')}` : `${mins}m`;
	}
</script>

<section class="dash-card chart-panel chart-host">
	<h2>Hype score</h2>
	<p class="dash-muted">Score over time.</p>
	{#if timeline.length === 0}
		<p class="dash-muted chart-empty">No samples yet.</p>
	{:else}
		<svg class="panel-chart" viewBox="0 0 {w} {h}" role="group" aria-label="Hype score chart">
			<path class="stat-area" d={area} />
			<polyline class="stat-line" {points} fill="none" />
			{#each coords as point (point.index)}
				<circle
					class="chart-hit"
					cx={point.x}
					cy={point.y}
					r="9"
					role="button"
					tabindex="0"
					aria-label="Hype {minuteLabel(timeline[point.index]?.minute ?? 0)}: {point.value}"
					onmouseenter={() => (hover = point.index)}
					onmouseleave={() => (hover = null)}
					onfocus={() => (hover = point.index)}
					onblur={() => (hover = null)}
				/>
			{/each}
		</svg>
	{/if}
	{#if active && activeCoord && hover !== null}
		{@const level = studio.config.levels[active.state]}
		<ChartTip open={true} leftPct={(activeCoord.x / w) * 100}>
			{#snippet rows()}
				<span class="timeline-tip-row">
					<Clock3 size={12} strokeWidth={2.25} aria-hidden="true" />
					<strong>{minuteLabel(active.minute)}</strong>
				</span>
				<span class="timeline-tip-row">
					<Gauge size={12} strokeWidth={2.25} aria-hidden="true" />
					<span>Score {active.score}</span>
				</span>
				<span class="timeline-tip-row">
					<HypeStateIcon state={active.state} size={12} />
					<span>{level.label}</span>
				</span>
			{/snippet}
		</ChartTip>
	{/if}
</section>

<style>
	.chart-empty {
		min-height: 6rem;
		display: grid;
		place-items: center;
	}
</style>
