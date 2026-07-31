import { render, screen } from '@testing-library/svelte';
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
					json: async () => ({ ok: true, score: 70, state: 'hyped' })
				};
			})
		);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('loads streamers via admin API and simulates hype state', async () => {
		const user = userEvent.setup();
		render(AdminSimulatePanel, { props: { targets: [] } });

		expect(await screen.findByRole('listbox', { name: 'Streamer' })).toBeVisible();
		await user.selectOptions(screen.getByRole('listbox', { name: 'Streamer' }), [
			'0f7861b0-0f83-4ff0-b4d7-39dcc6d755c9'
		]);
		await user.selectOptions(screen.getByLabelText('Chat vibe'), 'feral');
		await user.click(screen.getByRole('button', { name: 'Simulate' }));

		expect(fetch).toHaveBeenCalledWith('/api/admin/targets');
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
