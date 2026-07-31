<script lang="ts">
	import { curveMonotoneX } from 'd3-shape';
	import { Gauge } from '@lucide/svelte';
	import { Area, AreaChart, LinearGradient, Points, Tooltip } from 'layerchart';
	import HypeStateIcon from './HypeStateIcon.svelte';
	import { HYPE_CHART_THEME, hypeStateColor, type HypeScoreChartPoint } from './analytics-charts';
	import { studio } from './studio-store.svelte';

	interface Props {
		data: HypeScoreChartPoint[];
	}

	let { data }: Props = $props();

	function pointLabel(point: HypeScoreChartPoint): string {
		return `${point.minuteLabel}: score ${point.score}, ${studio.config.levels[point.state].label}`;
	}
</script>

<div class="hype-score-chart__canvas" role="img" aria-label="Hype score chart">
	<AreaChart
		{data}
		x="minute"
		y="score"
		yDomain={[0, null]}
		yNice
		padding={{ top: 10, right: 14, bottom: 30, left: 40 }}
		height={200}
		tooltipContext={{ mode: 'bisect-x' }}
		props={{
			xAxis: { format: (value: number) => `${value}m` },
			yAxis: { format: (value: number) => String(Math.round(value)) }
		}}
	>
		{#snippet marks()}
			<LinearGradient stops={[...HYPE_CHART_THEME.gradientStops]} vertical>
				{#snippet children({ gradient })}
					<Area
						line={{ stroke: HYPE_CHART_THEME.stroke, strokeWidth: 2.5 }}
						fill={gradient}
						fillOpacity={0.85}
						curve={curveMonotoneX}
					/>
				{/snippet}
			</LinearGradient>
			<Points r={5}>
				{#snippet children({ points })}
					{#each points as point (point.x)}
						<circle
							cx={point.x}
							cy={point.y}
							r={5}
							fill={hypeStateColor(point.data.state)}
							stroke="#0b0e0f"
							stroke-width="1.5"
							aria-label={pointLabel(point.data)}
						/>
					{/each}
				{/snippet}
			</Points>
		{/snippet}
		{#snippet tooltip()}
			<Tooltip.Root contained={false} variant="none" class="hype-score-chart__tooltip">
				{#snippet children({ data: point })}
					{@const row = point as HypeScoreChartPoint}
					{@const level = studio.config.levels[row.state]}
					<span class="hype-score-chart__tip-row"><strong>{row.minuteLabel}</strong></span>
					<span class="hype-score-chart__tip-row">
						<Gauge size={12} strokeWidth={2.25} aria-hidden="true" />
						Score {row.score}
					</span>
					<span class="hype-score-chart__tip-row">
						<HypeStateIcon state={row.state} size={12} />
						{level.label}
					</span>
				{/snippet}
			</Tooltip.Root>
		{/snippet}
	</AreaChart>
</div>
