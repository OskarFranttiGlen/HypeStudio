import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import AnalyticsView from './AnalyticsView.svelte';

describe('AnalyticsView', () => {
	it('shows cross-session stats, peaks, chart, and session history', () => {
		render(AnalyticsView);

		expect(screen.getByRole('heading', { name: 'Analytics' })).toBeVisible();
		expect(screen.getByRole('heading', { name: 'Peak moments' })).toBeVisible();
		expect(screen.getByRole('heading', { name: 'Past sessions' })).toBeVisible();
		expect(screen.getByRole('group', { name: 'Hype score chart' })).toBeVisible();
		expect(screen.getByText('Clip ready')).toBeVisible();
	});
});
