<script lang="ts">
	import { untrack } from 'svelte';
	import {
		activityAxisLabels,
		activityGradientStops,
		activityScores,
		nextActivitySeries,
		type ActivitySample
	} from './activity-spark';
	import { sparkAreaPath, sparklinePoints } from './chart-paths';
	import type { HypeState, LevelConfig } from './studio-config';

	interface Props {
		score: number;
		levels: Record<HypeState, Pick<LevelConfig, 'minScore'>>;
	}

	let { score, levels }: Props = $props();

	const WIDTH = 240;
	const HEIGHT = 36;

	let samples = $state<ActivitySample[]>([]);
	let axisNowMs = $state(Date.now());

	$effect(() => {
		const nextScore = score;
		const nextLevels = levels;
		const nowMs = Date.now();
		samples = nextActivitySeries(
			untrack(() => samples),
			nextScore,
			nowMs,
			{
				levels: nextLevels
			}
		);
		axisNowMs = nowMs;
	});

	const scores = $derived(activityScores(samples));
	const points = $derived(sparklinePoints(scores, WIDTH, HEIGHT, 2));
	const area = $derived(sparkAreaPath(points, WIDTH, HEIGHT));
	const gradientStops = $derived(activityGradientStops(samples, levels));
	const axisLabels = $derived(activityAxisLabels(samples, axisNowMs));
	const gradId = $props.id();
</script>

<div class="activity-spark" role="img" aria-label="Activity over time">
	<svg viewBox="0 0 {WIDTH} {HEIGHT}" preserveAspectRatio="none" aria-hidden="true">
		<defs>
			<linearGradient id="{gradId}-stroke" x1="0%" y1="0%" x2="100%" y2="0%">
				{#each gradientStops as stop (stop.offsetPct + stop.color)}
					<stop offset="{stop.offsetPct}%" stop-color={stop.color} />
				{/each}
			</linearGradient>
			<linearGradient id="{gradId}-fill" x1="0%" y1="0%" x2="100%" y2="0%">
				{#each gradientStops as stop (stop.offsetPct + stop.color + '-fill')}
					<stop offset="{stop.offsetPct}%" stop-color={stop.color} stop-opacity="0.28" />
				{/each}
			</linearGradient>
		</defs>
		{#if area}
			<path class="activity-spark__area" d={area} fill="url(#{gradId}-fill)" />
		{/if}
		{#if points}
			<polyline class="activity-spark__line" {points} fill="none" stroke="url(#{gradId}-stroke)" />
		{/if}
	</svg>
	<div class="activity-spark__axis" aria-hidden="true">
		{#each axisLabels as tick (tick.xPct)}
			<span
				class="activity-spark__tick"
				class:activity-spark__tick--end={tick.xPct === 100}
				class:activity-spark__tick--mid={tick.xPct === 50}
				style:left="{tick.xPct}%"
			>
				{tick.label}
			</span>
		{/each}
	</div>
</div>
