<script lang="ts">
	import { EVENT_WEIGHT_FIELDS, ROLE_WEIGHT_FIELDS } from './engine-weight-fields';
	import RangeControl from './RangeControl.svelte';
	import { studio } from './studio-store.svelte';

	function onRoleWeight(key: (typeof ROLE_WEIGHT_FIELDS)[number]['key'], value: number): void {
		studio.config = {
			...studio.config,
			roleWeights: { ...studio.config.roleWeights, [key]: value }
		};
	}

	function onEventWeight(key: (typeof EVENT_WEIGHT_FIELDS)[number]['key'], value: number): void {
		studio.config = {
			...studio.config,
			eventWeights: { ...studio.config.eventWeights, [key]: value }
		};
	}
</script>

<section class="dash-card">
	<h2>Hype engine</h2>
	<p class="dash-muted">Most streamers can leave these on defaults.</p>
	<RangeControl
		id="window-seconds"
		label="Chat memory window"
		hint="How far back chat counts toward hype"
		value={studio.config.windowSeconds}
		min={10}
		max={120}
		step={5}
		format={(value) => `${value}s`}
		onchange={(value) => {
			studio.config = { ...studio.config, windowSeconds: value };
		}}
	/>
	<details class="settings-advanced" open>
		<summary>Advanced weight tuning</summary>
		<div class="settings-advanced-body">
			<h3>Who counts more</h3>
			{#each ROLE_WEIGHT_FIELDS as field (field.key)}
				<RangeControl
					id="role-{field.key}"
					label={field.label}
					value={studio.config.roleWeights[field.key]}
					min={0}
					max={10}
					step={0.5}
					accent={field.accent}
					Icon={field.Icon}
					format={(value) => `${value.toFixed(1)}×`}
					onchange={(value) => onRoleWeight(field.key, value)}
				/>
			{/each}
			<h3>What counts more</h3>
			{#each EVENT_WEIGHT_FIELDS as field (field.key)}
				<RangeControl
					id="event-{field.key}"
					label={field.label}
					value={studio.config.eventWeights[field.key]}
					min={0}
					max={10}
					step={0.5}
					accent={field.accent}
					Icon={field.Icon}
					format={(value) => `${value.toFixed(1)}×`}
					onchange={(value) => onEventWeight(field.key, value)}
				/>
			{/each}
		</div>
	</details>
</section>
