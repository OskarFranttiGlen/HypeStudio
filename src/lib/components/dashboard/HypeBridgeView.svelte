<script lang="ts">
	import HypeBridgeAudienceCard from './HypeBridgeAudienceCard.svelte';
	import HypeBridgeDevicesCard from './HypeBridgeDevicesCard.svelte';
	import HypeBridgeStatusCard from './HypeBridgeStatusCard.svelte';
	import HypeBridgeTriggersCard from './HypeBridgeTriggersCard.svelte';
	import {
		connectedDeviceCount,
		createHypeBridgeMock,
		simulateBridgeSignal,
		toggleAudienceLink,
		toggleDeviceConnected,
		toggleTriggerEnabled,
		type BridgeHypeTier,
		type HypeBridgeMockState
	} from './hype-bridge-mock';

	let bridge: HypeBridgeMockState = $state(createHypeBridgeMock());
	let feedback = $state('');
	const linked = $derived(connectedDeviceCount(bridge.devices));

	function simulate(tier: BridgeHypeTier): void {
		bridge = simulateBridgeSignal(bridge, tier);
		feedback = `Demo sent: ${bridge.lastSignal}`;
	}

	function toggleDevice(id: string): void {
		const device = bridge.devices.find((item) => item.id === id);
		if (!device) return;
		bridge = { ...bridge, devices: toggleDeviceConnected(bridge.devices, id) };
		feedback = `${device.connected ? 'Disconnected' : 'Connected'} ${device.name} in this demo.`;
	}

	function discoverDevice(id: string, providerLabel: string): void {
		const device = bridge.devices.find((item) => item.id === id);
		if (!device) return;
		if (device.connected) {
			feedback = `${device.name} is already connected in this demo.`;
			return;
		}
		bridge = { ...bridge, devices: toggleDeviceConnected(bridge.devices, id) };
		feedback = `Connected ${device.name} through ${providerLabel} in this demo.`;
	}

	function toggleTrigger(id: string): void {
		const trigger = bridge.triggers.find((item) => item.id === id);
		if (!trigger) return;
		bridge = { ...bridge, triggers: toggleTriggerEnabled(bridge.triggers, id) };
		feedback = `${trigger.enabled ? 'Paused' : 'Enabled'} ${trigger.label} trigger.`;
	}

	function toggleAudience(id: string): void {
		const link = bridge.audience.find((item) => item.id === id);
		if (!link) return;
		bridge = { ...bridge, audience: toggleAudienceLink(bridge.audience, id) };
		feedback = `${link.enabled ? 'Disconnected' : 'Connected'} ${link.label} preview in this demo.`;
	}
</script>

<div class="bridge-layout">
	<HypeBridgeStatusCard
		bridgeOnline={bridge.bridgeOnline}
		connectedCount={linked}
		deviceCount={bridge.devices.length}
		lastSignal={bridge.lastSignal}
		onSimulateFeral={() => simulate('feral')}
		onSimulateHyped={() => simulate('hyped')}
	/>
	<div class="bridge-grid">
		<HypeBridgeDevicesCard
			devices={bridge.devices}
			onDiscover={discoverDevice}
			onToggle={toggleDevice}
		/>
		<HypeBridgeTriggersCard triggers={bridge.triggers} onToggle={toggleTrigger} />
	</div>
	<HypeBridgeAudienceCard audience={bridge.audience} onToggle={toggleAudience} />
	{#if feedback}
		<p class="bridge-feedback" role="status">{feedback}</p>
	{/if}
</div>
