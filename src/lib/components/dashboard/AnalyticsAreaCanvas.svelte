<script lang="ts">
	import { curveMonotoneX } from 'd3-shape';
	import { Area, AreaChart, LinearGradient } from 'layerchart';
	import type { ChartTheme, IndexValuePoint } from './analytics-charts';

	interface Props {
		data: IndexValuePoint[];
		theme: ChartTheme;
		ariaLabel: string;
		height?: number;
		compact?: boolean;
	}

	let { data, theme, ariaLabel, height = 200, compact = false }: Props = $props();

	const padding = $derived(
		compact
			? { top: 6, right: 6, bottom: 6, left: 6 }
			: { top: 10, right: 14, bottom: 30, left: 40 }
	);
</script>

<div
	class={`analytics-chart__canvas${compact ? ' analytics-chart__canvas--compact' : ''}`}
	role="img"
	aria-label={ariaLabel}
>
	<AreaChart
		{data}
		x="index"
		y="value"
		yDomain={[0, null]}
		yNice
		{height}
		{padding}
		axis={!compact}
		grid={!compact}
		rule={!compact}
		highlight={compact ? false : { lines: true, points: true }}
		tooltipContext={compact ? false : { mode: 'bisect-x' }}
		{...compact
			? {}
			: {
					props: {
						yAxis: { format: (value: number) => String(Math.round(value)) }
					}
				}}
	>
		{#snippet marks()}
			<LinearGradient stops={[...theme.gradientStops]} vertical>
				{#snippet children({ gradient })}
					<Area
						line={{ stroke: theme.stroke, strokeWidth: compact ? 2 : 2.5 }}
						fill={gradient}
						fillOpacity={compact ? 0.9 : 0.85}
						curve={curveMonotoneX}
					/>
				{/snippet}
			</LinearGradient>
		{/snippet}
	</AreaChart>
</div>
