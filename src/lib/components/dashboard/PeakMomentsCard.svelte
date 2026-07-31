<script lang="ts">
	import HypeStateIcon from './HypeStateIcon.svelte';
	import { peakMoments, type TimelinePoint } from './mock-data';
	import { studio } from './studio-store.svelte';

	interface Props {
		timeline: TimelinePoint[];
	}

	let { timeline }: Props = $props();

	const peaks = $derived(peakMoments(timeline));

	function minuteLabel(minute: number): string {
		const hours = Math.floor(minute / 60);
		const mins = minute % 60;
		return hours > 0 ? `${hours}:${String(mins).padStart(2, '0')}` : `${mins}m`;
	}
</script>

<section class="dash-card">
	<h2>Peak moments</h2>
	<p class="dash-muted">Top hype spikes this session.</p>
	{#if peaks.length === 0}
		<p class="dash-muted">No hype peaks recorded yet.</p>
	{:else}
		<ul class="peaks-list">
			{#each peaks as peak (peak.minute)}
				{@const meta = studio.config.levels[peak.state]}
				<li class="peak-item">
					<span class="peak-item-main">
						<HypeStateIcon state={peak.state} size={18} />
						<span>{meta.label} · {minuteLabel(peak.minute)}</span>
					</span>
					<strong>{peak.score}</strong>
				</li>
			{/each}
		</ul>
	{/if}
</section>
