<script lang="ts">
	import type { BridgeAudienceLink } from './hype-bridge-mock';

	interface Props {
		audience: BridgeAudienceLink[];
		onToggle: (linkId: string) => void;
	}

	let { audience, onToggle }: Props = $props();
</script>

<section class="dash-card" aria-labelledby="bridge-audience-title">
	<h2 id="bridge-audience-title">Viewer opt-in preview</h2>
	<p class="dash-muted">
		Preview provider support only. Viewer-controlled opt-in is always required; streamers cannot
		access viewer homes or accounts.
	</p>
	{#each audience as link (link.id)}
		<div class="setting-row">
			<div>
				<strong>{link.label}</strong>
				<p class="dash-muted">{link.description}</p>
				<span class="bridge-item-state" data-active={link.enabled}>
					{link.enabled ? 'Connected in demo' : 'Not connected'}
				</span>
			</div>
			<button type="button" class="ghost-btn bridge-item-action" onclick={() => onToggle(link.id)}>
				{link.enabled ? `Disconnect ${link.label}` : `Connect ${link.label}`}
			</button>
		</div>
	{/each}
</section>
