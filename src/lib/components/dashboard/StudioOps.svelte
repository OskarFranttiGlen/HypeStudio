<script lang="ts">
	import ClipRow from './ClipRow.svelte';
	import DashboardPageShell from './DashboardPageShell.svelte';
	import { dashboardMock, type ClipSuggestion } from './mock-data';

	interface Props {
		clips?: ClipSuggestion[] | null;
	}

	let { clips = null }: Props = $props();

	const resolvedClips = $derived(clips && clips.length > 0 ? clips : dashboardMock.clips);
</script>

<DashboardPageShell
	class="dash-page--studio"
	title="Studio"
	lead="Clip-ready moments from this session — export straight to your editor."
>
	<section class="dash-card" aria-label="Clip suggestions">
		<h2>Clip suggestions</h2>
		{#if resolvedClips.length > 0}
			<ul class="clip-rows">
				{#each resolvedClips as clip (clip.id)}
					<ClipRow {clip} />
				{/each}
			</ul>
		{:else}
			<p class="dash-muted">No clip spikes yet this session — clips appear when hype peaks.</p>
		{/if}
	</section>
</DashboardPageShell>
