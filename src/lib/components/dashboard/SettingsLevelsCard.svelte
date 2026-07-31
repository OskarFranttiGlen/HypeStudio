<script lang="ts">
	import HypeStateIcon from './HypeStateIcon.svelte';
	import RangeControl from './RangeControl.svelte';
	import ScoreSimulatorCard from './ScoreSimulatorCard.svelte';
	import {
		applyHypePreset,
		HYPE_PRESET_OPTIONS,
		HYPE_STATES,
		type HypePreset,
		type HypeState
	} from './studio-config';
	import { currentHypeState, studio, updateLevelMinScore } from './studio-store.svelte';

	const previewState = $derived(currentHypeState());
	const previewLevel = $derived(studio.config.levels[previewState]);
	const scoreMax = $derived(Math.max(300, studio.config.levels.feral.minScore + 40));
	let activePreset = $state<HypePreset>('default');

	function applyPreset(preset: HypePreset): void {
		activePreset = preset;
		studio.config = {
			...studio.config,
			levels: applyHypePreset(studio.config.levels, preset)
		};
		studio.levelErrors = [];
	}

	function onThreshold(state: HypeState, value: number): void {
		activePreset = 'default';
		updateLevelMinScore(state, value);
	}
</script>

<section class="dash-card">
	<h2>Hype sensitivity</h2>
	<p class="dash-muted">Defaults work for most streams. Pick a vibe preset or drag the bars.</p>
	<div class="preset-row" role="group" aria-label="Hype presets">
		{#each HYPE_PRESET_OPTIONS as preset (preset.id)}
			<button
				type="button"
				class={`preset-chip${activePreset === preset.id ? ' preset-chip-active' : ''}`}
				aria-pressed={activePreset === preset.id}
				onclick={() => applyPreset(preset.id)}
			>
				<strong>{preset.label}</strong>
				<span>{preset.hint}</span>
			</button>
		{/each}
	</div>
	<p class="dash-muted level-preview">
		Preview:
		<HypeStateIcon state={previewState} size={16} />
		{previewLevel.label} @ {studio.sessionScore}
	</p>
	<div class="level-sliders">
		{#each HYPE_STATES as state (state)}
			<div class="level-slider-row">
				<HypeStateIcon {state} size={18} />
				<RangeControl
					id="level-{state}"
					label="{studio.config.levels[state].label} from score"
					value={studio.config.levels[state].minScore}
					min={0}
					max={scoreMax}
					step={5}
					disabled={state === 'idle'}
					onchange={(value) => onThreshold(state, value)}
				/>
			</div>
		{/each}
	</div>
	{#if studio.levelErrors.length}
		<ul class="error-list">
			{#each studio.levelErrors as error (error)}
				<li>{error}</li>
			{/each}
		</ul>
	{/if}
</section>

<ScoreSimulatorCard />
