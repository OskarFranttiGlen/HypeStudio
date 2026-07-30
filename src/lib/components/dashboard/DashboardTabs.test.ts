import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import DashboardTabs from './DashboardTabs.svelte';

describe('DashboardTabs', () => {
	it('lists overview, studio, analytics, settings, and profile', () => {
		render(DashboardTabs, { props: { current: 'overview' } });

		expect(screen.getByRole('link', { name: /Overview/i })).toHaveAttribute('href', '/dashboard');
		expect(screen.getByRole('link', { name: /Studio/i })).toHaveAttribute(
			'href',
			'/dashboard/studio'
		);
		expect(screen.getByRole('link', { name: /Analytics/i })).toHaveAttribute(
			'href',
			'/dashboard/analytics'
		);
		expect(screen.getByRole('link', { name: /Settings/i })).toHaveAttribute(
			'href',
			'/dashboard/settings'
		);
		expect(screen.getByRole('link', { name: /Profile/i })).toHaveAttribute(
			'href',
			'/dashboard/profile'
		);
	});
});
