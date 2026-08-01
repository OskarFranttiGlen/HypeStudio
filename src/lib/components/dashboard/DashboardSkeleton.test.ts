import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import DashboardSkeleton from './DashboardSkeleton.svelte';

describe('DashboardSkeleton', () => {
	it('exposes busy overview loading state', () => {
		render(DashboardSkeleton, { props: { variant: 'overview' } });
		expect(screen.getByLabelText(/Loading overview/i)).toHaveAttribute('aria-busy', 'true');
	});

	it('exposes busy settings loading state', () => {
		render(DashboardSkeleton, { props: { variant: 'settings' } });
		expect(screen.getByLabelText(/Loading settings/i)).toHaveAttribute('aria-busy', 'true');
	});
});
