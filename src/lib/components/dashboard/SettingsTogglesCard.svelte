<script lang="ts">
	import { studio } from './studio-store.svelte';

	type FeatureKey = keyof typeof studio.config.features;

	const toggles: { key: FeatureKey; label: string }[] = [
		{ key: 'soundAlerts', label: 'Sound alerts' },
		{ key: 'clipAutoSuggest', label: 'Clip auto-suggest' },
		{ key: 'geminiSummaries', label: 'Gemini summaries' },
		{ key: 'showFeralFlash', label: 'Show wildcard flash' },
		{ key: 'adaptiveThresholds', label: 'Adaptive thresholds' }
	];

	function toggleFeature(key: FeatureKey): void {
		studio.config = {
			...studio.config,
			features: { ...studio.config.features, [key]: !studio.config.features[key] }
		};
	}
</script>

<section class="dash-card">
	<h2>Alerts &amp; AI</h2>
	{#each toggles as item (item.key)}
		<div class="setting-row">
			<span>{item.label}</span>
			<button
				type="button"
				class="toggle"
				role="switch"
				aria-checked={studio.config.features[item.key]}
				aria-label={item.label}
				onclick={() => toggleFeature(item.key)}
			></button>
		</div>
	{/each}
</section>
