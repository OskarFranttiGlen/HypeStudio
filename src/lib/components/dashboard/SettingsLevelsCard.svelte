<script lang="ts">
	import HypeStateIcon from './HypeStateIcon.svelte';
	import { HYPE_STATES, cloneConfig, validateLevelThresholds, type HypeState } from './studio-config';
	import { currentHypeState, flashSaved, studio } from './studio-store.svelte';
	import ScoreSimulatorCard from './ScoreSimulatorCard.svelte';

	let draft = $state(cloneConfig(studio.config.levels));
	let errors = $state<string[]>([]);

	const previewState = $derived(currentHypeState());
	const previewLevel = $derived(studio.config.levels[previewState]);

	function patchDraft(
		state: HypeState,
		field: 'label' | 'hint' | 'minScore',
		value: string | number
	): void {
		draft = {
			...draft,
			[state]: {
				...draft[state],
				[field]: field === 'minScore' ? Number(value) : value,
				...(state === 'idle' && field === 'minScore' ? { minScore: 0 } : {})
			}
		};
	}

	function apply(): void {
		const check = validateLevelThresholds(draft);
		errors = check.errors;
		if (!check.ok) return;
		studio.config = { ...studio.config, levels: cloneConfig(draft) };
		studio.levelErrors = [];
		flashSaved();
	}
</script>

<section class="dash-card">
	<h2>Hype levels</h2>
	<p class="dash-muted level-preview">
		Live preview:
		<HypeStateIcon state={previewState} size={16} />
		{previewLevel.label} @ score {studio.sessionScore}
	</p>
	<div class="level-table">
		{#each HYPE_STATES as state (state)}
			<div class="level-row">
				<span>{state}</span>
				<HypeStateIcon {state} size={18} />
				<input
					aria-label="{state} label"
					value={draft[state].label}
					oninput={(e) => patchDraft(state, 'label', e.currentTarget.value)}
				/>
				<input
					aria-label="{state} hint"
					value={draft[state].hint}
					oninput={(e) => patchDraft(state, 'hint', e.currentTarget.value)}
				/>
				<input
					type="number"
					min="0"
					disabled={state === 'idle'}
					aria-label="{state} minimum score"
					value={draft[state].minScore}
					oninput={(e) => patchDraft(state, 'minScore', e.currentTarget.value)}
				/>
			</div>
		{/each}
	</div>
	{#if errors.length}
		<ul class="error-list">
			{#each errors as error, i (i)}
				<li>{error}</li>
			{/each}
		</ul>
	{/if}
	<div class="dash-actions">
		<button type="button" class="primary" onclick={apply}>Apply thresholds</button>
	</div>
</section>

<ScoreSimulatorCard />
