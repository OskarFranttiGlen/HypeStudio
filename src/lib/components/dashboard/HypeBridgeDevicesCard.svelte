<script lang="ts">
	import HypeBridgeDiscoveryPanel from './HypeBridgeDiscoveryPanel.svelte';
	import type { BridgeDevice } from './hype-bridge-mock';

	interface Props {
		devices: BridgeDevice[];
		onDiscover: (deviceId: string, providerLabel: string) => void;
		onToggle: (deviceId: string) => void;
	}

	let { devices, onDiscover, onToggle }: Props = $props();
	let isDiscoveryOpen = $state(false);

	function selectProvider(deviceId: string, providerLabel: string): void {
		onDiscover(deviceId, providerLabel);
		isDiscoveryOpen = false;
	}
</script>

<section class="dash-card" aria-labelledby="bridge-devices-title">
	<div class="bridge-status-top">
		<h2 id="bridge-devices-title">Demo devices</h2>
		<button
			type="button"
			class="ghost-btn primary"
			aria-expanded={isDiscoveryOpen}
			onclick={() => (isDiscoveryOpen = !isDiscoveryOpen)}
		>
			{isDiscoveryOpen ? 'Hide providers' : 'Add device'}
		</button>
	</div>
	<p class="dash-muted">Choose targets to include in simulated hype events.</p>
	{#if isDiscoveryOpen}
		<HypeBridgeDiscoveryPanel onClose={() => (isDiscoveryOpen = false)} onSelect={selectProvider} />
	{/if}
	{#each devices as device (device.id)}
		<div class="setting-row">
			<div>
				<strong>{device.name}</strong>
				<p class="dash-muted">
					{device.brand} · {device.protocol.toUpperCase()} · {device.room}
				</p>
				<span class="bridge-item-state" data-active={device.connected}>
					{device.connected ? 'Connected in demo' : 'Not connected'}
				</span>
			</div>
			<button
				type="button"
				class="ghost-btn bridge-item-action"
				aria-label={`${device.connected ? 'Disconnect' : 'Connect'} ${device.name}`}
				onclick={() => onToggle(device.id)}
			>
				{device.connected ? 'Disconnect' : 'Connect'}
			</button>
		</div>
	{/each}
</section>
