import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import OverviewMonitor from './OverviewMonitor.svelte';

describe('OverviewMonitor', () => {
	it('shows only essential glance metrics', () => {
		render(OverviewMonitor);

		expect(screen.getByRole('heading', { name: 'Hype status' })).toBeVisible();
		expect(screen.getByRole('img', { name: /pet animation/i })).toBeVisible();
		expect(screen.getByRole('group', { name: 'Hype score chart' })).toBeVisible();
		expect(screen.queryByRole('heading', { name: 'Sentiment feed' })).toBeNull();
		expect(screen.queryByText('Peak score')).toBeNull();
		expect(screen.queryByText('Uptime')).toBeNull();
		expect(screen.queryByRole('button', { name: /Start session/i })).toBeNull();
	});
});
