<script lang="ts">
	import { Clock3, Eye, Gauge } from '@lucide/svelte';
	import ChartTip from './ChartTip.svelte';
	import { sparkAreaPath, sparklineCoords, sparklinePoints } from './chart-paths';

	interface Props {
		viewerSeries: number[];
	}

	let { viewerSeries }: Props = $props();

	const w = 320;
	const h = 110;
	let hover = $state<number | null>(null);

	const coords = $derived(sparklineCoords(viewerSeries, w, h, 6));
	const points = $derived(sparklinePoints(viewerSeries, w, h, 6));
	const area = $derived(sparkAreaPath(points, w, h));
	const active = $derived(hover !== null ? coords[hover] : undefined);
</script>

<section class="dash-card chart-panel chart-host">
	<h2>Viewers</h2>
	<p class="dash-muted">Audience curve this session.</p>
	<svg class="panel-chart" viewBox="0 0 {w} {h}" role="group" aria-label="Viewers chart">
		<path class="stat-area" d={area} />
		<polyline class="stat-line" points={points} fill="none" />
		{#each coords as point (point.index)}
			<circle
				class="chart-hit"
				cx={point.x}
				cy={point.y}
				r="9"
				role="button"
				tabindex="0"
				aria-label="Viewers sample {point.index + 1}: {point.value}"
				onmouseenter={() => (hover = point.index)}
				onmouseleave={() => (hover = null)}
				onfocus={() => (hover = point.index)}
				onblur={() => (hover = null)}
			/>
		{/each}
	</svg>
	{#if active}
		<ChartTip open={true} leftPct={(active.x / w) * 100}>
			{#snippet rows()}
				<span class="timeline-tip-row">
					<Eye size={12} strokeWidth={2.25} aria-hidden="true" />
					<strong>Viewers</strong>
				</span>
				<span class="timeline-tip-row">
					<Gauge size={12} strokeWidth={2.25} aria-hidden="true" />
					<span>{active.value}K trend</span>
				</span>
				<span class="timeline-tip-row">
					<Clock3 size={12} strokeWidth={2.25} aria-hidden="true" />
					<span>Sample {active.index + 1}/{viewerSeries.length}</span>
				</span>
			{/snippet}
		</ChartTip>
	{/if}
</section>
