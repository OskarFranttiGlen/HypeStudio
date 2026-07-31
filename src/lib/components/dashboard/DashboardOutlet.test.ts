import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import DashboardOutletHarness from './DashboardOutlet.harness.svelte';

describe('DashboardOutlet', () => {
	it('keeps page content mounted (stale-while-revalidate)', () => {
		render(DashboardOutletHarness);
		expect(screen.getByText('Visible content')).toBeInTheDocument();
	});
});
