<script lang="ts">
	import { BarChart } from 'layerchart';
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
	<BarChart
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
		highlight={compact ? false : { area: true }}
		tooltipContext={compact ? false : { mode: 'band' }}
		bandPadding={0.35}
		series={[{ key: 'default', value: 'value', color: theme.barFill }]}
		props={{
			bars: { radius: compact ? 2 : 4, fillOpacity: 0.9 }
		}}
	/>
</div>
