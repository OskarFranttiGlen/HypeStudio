import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import OverviewMonitor from './OverviewMonitor.svelte';

describe('OverviewMonitor', () => {
	it('shows live glance metrics without AI companion', () => {
		render(OverviewMonitor);

		expect(screen.getByRole('heading', { name: 'Hype status' })).toBeVisible();
		expect(screen.getByLabelText(/Who’s that pet/i)).toBeVisible();
		expect(screen.getByRole('button', { name: /Reveal pet/i })).toBeVisible();
		expect(screen.queryByRole('heading', { name: /Audience sentiment/i })).not.toBeInTheDocument();
		expect(screen.getByRole('heading', { name: /quiet|first-time|new/i })).toBeVisible();
		expect(screen.getByText(/Suggested action/i)).toBeVisible();
		expect(screen.getByRole('list', { name: /suggested actions/i })).toBeVisible();
		expect(screen.getByText('Welcome a first-time chatter')).toBeVisible();
		expect(screen.getByText('Introduce yourself')).toBeVisible();
		expect(screen.getByText('Recap the stream')).toBeVisible();
		expect(screen.getByRole('heading', { name: /Unlocks at Hyped/i })).toBeVisible();
		expect(screen.getByText(/Exclusive drop/i)).toBeVisible();
		expect(screen.getByRole('heading', { name: /Simulated chat/i })).toBeVisible();
		expect(screen.queryByRole('region', { name: /Hype pulse metrics/i })).toBeNull();
		expect(screen.getByRole('group', { name: /Preview hype state/i })).toBeVisible();
		expect(screen.queryByRole('heading', { name: /AI companion/i })).toBeNull();
		expect(screen.queryByRole('heading', { name: /Hype score/i })).toBeNull();
		expect(screen.queryByText('Peak score')).toBeNull();
		expect(screen.queryByText('Uptime')).toBeNull();
		expect(screen.queryByRole('button', { name: /Start session/i })).toBeNull();
	});

	it('keeps the pet card while revealing and hiding the sprite', async () => {
		const user = userEvent.setup();
		render(OverviewMonitor);

		const card = screen.getByLabelText(/Who’s that pet/i);
		expect(card).toBeVisible();

		await user.click(screen.getByRole('button', { name: /Reveal pet/i }));
		expect(screen.getByRole('img', { name: /pet animation/i })).toBeVisible();
		expect(screen.getByLabelText(/Overlay pet/i)).toBeVisible();

		await user.click(screen.getByRole('button', { name: /Hide pet/i }));
		expect(screen.getByLabelText(/Who’s that pet/i)).toBeVisible();
		expect(screen.queryByRole('img', { name: /pet animation/i })).not.toBeInTheDocument();
	});
});
