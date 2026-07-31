import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import OverviewMonitor from './OverviewMonitor.svelte';

describe('OverviewMonitor', () => {
	it('shows live glance metrics including sentiment feed', () => {
		render(OverviewMonitor, {
			props: {
				timeline: [],
				sentiments: [],
				sessionStartedAt: null
			}
		});

		expect(screen.getByRole('heading', { name: 'Hype status' })).toBeVisible();
		expect(screen.getByRole('img', { name: /pet animation/i })).toBeVisible();
		expect(screen.getByText('No samples yet.')).toBeVisible();
		expect(screen.getByRole('heading', { name: 'Sentiment feed' })).toBeVisible();
		expect(screen.getByText('No chat insights yet this session.')).toBeVisible();
		expect(screen.queryByText('Peak score')).toBeNull();
		expect(screen.queryByText('Uptime')).toBeNull();
		expect(screen.queryByRole('button', { name: /Start session/i })).toBeNull();
	});
});
