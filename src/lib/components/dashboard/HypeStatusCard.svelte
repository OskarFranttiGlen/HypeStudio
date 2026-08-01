<script lang="ts">
	import ActivitySparkline from './ActivitySparkline.svelte';
	import HypeStateIcon from './HypeStateIcon.svelte';
	import { resolvePetState } from './studio-config';
	import { studio } from './studio-store.svelte';

	const state = $derived(
		studio.liveHypeState && !studio.previewScrub
			? studio.liveHypeState
			: resolvePetState(studio.sessionScore, studio.sessionVibe, studio.config.levels)
	);
	const level = $derived(studio.config.levels[state]);
	const maxScore = $derived(studio.config.levels.feral.minScore);
	const fillPct = $derived(Math.min(100, (studio.sessionScore / maxScore) * 100));
</script>

<section class="dash-card hype-status-card">
	<h2>Hype status</h2>
	<div class="hype-row">
		<div class="hype-state">
			<HypeStateIcon {state} size={28} />
			<div>
				<h3>{level.label}</h3>
				<p class="dash-muted">{level.hint}</p>
			</div>
		</div>
		<div class="hype-score">
			<strong>{studio.sessionScore}</strong>
			<span class="dash-muted">score</span>
		</div>
	</div>
	<ActivitySparkline score={studio.sessionScore} levels={studio.config.levels} />
	<div
		class="hype-meter"
		role="meter"
		aria-valuenow={studio.sessionScore}
		aria-valuemin={0}
		aria-valuemax={maxScore}
	>
		<span style="width: {fillPct}%"></span>
	</div>
</section>
