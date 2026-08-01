import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import DashboardTabs from './DashboardTabs.svelte';

describe('DashboardTabs', () => {
	it('uses browser-native navigation so tabs work even if client routing stalls', () => {
		render(DashboardTabs, { props: { current: 'overview' } });

		const overview = screen.getByRole('link', { name: /Overview/i });
		expect(overview).toHaveAttribute('href', '/dashboard');
		expect(overview).toHaveAttribute('data-sveltekit-reload');
		expect(overview).not.toHaveAttribute('data-sveltekit-preload-data');
		expect(overview).not.toHaveAttribute('data-sveltekit-keepfocus');
		expect(screen.getByRole('link', { name: /Demo/i })).toHaveAttribute('href', '/dashboard/demo');
		expect(screen.queryByRole('link', { name: /Studio/i })).not.toBeInTheDocument();
		expect(screen.queryByRole('link', { name: /Analytics/i })).not.toBeInTheDocument();
	});
});
