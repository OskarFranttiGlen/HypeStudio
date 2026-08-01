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
		expect(screen.getByRole('link', { name: /^Demo$/i })).toHaveAttribute(
			'href',
			'/dashboard/demo'
		);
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

	it('places Settings before Demo and Wildcard after Future enhancements', () => {
		render(DashboardTabs, { props: { current: 'overview' } });

		const links = screen.getAllByRole('link').map((link) => link.textContent?.trim() ?? '');
		const overviewIndex = links.findIndex((label) => /^Overview$/i.test(label));
		const settingsIndex = links.findIndex((label) => /^Settings$/i.test(label));
		const demoIndex = links.findIndex((label) => /^Demo$/i.test(label));
		const futureIndex = links.findIndex((label) => /Future enhancements/i.test(label));
		const wildIndex = links.findIndex((label) => /^Wildcard$/i.test(label));
		expect(overviewIndex).toBeGreaterThanOrEqual(0);
		expect(settingsIndex).toBe(overviewIndex + 1);
		expect(demoIndex).toBe(settingsIndex + 1);
		expect(wildIndex).toBe(futureIndex + 1);
	});
});
