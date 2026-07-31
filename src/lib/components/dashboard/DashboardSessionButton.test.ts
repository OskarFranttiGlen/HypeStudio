import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import DashboardSessionButton from './DashboardSessionButton.svelte';

const invalidateMock = vi.fn().mockResolvedValue(undefined);
vi.mock('$app/navigation', () => ({
	invalidate: (key: string) => invalidateMock(key)
}));

describe('DashboardSessionButton', () => {
	let fetchSpy: ReturnType<typeof vi.spyOn>;

	beforeEach(() => {
		invalidateMock.mockClear();
		fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true } as Response);
	});
	afterEach(() => {
		fetchSpy.mockRestore();
	});

	it('starts a session when not live', async () => {
		const user = userEvent.setup();
		render(DashboardSessionButton, { props: { live: false } });

		expect(screen.getByRole('button', { name: 'Start session' })).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Start session' }));

		expect(fetchSpy).toHaveBeenCalledWith('/api/sessions/start', { method: 'POST' });
		expect(invalidateMock).toHaveBeenCalledWith('dashboard:shell');
	});

	it('ends a session when live', async () => {
		const user = userEvent.setup();
		render(DashboardSessionButton, { props: { live: true } });

		await user.click(screen.getByRole('button', { name: 'End session' }));

		expect(fetchSpy).toHaveBeenCalledWith('/api/sessions/end', { method: 'POST' });
	});

	it('does not invalidate when the API responds not ok', async () => {
		fetchSpy.mockResolvedValueOnce({ ok: false } as Response);
		const user = userEvent.setup();
		render(DashboardSessionButton, { props: { live: false } });

		await user.click(screen.getByRole('button', { name: 'Start session' }));

		expect(invalidateMock).not.toHaveBeenCalled();
	});
});
