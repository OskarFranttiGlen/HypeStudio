import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import AnalyticsView from './AnalyticsView.svelte';
import { dashboardMock } from './mock-data';

describe('AnalyticsView', () => {
	it('shows empty states instead of demo mock data when no props', () => {
		render(AnalyticsView);

		expect(screen.getByRole('heading', { name: 'Analytics' })).toBeVisible();
		expect(screen.getByText('Session stats appear once you are live.')).toBeVisible();
		expect(screen.getByText('No hype peaks recorded yet.')).toBeVisible();
		expect(screen.getByText('No timeline samples yet.')).toBeVisible();
		expect(screen.queryByRole('img', { name: 'Hype score chart' })).toBeNull();
		expect(screen.getByText('No chat insights yet this session.')).toBeVisible();
		expect(screen.getByText('Past sessions will show here after you end a stream.')).toBeVisible();
		expect(screen.queryByText('xQc')).toBeNull();
		expect(screen.queryByText('Clip ready')).toBeNull();
	});

	it('renders real session analytics when data is provided', () => {
		render(AnalyticsView, {
			props: {
				timeline: dashboardMock.timeline,
				stats: dashboardMock.stats,
				pastSessions: dashboardMock.pastSessions,
				sentiments: dashboardMock.sentiments
			}
		});

		expect(screen.getByRole('img', { name: 'Hype score chart' })).toBeVisible();
		expect(screen.getByRole('img', { name: 'Chat activity chart' })).toBeVisible();
		expect(screen.getByRole('img', { name: 'Hype score timeline chart' })).toBeVisible();
		expect(screen.getByText('Clip ready')).toBeVisible();
		expect(screen.getByText('Chat erupting after a clutch play in Round 5')).toBeVisible();
	}, 15_000);
});
