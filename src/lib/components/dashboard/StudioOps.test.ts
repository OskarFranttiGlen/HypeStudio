import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import StudioOps from './StudioOps.svelte';
import { dashboardMock } from './mock-data';

describe('StudioOps', () => {
	it('shows empty state when no clips are available', () => {
		render(StudioOps);

		expect(screen.getByRole('heading', { name: 'Studio' })).toBeVisible();
		expect(screen.getByText(/No clip spikes yet this session/i)).toBeVisible();
		expect(screen.queryByRole('button', { name: /for CapCut/i })).toBeNull();
	});

	it('shows clipping workspace with export actions when clips exist', () => {
		render(StudioOps, { props: { clips: dashboardMock.clips } });

		expect(screen.getByRole('heading', { name: 'Clip suggestions' })).toBeVisible();
		expect(screen.getAllByRole('button', { name: /for CapCut/i }).length).toBeGreaterThan(0);
	});
});
