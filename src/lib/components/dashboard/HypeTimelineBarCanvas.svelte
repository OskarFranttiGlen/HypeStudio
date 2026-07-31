<script lang="ts">
	import { Gauge } from '@lucide/svelte';
	import { BarChart, Tooltip } from 'layerchart';
	import HypeStateIcon from './HypeStateIcon.svelte';
	import { HYPE_STATE_CHART_COLORS, type TimelineBarPoint } from './analytics-charts';
	import { HYPE_STATES } from './studio-config';
	import { studio } from './studio-store.svelte';

	interface Props {
		data: TimelineBarPoint[];
	}

	let { data }: Props = $props();
</script>

<div class="analytics-chart__canvas" role="img" aria-label="Hype score timeline chart">
	<BarChart
		{data}
		x="minute"
		y="score"
		c="state"
		cDomain={[...HYPE_STATES]}
		cRange={HYPE_STATES.map((state) => HYPE_STATE_CHART_COLORS[state])}
		yDomain={[0, null]}
		yNice
		height={220}
		padding={{ top: 10, right: 14, bottom: 30, left: 40 }}
		tooltipContext={{ mode: 'band' }}
		bandPadding={0.25}
		props={{
			xAxis: { format: (value: number) => `${value}m` },
			yAxis: { format: (value: number) => String(Math.round(value)) },
			bars: { radius: 4, stroke: '#0b0e0f', strokeWidth: 1, fillOpacity: 0.95 }
		}}
	>
		{#snippet tooltip()}
			<Tooltip.Root contained={false} variant="none" class="hype-score-chart__tooltip">
				{#snippet children({ data: row })}
					{@const point = row as TimelineBarPoint}
					{@const level = studio.config.levels[point.state]}
					<span class="hype-score-chart__tip-row"><strong>{point.minuteLabel}</strong></span>
					<span class="hype-score-chart__tip-row">
						<Gauge size={12} strokeWidth={2.25} aria-hidden="true" />
						Score {point.score}
					</span>
					<span class="hype-score-chart__tip-row">
						<HypeStateIcon state={point.state} size={12} />
						{level.label}
					</span>
				{/snippet}
			</Tooltip.Root>
		{/snippet}
	</BarChart>
</div>
