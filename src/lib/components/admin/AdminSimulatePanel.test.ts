import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import AdminSimulatePanel from './AdminSimulatePanel.svelte';

const targets = [
	{
		authUserId: '0f7861b0-0f83-4ff0-b4d7-39dcc6d755c9',
		username: 'OskarFranttiGlen',
		channelId: '12345',
		activeSessionId: null
	}
];

describe('AdminSimulatePanel', () => {
	beforeEach(() => {
		vi.stubGlobal(
			'fetch',
			vi.fn(async (input: RequestInfo) => {
				const url = String(input);
				if (url.includes('/api/admin/targets')) {
					return {
						ok: true,
						json: async () => ({ targets })
					};
				}
				return {
					ok: true,
					json: async () => ({ ok: true, score: 160, state: 'feral' })
				};
			})
		);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('loads streamers and simulates hype via state chips like the dashboard scrubber', async () => {
		const user = userEvent.setup();
		render(AdminSimulatePanel, { props: { targets: [] } });

		expect(await screen.findByRole('listbox', { name: 'Streamer' })).toBeVisible();
		await user.selectOptions(screen.getByRole('listbox', { name: 'Streamer' }), [
			'0f7861b0-0f83-4ff0-b4d7-39dcc6d755c9'
		]);

		expect(screen.getByRole('group', { name: /Hype state/i })).toBeVisible();
		await user.click(screen.getByRole('button', { name: /^Feral$/i }));

		await waitFor(() => {
			expect(fetch).toHaveBeenCalledWith(
				'/api/admin/simulate-hype',
				expect.objectContaining({
					method: 'POST',
					body: JSON.stringify({
						authUserId: '0f7861b0-0f83-4ff0-b4d7-39dcc6d755c9',
						state: 'feral'
					})
				})
			);
		});
		expect(await screen.findByText(/Pet set to feral/i)).toBeVisible();
	});

	it('shows dashboard-style preview cards for the simulated state', async () => {
		const user = userEvent.setup();
		render(AdminSimulatePanel, { props: { targets } });

		await screen.findByRole('listbox', { name: 'Streamer' });
		await user.click(screen.getByRole('button', { name: /^Feral$/i }));

		expect(await screen.findByRole('region', { name: /Dashboard preview/i })).toBeVisible();
		expect(await screen.findByRole('heading', { name: 'Hype status' })).toBeVisible();
		expect(await screen.findByText(/Clip the chaos/i)).toBeVisible();
		expect(await screen.findByText(/Feral exclusive badge drop/i)).toBeVisible();
		expect(await screen.findByRole('heading', { name: /Simulated chat/i })).toBeVisible();
	});
});
