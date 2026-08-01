import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import OverviewMonitor from './OverviewMonitor.svelte';

describe('OverviewMonitor', () => {
	it('shows live glance metrics without AI companion', () => {
		render(OverviewMonitor);

		expect(screen.getByRole('heading', { name: 'Hype status' })).toBeVisible();
		expect(screen.getByRole('img', { name: /pet animation/i })).toBeVisible();
		expect(screen.getByRole('heading', { name: /Audience sentiment/i })).toBeVisible();
		expect(screen.getByRole('region', { name: /Hype pulse metrics/i })).toBeVisible();
		expect(screen.getByRole('group', { name: /Preview hype state/i })).toBeVisible();
		expect(screen.queryByRole('heading', { name: /AI companion/i })).toBeNull();
		expect(screen.queryByRole('heading', { name: /Hype score/i })).toBeNull();
		expect(screen.queryByText('Peak score')).toBeNull();
		expect(screen.queryByText('Uptime')).toBeNull();
		expect(screen.queryByRole('button', { name: /Start session/i })).toBeNull();
	});
});
