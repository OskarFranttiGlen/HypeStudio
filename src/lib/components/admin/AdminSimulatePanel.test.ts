import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import AdminSimulatePanel from './AdminSimulatePanel.svelte';

const targets = [
	{
		authUserId: '11111111-1111-4111-8111-111111111111',
		username: 'nick',
		channelId: '42',
		activeSessionId: 'sess-1'
	},
	{
		authUserId: '22222222-2222-4222-8222-222222222222',
		username: 'other',
		channelId: '99',
		activeSessionId: null
	}
];

describe('AdminSimulatePanel', () => {
	beforeEach(() => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue({
				ok: true,
				json: async () => ({ ok: true, score: 40, state: 'active' })
			})
		);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('filters streamers and simulates chat for selected user', async () => {
		const user = userEvent.setup();
		render(AdminSimulatePanel, { props: { targets } });

		await user.type(screen.getByRole('searchbox', { name: 'Streamer' }), 'nick');
		await user.click(screen.getByRole('option', { name: /nick/i }));
		await user.click(screen.getByRole('button', { name: 'Simulate' }));

		expect(fetch).toHaveBeenCalledWith(
			'/api/admin/simulate-chat',
			expect.objectContaining({
				method: 'POST',
				body: JSON.stringify({
					authUserId: '11111111-1111-4111-8111-111111111111',
					content: 'Pog!'
				})
			})
		);
		expect(await screen.findByText(/Hype updated/)).toBeVisible();
	});
});
