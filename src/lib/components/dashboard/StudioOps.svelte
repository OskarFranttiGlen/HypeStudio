<script lang="ts">
	import ClipRow from './ClipRow.svelte';
	import DashboardPageShell from './DashboardPageShell.svelte';
	import { dashboardMock } from './mock-data';
</script>

<DashboardPageShell
	class="dash-page--studio"
	title="Studio"
	lead="Clip-ready moments from this session — export straight to your editor."
>
	<section class="dash-card" aria-label="Clip suggestions">
		<h2>Clip suggestions</h2>
		<ul class="clip-rows">
			{#each dashboardMock.clips as clip (clip.id)}
				<ClipRow {clip} />
			{/each}
		</ul>
	</section>
</DashboardPageShell>
