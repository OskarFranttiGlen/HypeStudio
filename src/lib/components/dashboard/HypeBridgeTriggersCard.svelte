<script lang="ts">
	import type { BridgeTrigger } from './hype-bridge-mock';

	interface Props {
		triggers: BridgeTrigger[];
		onToggle: (triggerId: string) => void;
	}

	let { triggers, onToggle }: Props = $props();
</script>

<section class="dash-card" aria-labelledby="bridge-triggers-title">
	<h2 id="bridge-triggers-title">Hype triggers</h2>
	<p class="dash-muted">Enabled scenes respond when you send a matching demo event.</p>
	{#each triggers as trigger (trigger.id)}
		<div class="setting-row">
			<div class="bridge-trigger-copy">
				<span class="bridge-swatch" style="--swatch: {trigger.color}" aria-hidden="true"></span>
				<div>
					<strong>{trigger.label}</strong>
					<p class="dash-muted">{trigger.action}</p>
					<span class="bridge-item-state" data-active={trigger.enabled}>
						{trigger.enabled ? 'Enabled' : 'Paused'}
					</span>
				</div>
			</div>
			<button
				type="button"
				class="toggle"
				role="switch"
				aria-checked={trigger.enabled}
				aria-label={`${trigger.label} trigger`}
				onclick={() => onToggle(trigger.id)}
			></button>
		</div>
	{/each}
</section>
