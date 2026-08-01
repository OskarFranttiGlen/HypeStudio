<script lang="ts">
	import ActivitySparkline from './ActivitySparkline.svelte';
	import HypeStateIcon from './HypeStateIcon.svelte';
	import { resolvePetState, type HypeState, type StudioConfig } from './studio-config';
	import { studio } from './studio-store.svelte';

	interface Props {
		/** When set (OBS panel), bypass studio store for score/state. */
		score?: number;
		hypeState?: HypeState;
		levels?: StudioConfig['levels'];
	}

	let { score, hypeState, levels }: Props = $props();

	const resolvedLevels = $derived(levels ?? studio.config.levels);
	const resolvedScore = $derived(score ?? studio.sessionScore);
	const state = $derived(
		hypeState ??
			(studio.liveHypeState && !studio.previewScrub
				? studio.liveHypeState
				: resolvePetState(studio.sessionScore, studio.sessionVibe, resolvedLevels))
	);
	const level = $derived(resolvedLevels[state]);
	const maxScore = $derived(resolvedLevels.feral.minScore);
	const fillPct = $derived(Math.min(100, (resolvedScore / maxScore) * 100));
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
			<strong>{resolvedScore}</strong>
			<span class="dash-muted">score</span>
		</div>
	</div>
	<ActivitySparkline score={resolvedScore} levels={resolvedLevels} />
	<div
		class="hype-meter"
		role="meter"
		aria-valuenow={resolvedScore}
		aria-valuemin={0}
		aria-valuemax={maxScore}
	>
		<span style="width: {fillPct}%"></span>
	</div>
</section>
