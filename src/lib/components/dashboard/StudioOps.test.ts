import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import StudioOps from './StudioOps.svelte';

describe('StudioOps', () => {
	it('shows clipping workspace with export actions per clip', () => {
		render(StudioOps);

		expect(screen.getByRole('heading', { name: 'Studio' })).toBeVisible();
		expect(screen.getByRole('heading', { name: 'Clip suggestions' })).toBeVisible();
		expect(screen.queryByRole('heading', { name: 'Peak moments' })).toBeNull();
		expect(screen.queryByRole('button', { name: /Start session/i })).toBeNull();
		expect(screen.getAllByRole('button', { name: /for CapCut/i }).length).toBeGreaterThan(0);
		expect(screen.getAllByRole('button', { name: /for Premiere/i }).length).toBeGreaterThan(0);
		expect(screen.getAllByRole('button', { name: /for DaVinci/i }).length).toBeGreaterThan(0);
	});
});
