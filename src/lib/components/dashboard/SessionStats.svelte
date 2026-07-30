<script lang="ts">
	import { Clapperboard, Clock3, Eye, Flame } from '@lucide/svelte';
	import ChartTip from './ChartTip.svelte';
	import { normalizeBars, sparkAreaPath, sparklineCoords, sparklinePoints } from './chart-paths';
	import type { SessionStat } from './mock-data';

	interface Props {
		stats: SessionStat[];
	}

	let { stats }: Props = $props();
	const width = 140;
	const height = 42;
	let hover = $state<{ id: string; i: number } | null>(null);

	const icons = { viewers: Eye, peak: Flame, clips: Clapperboard, uptime: Clock3 } as const;

	function leftPct(stat: SessionStat, i: number): number {
		const p = sparklineCoords(stat.series, width, height)[i];
		return p ? (p.x / width) * 100 : 50;
	}
</script>

<div class="stats-strip">
	{#each stats as stat (stat.id)}
		{@const pts = sparklinePoints(stat.series, width, height)}
		{@const area = sparkAreaPath(pts, width, height)}
		{@const coords = sparklineCoords(stat.series, width, height)}
		{@const bars = normalizeBars(
			stat.series.map((v, i) => ({ label: String(i), value: v })),
			height - 4
		)}
		{@const Icon = icons[stat.id as keyof typeof icons] ?? Eye}
		{@const active = hover?.id === stat.id ? hover.i : null}
		<article class="stat-card chart-host">
			<p class="stat-label">{stat.label}</p>
			<strong>{stat.value}</strong>
			<p class="dash-muted">{stat.hint}</p>
			<svg
				class="stat-chart"
				viewBox="0 0 {width} {height}"
				role="group"
				aria-label="{stat.label} trend"
			>
				{#if stat.chart === 'area'}
					<path class="stat-area" d={area} />
					<polyline class="stat-line" points={pts} fill="none" />
					{#each coords as p (p.index)}
						<circle
							class="chart-hit"
							cx={p.x}
							cy={p.y}
							r="7"
							role="button"
							tabindex="0"
							aria-label="{stat.label} sample {p.index + 1}: {p.value}"
							onmouseenter={() => (hover = { id: stat.id, i: p.index })}
							onmouseleave={() => (hover = null)}
							onfocus={() => (hover = { id: stat.id, i: p.index })}
							onblur={() => (hover = null)}
						/>
					{/each}
				{:else}
					{#each bars as bar, i (bar.label)}
						<rect
							class="stat-bar chart-hit-bar"
							x={(i / bars.length) * width + 1}
							y={height - bar.height}
							width={Math.max(3, width / bars.length - 2)}
							height={bar.height}
							rx="1"
							role="button"
							tabindex="0"
							aria-label="{stat.label} bucket {i + 1}: {bar.value}"
							onmouseenter={() => (hover = { id: stat.id, i })}
							onmouseleave={() => (hover = null)}
							onfocus={() => (hover = { id: stat.id, i })}
							onblur={() => (hover = null)}
						/>
					{/each}
				{/if}
			</svg>
			{#if active !== null}
				<ChartTip open leftPct={leftPct(stat, active)}>
					{#snippet rows()}
						<span class="timeline-tip-row">
							<Icon size={12} strokeWidth={2.25} aria-hidden="true" />
							<strong>{stat.label}</strong>
						</span>
						<span class="timeline-tip-row"><span>Value {stat.series[active]}</span></span>
						<span class="timeline-tip-row">
							<span>Sample {active + 1}/{stat.series.length}</span>
						</span>
					{/snippet}
				</ChartTip>
			{/if}
		</article>
	{/each}
</div>
