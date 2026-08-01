/** Mock Hype Bridge catalog — UI preview only, no hardware I/O. */

export type BridgeProtocol = 'matter' | 'mqtt' | 'http';

export type BridgeDeviceKind = 'light' | 'plug';

export interface BridgeDevice {
	id: string;
	name: string;
	kind: BridgeDeviceKind;
	protocol: BridgeProtocol;
	room: string;
	connected: boolean;
	brand: string;
}

export type BridgeHypeTier = 'hyped' | 'feral';

export interface BridgeTrigger {
	id: string;
	tier: BridgeHypeTier;
	label: string;
	action: string;
	color: string;
	enabled: boolean;
}

export interface BridgeAudienceLink {
	id: string;
	provider: 'google_home' | 'alexa';
	label: string;
	enabled: boolean;
	description: string;
}

export interface HypeBridgeMockState {
	bridgeOnline: boolean;
	lastSignal: string | null;
	devices: BridgeDevice[];
	triggers: BridgeTrigger[];
	audience: BridgeAudienceLink[];
}

export function createHypeBridgeMock(): HypeBridgeMockState {
	return {
		bridgeOnline: false,
		lastSignal: null,
		devices: [
			{
				id: 'desk-key',
				name: 'Desk key light',
				kind: 'light',
				protocol: 'matter',
				room: 'Stream desk',
				connected: false,
				brand: 'Matter'
			},
			{
				id: 'hue-strip',
				name: 'Backdrop strip',
				kind: 'light',
				protocol: 'http',
				room: 'Backdrop',
				connected: true,
				brand: 'Philips Hue'
			},
			{
				id: 'govee-plug',
				name: 'Neon plug',
				kind: 'plug',
				protocol: 'mqtt',
				room: 'Wall neon',
				connected: false,
				brand: 'Govee'
			}
		],
		triggers: [
			{
				id: 'hyped-pulse',
				tier: 'hyped',
				label: 'Hyped pulse',
				action: 'Soft purple pulse on room lights',
				color: '#9b5cff',
				enabled: true
			},
			{
				id: 'feral-flash',
				tier: 'feral',
				label: 'Wildcard flash',
				action: 'Hard red/purple flash at 100% hype',
				color: '#ff3b5c',
				enabled: true
			}
		],
		audience: [
			{
				id: 'google-home',
				provider: 'google_home',
				label: 'Google Home',
				enabled: false,
				description: 'Let opted-in viewers mirror Wildcard flashes on their lights.'
			},
			{
				id: 'alexa',
				provider: 'alexa',
				label: 'Alexa',
				enabled: false,
				description: 'Optional Alexa routines when the pet hits Wildcard.'
			}
		]
	};
}

export function connectedDeviceCount(devices: readonly BridgeDevice[]): number {
	return devices.filter((device) => device.connected).length;
}

export function simulateBridgeSignal(
	state: HypeBridgeMockState,
	tier: BridgeHypeTier
): HypeBridgeMockState {
	const trigger = state.triggers.find((item) => item.tier === tier && item.enabled);
	return {
		...state,
		bridgeOnline: true,
		lastSignal: trigger ? `${trigger.label} → ${trigger.action}` : `${tier} (no enabled trigger)`
	};
}

export function toggleDeviceConnected(
	devices: readonly BridgeDevice[],
	deviceId: string
): BridgeDevice[] {
	return devices.map((device) =>
		device.id === deviceId ? { ...device, connected: !device.connected } : device
	);
}

export function toggleTriggerEnabled(
	triggers: readonly BridgeTrigger[],
	triggerId: string
): BridgeTrigger[] {
	return triggers.map((trigger) =>
		trigger.id === triggerId ? { ...trigger, enabled: !trigger.enabled } : trigger
	);
}

export function toggleAudienceLink(
	audience: readonly BridgeAudienceLink[],
	linkId: string
): BridgeAudienceLink[] {
	return audience.map((link) => (link.id === linkId ? { ...link, enabled: !link.enabled } : link));
}
