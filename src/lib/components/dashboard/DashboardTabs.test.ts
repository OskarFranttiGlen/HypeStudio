import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import DashboardTabs from './DashboardTabs.svelte';

describe('DashboardTabs', () => {
	it('lists tabs with SvelteKit preload and focus hints', () => {
		render(DashboardTabs, { props: { current: 'overview' } });

		const overview = screen.getByRole('link', { name: /Overview/i });
		expect(overview).toHaveAttribute('href', '/dashboard');
		expect(overview).toHaveAttribute('data-sveltekit-preload-data', 'hover');
		expect(overview).toHaveAttribute('data-sveltekit-preload-code', 'hover');
		expect(overview).toHaveAttribute('data-sveltekit-noscroll');
		expect(overview).toHaveAttribute('data-sveltekit-keepfocus');
		expect(screen.getByRole('link', { name: /Analytics/i })).toHaveAttribute(
			'href',
			'/dashboard/analytics'
		);
	});
});
