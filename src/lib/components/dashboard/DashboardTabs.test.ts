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
		expect(screen.getByRole('link', { name: /Future enhancements/i })).toHaveAttribute(
			'href',
			'/dashboard/future'
		);
		expect(screen.getByRole('link', { name: /^Wildcard$/i })).toHaveAttribute(
			'href',
			'/dashboard/bridge'
		);
		expect(screen.queryByRole('link', { name: /^Bridge$/i })).not.toBeInTheDocument();
		expect(screen.queryByRole('link', { name: /Studio/i })).not.toBeInTheDocument();
		expect(screen.queryByRole('link', { name: /Analytics/i })).not.toBeInTheDocument();
	});

	it('places Wildcard after Future enhancements', () => {
		render(DashboardTabs, { props: { current: 'overview' } });

		const links = screen.getAllByRole('link').map((link) => link.textContent?.trim() ?? '');
		const futureIndex = links.findIndex((label) => /Future enhancements/i.test(label));
		const wildIndex = links.findIndex((label) => /^Wildcard$/i.test(label));
		expect(futureIndex).toBeGreaterThanOrEqual(0);
		expect(wildIndex).toBe(futureIndex + 1);
	});
});
