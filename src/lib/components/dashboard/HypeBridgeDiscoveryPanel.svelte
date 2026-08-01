<script lang="ts">
	interface DiscoveryProvider {
		deviceId: string;
		label: string;
		description: string;
	}

	interface Props {
		onClose: () => void;
		onSelect: (deviceId: string, providerLabel: string) => void;
	}

	let { onClose, onSelect }: Props = $props();
	const providers: DiscoveryProvider[] = [
		{
			deviceId: 'desk-key',
			label: 'Matter',
			description: 'Preview local discovery for a Matter-compatible light.'
		},
		{
			deviceId: 'hue-strip',
			label: 'Philips Hue',
			description: 'Preview finding an existing Hue bridge and light.'
		},
		{
			deviceId: 'govee-plug',
			label: 'Govee / MQTT',
			description: 'Preview linking a Govee device through an MQTT bridge.'
		}
	];
</script>

<div class="bridge-demo-note">
	<div class="bridge-status-top">
		<div>
			<h3 id="bridge-discovery-title">Choose demo provider</h3>
			<p class="dash-muted">Select a provider to connect its matching mock device.</p>
		</div>
		<button type="button" class="ghost-btn" aria-label="Close device discovery" onclick={onClose}>
			Close
		</button>
	</div>
	{#each providers as provider (provider.deviceId)}
		<div class="setting-row">
			<div>
				<strong>{provider.label}</strong>
				<p class="dash-muted">{provider.description}</p>
			</div>
			<button
				type="button"
				class="ghost-btn bridge-item-action"
				onclick={() => onSelect(provider.deviceId, provider.label)}
			>
				Connect {provider.label} device
			</button>
		</div>
	{/each}
	<p class="dash-muted">
		Demo only—no provider sign-in, network scan, or hardware connection occurs.
	</p>
</div>
