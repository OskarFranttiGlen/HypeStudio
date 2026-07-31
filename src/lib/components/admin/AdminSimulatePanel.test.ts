import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import AdminSimulatePanel from './AdminSimulatePanel.svelte';

const targets = [
	{
		authUserId: '0f7861b0-0f83-4ff0-b4d7-39dcc6d755c9',
		username: 'Nick (overlay)',
		channelId: 'hackathon-nick',
		activeSessionId: null
	},
	{
		authUserId: '11111111-1111-4111-8111-111111111111',
		username: 'Demo streamer A',
		channelId: 'hackathon-a',
		activeSessionId: 'sess-1'
	}
];

describe('AdminSimulatePanel', () => {
	beforeEach(() => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue({
				ok: true,
				json: async () => ({ ok: true, score: 70, state: 'hyped' })
			})
		);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('pre-populates streamers and simulates hype state', async () => {
		const user = userEvent.setup();
		render(AdminSimulatePanel, { props: { targets } });

		expect(screen.getByRole('option', { name: /Nick \(overlay\)/i })).toBeVisible();
		await user.click(screen.getByRole('option', { name: /Nick \(overlay\)/i }));
		await user.selectOptions(screen.getByLabelText('Chat vibe'), 'feral');
		await user.click(screen.getByRole('button', { name: 'Simulate' }));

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
		expect(await screen.findByText(/Pet set to hyped/)).toBeVisible();
	});
});
