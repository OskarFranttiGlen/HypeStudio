<script lang="ts">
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

	function onWindowInput(event: Event): void {
		studio.config = {
			...studio.config,
			windowSeconds: Number((event.currentTarget as HTMLInputElement).value)
		};
	}

	function onRoleWeight(key: keyof typeof studio.config.roleWeights, event: Event): void {
		studio.config = {
			...studio.config,
			roleWeights: {
				...studio.config.roleWeights,
				[key]: Number((event.currentTarget as HTMLInputElement).value)
			}
		};
	}

	function onEventWeight(key: keyof typeof studio.config.eventWeights, event: Event): void {
		studio.config = {
			...studio.config,
			eventWeights: {
				...studio.config.eventWeights,
				[key]: Number((event.currentTarget as HTMLInputElement).value)
			}
		};
	}
</script>

<section class="dash-card">
	<h2>Hype engine</h2>
	<div class="field">
		<label for="window-seconds">Rolling window (seconds)</label>
		<input
			id="window-seconds"
			type="number"
			min="5"
			max="120"
			value={studio.config.windowSeconds}
			oninput={onWindowInput}
		/>
	</div>
	<h3>Role weights</h3>
	{#each roleFields as field (field.key)}
		<div class="field">
			<label for="role-{field.key}">{field.label}</label>
			<input
				id="role-{field.key}"
				type="number"
				min="0"
				max="10"
				step="0.1"
				value={studio.config.roleWeights[field.key]}
				oninput={(e) => onRoleWeight(field.key, e)}
			/>
		</div>
	{/each}
	<h3>Event weights</h3>
	{#each eventFields as field (field.key)}
		<div class="field">
			<label for="event-{field.key}">{field.label}</label>
			<input
				id="event-{field.key}"
				type="number"
				min="0"
				max="10"
				step="0.5"
				value={studio.config.eventWeights[field.key]}
				oninput={(e) => onEventWeight(field.key, e)}
			/>
		</div>
	{/each}
</section>
