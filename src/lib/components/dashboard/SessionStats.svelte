<script lang="ts">
	import { Clapperboard, Clock3, Flame, MessageSquare } from '@lucide/svelte';
	import StatSparkCanvas from './StatSparkCanvas.svelte';
	import type { SessionStat } from './mock-data';

	interface Props {
		stats: SessionStat[];
	}

	let { stats }: Props = $props();

	const icons = {
		messages: MessageSquare,
		viewers: MessageSquare,
		peak: Flame,
		clips: Clapperboard,
		uptime: Clock3
	} as const;
</script>

<div class="stats-strip">
	{#if stats.length === 0}
		<p class="dash-muted stats-empty">Session stats appear once you are live.</p>
	{:else}
		{#each stats as stat (stat.id)}
			{@const Icon = icons[stat.id as keyof typeof icons] ?? MessageSquare}
			<article class="stat-card stat-card--chart">
				<div class="stat-card-head">
					<span class="stat-icon" aria-hidden="true"><Icon size={14} strokeWidth={2.25} /></span>
					<p class="stat-label">{stat.label}</p>
				</div>
				<strong>{stat.value}</strong>
				<p class="dash-muted">{stat.hint}</p>
				<StatSparkCanvas {stat} />
			</article>
		{/each}
	{/if}
</div>
