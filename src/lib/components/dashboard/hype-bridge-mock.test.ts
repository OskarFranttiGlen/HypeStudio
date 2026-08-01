import { describe, expect, it } from 'vitest';
import {
	connectedDeviceCount,
	createHypeBridgeMock,
	simulateBridgeSignal,
	toggleAudienceLink,
	toggleDeviceConnected,
	toggleTriggerEnabled
} from './hype-bridge-mock';

describe('hype-bridge-mock', () => {
	it('starts with a mock device catalog and offline bridge', () => {
		const state = createHypeBridgeMock();
		expect(state.bridgeOnline).toBe(false);
		expect(state.devices.length).toBeGreaterThanOrEqual(2);
		expect(state.triggers.some((t) => t.tier === 'feral')).toBe(true);
		expect(state.audience.some((a) => a.provider === 'google_home')).toBe(true);
	});

	it('counts connected devices and toggles connection', () => {
		const state = createHypeBridgeMock();
		const before = connectedDeviceCount(state.devices);
		const next = toggleDeviceConnected(state.devices, 'desk-key');
		expect(connectedDeviceCount(next)).toBe(before + 1);
		expect(next.find((d) => d.id === 'desk-key')?.connected).toBe(true);
	});

	it('simulates a feral flash signal from enabled triggers', () => {
		const state = createHypeBridgeMock();
		const next = simulateBridgeSignal(state, 'feral');
		expect(next.bridgeOnline).toBe(true);
		expect(next.lastSignal).toMatch(/Wildcard flash/i);
	});

	it('toggles triggers and audience opt-in links', () => {
		const state = createHypeBridgeMock();
		const triggers = toggleTriggerEnabled(state.triggers, 'feral-flash');
		expect(triggers.find((t) => t.id === 'feral-flash')?.enabled).toBe(false);
		const audience = toggleAudienceLink(state.audience, 'google-home');
		expect(audience.find((a) => a.id === 'google-home')?.enabled).toBe(true);
	});
});
