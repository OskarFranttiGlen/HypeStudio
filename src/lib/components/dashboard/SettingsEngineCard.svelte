<script lang="ts">
	import RangeControl from './RangeControl.svelte';
	import ScoreSimulatorCard from './ScoreSimulatorCard.svelte';
	import { studio } from './studio-store.svelte';

	const roleFields: { key: keyof typeof studio.config.roleWeights; label: string }[] = [
		{ key: 'broadcaster', label: 'Broadcaster' },
		{ key: 'moderator', label: 'Moderator' },
		{ key: 'vip', label: 'VIP' },
		{ key: 'subscriber', label: 'Subscriber' },
		{ key: 'viewer', label: 'Viewer' }
	];

	const eventFields: { key: keyof typeof studio.config.eventWeights; label: string }[] = [
		{ key: 'chat', label: 'Chat messages' },
		{ key: 'subs', label: 'Subscriptions' },
		{ key: 'tips', label: 'Tips' },
		{ key: 'raids', label: 'Raids' }
	];

	function onRoleWeight(key: keyof typeof studio.config.roleWeights, value: number): void {
		studio.config = {
			...studio.config,
			roleWeights: { ...studio.config.roleWeights, [key]: value }
		};
	}

	function onEventWeight(key: keyof typeof studio.config.eventWeights, value: number): void {
		studio.config = {
			...studio.config,
			eventWeights: { ...studio.config.eventWeights, [key]: value }
		};
	}
</script>

<ScoreSimulatorCard />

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
	<details class="settings-advanced">
		<summary>Advanced weight tuning</summary>
		<div class="settings-advanced-body">
			<h3>Who counts more</h3>
			{#each roleFields as field (field.key)}
				<RangeControl
					id="role-{field.key}"
					label={field.label}
					value={studio.config.roleWeights[field.key]}
					min={0}
					max={10}
					step={0.5}
					format={(value) => `${value.toFixed(1)}×`}
					onchange={(value) => onRoleWeight(field.key, value)}
				/>
			{/each}
			<h3>What counts more</h3>
			{#each eventFields as field (field.key)}
				<RangeControl
					id="event-{field.key}"
					label={field.label}
					value={studio.config.eventWeights[field.key]}
					min={0}
					max={10}
					step={0.5}
					format={(value) => `${value.toFixed(1)}×`}
					onchange={(value) => onEventWeight(field.key, value)}
				/>
			{/each}
		</div>
	</details>
</section>
