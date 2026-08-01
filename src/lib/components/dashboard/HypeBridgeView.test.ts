import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import HypeBridgeView from './HypeBridgeView.svelte';

describe('HypeBridgeView', () => {
	it('renders the mock bridge screen with devices, triggers, and audience', () => {
		render(HypeBridgeView);

		expect(screen.getByRole('heading', { name: /Hype Bridge demo/i })).toBeInTheDocument();
		expect(screen.getByText(/Nothing here connects to real hardware/i)).toBeInTheDocument();
		expect(screen.getByText(/1\. Connect a demo device/i)).toBeInTheDocument();
		expect(screen.getByText(/Desk key light/i)).toBeInTheDocument();
		expect(screen.getByRole('heading', { name: /Demo devices/i })).toBeInTheDocument();
		expect(screen.getByRole('heading', { name: /Hype triggers/i })).toBeInTheDocument();
		expect(screen.getByRole('heading', { name: /Viewer opt-in preview/i })).toBeInTheDocument();
		expect(screen.getByText(/Viewer-controlled opt-in is always required/i)).toBeInTheDocument();
		expect(screen.getByRole('button', { name: /Simulate wildcard flash/i })).toBeInTheDocument();
	});

	it('shows a mock signal after simulating feral flash', async () => {
		const user = userEvent.setup();
		render(HypeBridgeView);

		await user.click(screen.getByRole('button', { name: /Simulate wildcard flash/i }));
		expect(screen.getByRole('status')).toHaveTextContent(/Demo sent: Wildcard flash/i);
		expect(screen.getByText('Demo signal sent')).toBeInTheDocument();
	});

	it('uses explicit device actions and confirms connection changes', async () => {
		const user = userEvent.setup();
		render(HypeBridgeView);

		await user.click(screen.getByRole('button', { name: 'Connect Desk key light' }));
		expect(screen.getByRole('status')).toHaveTextContent(/Connected Desk key light in this demo/i);
		expect(screen.getByRole('button', { name: 'Disconnect Desk key light' })).toBeInTheDocument();
		expect(screen.queryByRole('switch', { name: /Desk key light/i })).not.toBeInTheDocument();
	});

	it('opens discovery and connects a matching mock provider device', async () => {
		const user = userEvent.setup();
		render(HypeBridgeView);

		expect(screen.queryByRole('heading', { name: 'Choose demo provider' })).not.toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Add device' }));
		expect(screen.getByRole('heading', { name: 'Choose demo provider' })).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Connect Matter device' })).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Connect Philips Hue device' })).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Connect Govee / MQTT device' })).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Connect Matter device' }));
		expect(screen.getByRole('status')).toHaveTextContent(
			/Connected Desk key light through Matter in this demo/i
		);
		expect(screen.getByRole('button', { name: 'Disconnect Desk key light' })).toBeInTheDocument();
		expect(screen.queryByRole('heading', { name: 'Choose demo provider' })).not.toBeInTheDocument();
	});

	it('closes device discovery without changing devices', async () => {
		const user = userEvent.setup();
		render(HypeBridgeView);

		await user.click(screen.getByRole('button', { name: 'Add device' }));
		await user.click(screen.getByRole('button', { name: 'Close device discovery' }));
		expect(screen.queryByRole('heading', { name: 'Choose demo provider' })).not.toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Connect Desk key light' })).toBeInTheDocument();
	});

	it('reports when a discovered provider device is already connected', async () => {
		const user = userEvent.setup();
		render(HypeBridgeView);

		await user.click(screen.getByRole('button', { name: 'Add device' }));
		await user.click(screen.getByRole('button', { name: 'Connect Philips Hue device' }));
		expect(screen.getByRole('status')).toHaveTextContent(
			/Backdrop strip is already connected in this demo/i
		);
		expect(screen.queryByRole('heading', { name: 'Choose demo provider' })).not.toBeInTheDocument();
	});

	it('shows trigger state and feedback when paused', async () => {
		const user = userEvent.setup();
		render(HypeBridgeView);

		const trigger = screen.getByRole('switch', { name: 'Wildcard flash trigger' });
		expect(trigger).toBeChecked();
		expect(screen.getAllByText('Enabled')).toHaveLength(2);

		await user.click(trigger);
		expect(trigger).not.toBeChecked();
		expect(screen.getByRole('status')).toHaveTextContent(/Paused Wildcard flash trigger/i);
		expect(screen.getByText('Paused')).toBeInTheDocument();
	});

	it('uses explicit Google Home and Alexa connection actions', async () => {
		const user = userEvent.setup();
		render(HypeBridgeView);

		expect(screen.getByRole('button', { name: 'Connect Google Home' })).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Connect Alexa' })).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Connect Google Home' }));
		expect(screen.getByRole('status')).toHaveTextContent(/Connected Google Home preview/i);
		expect(screen.getByRole('button', { name: 'Disconnect Google Home' })).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Disconnect Google Home' }));
		expect(screen.getByRole('status')).toHaveTextContent(/Disconnected Google Home preview/i);
		await user.click(screen.getByRole('button', { name: 'Connect Alexa' }));
		expect(screen.getByRole('status')).toHaveTextContent(/Connected Alexa preview/i);
		expect(screen.getByRole('button', { name: 'Disconnect Alexa' })).toBeInTheDocument();
		expect(screen.queryByRole('switch', { name: /Google Home/i })).not.toBeInTheDocument();
	});
});
