<script lang="ts">
	import { Clock3, Gauge } from '@lucide/svelte';
	import ChartTip from './ChartTip.svelte';
	import HypeStateIcon from './HypeStateIcon.svelte';
	import { normalizeBars } from './chart-paths';
	import type { TimelinePoint } from './mock-data';
	import { studio } from './studio-store.svelte';

	interface Props {
		timeline: TimelinePoint[];
	}

	let { timeline }: Props = $props();

	const w = 320;
	const h = 110;
	let hover = $state<number | null>(null);

	const bars = $derived(
		normalizeBars(
			timeline.map((p) => ({ label: `${p.minute}`, value: p.score })),
			h - 16
		)
	);
	const active = $derived(hover !== null ? timeline[hover] : undefined);

	function bucketLabel(minute: number): string {
		const end = minute + 10;
		const fmt = (m: number): string => {
			const hrs = Math.floor(m / 60);
			const mins = m % 60;
			return hrs > 0 ? `${hrs}:${String(mins).padStart(2, '0')}` : `${mins}m`;
		};
		return `${fmt(minute)} – ${fmt(end)}`;
	}
</script>

<section class="dash-card chart-panel chart-host">
	<h2>Hype score</h2>
	<p class="dash-muted">Score buckets over time.</p>
	<svg class="panel-chart" viewBox="0 0 {w} {h}" role="group" aria-label="Hype score chart">
		{#each bars as bar, i (bar.label)}
			{@const point = timeline[i]}
			<rect
				class="stat-bar chart-hit-bar"
				data-state={point?.state}
				x={(i / bars.length) * w + 2}
				y={h - bar.height - 4}
				width={Math.max(4, w / bars.length - 3)}
				height={bar.height}
				rx="2"
				role="button"
				tabindex="0"
				aria-label="Hype {bar.label}m: {bar.value}"
				onmouseenter={() => (hover = i)}
				onmouseleave={() => (hover = null)}
				onfocus={() => (hover = i)}
				onblur={() => (hover = null)}
			/>
		{/each}
	</svg>
	{#if active && hover !== null}
		{@const level = studio.config.levels[active.state]}
		<ChartTip open={true} leftPct={((hover + 0.5) / bars.length) * 100}>
			{#snippet rows()}
				<span class="timeline-tip-row">
					<Clock3 size={12} strokeWidth={2.25} aria-hidden="true" />
					<strong>{bucketLabel(active.minute)}</strong>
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
