import { render, screen } from '@testing-library/svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { preloadCode, preloadData } from '$app/navigation';
import DashboardTabs from './DashboardTabs.svelte';

vi.mock('$app/navigation', () => ({
	preloadCode: vi.fn(() => Promise.resolve()),
	preloadData: vi.fn(() => Promise.resolve({ type: 'loaded', status: 200, data: {} }))
}));

describe('DashboardTabs', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('lists tabs with keepfocus/noscroll', () => {
		render(DashboardTabs, { props: { current: 'overview' } });

		const overview = screen.getByRole('link', { name: /Overview/i });
		expect(overview).toHaveAttribute('href', '/dashboard');
		expect(overview).toHaveAttribute('data-sveltekit-noscroll');
		expect(overview).toHaveAttribute('data-sveltekit-keepfocus');
		expect(screen.getByRole('link', { name: /Analytics/i })).toHaveAttribute(
			'href',
			'/dashboard/analytics'
		);
	});

	it('warms route code in the background on mount', async () => {
		render(DashboardTabs, { props: { current: 'overview' } });
		await vi.waitFor(() => {
			expect(preloadCode).toHaveBeenCalled();
		});
	});

	it('preloads hovered tab data on pointerdown', async () => {
		render(DashboardTabs, { props: { current: 'overview' } });
		const analytics = screen.getByRole('link', { name: /Analytics/i });
		analytics.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 }));
		await vi.waitFor(() => {
			expect(preloadData).toHaveBeenCalledWith('/dashboard/analytics');
		});
	});
});
