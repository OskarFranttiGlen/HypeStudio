import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import OverlayHypeBar from './OverlayHypeBar.svelte';

const THRESHOLDS = { t1: 15, t2: 60, t3: 180 };

describe('OverlayHypeBar', () => {
	it('renders a segmented meter with status text', () => {
		const { container } = render(OverlayHypeBar, {
			props: { state: 'hyped', score: 90, thresholds: THRESHOLDS }
		});

		const meter = screen.getByRole('meter', { name: 'Hype level' });
		expect(meter).toHaveAttribute('aria-valuenow', '50');
		expect(container.querySelectorAll('[data-filled="true"]')).toHaveLength(5);
		expect(screen.getByText('HYPED')).toBeVisible();
	});

	it('fills all segments and glows at feral', () => {
		const { container } = render(OverlayHypeBar, {
			props: { state: 'feral', score: 250, thresholds: THRESHOLDS }
		});

		expect(screen.getByRole('meter', { name: 'Hype level' })).toHaveAttribute(
			'aria-valuenow',
			'100'
		);
		expect(container.querySelectorAll('[data-filled="true"]')).toHaveLength(10);
		expect(screen.getByText('WILDCARD')).toBeVisible();
	});

	it('shows an empty bar at idle', () => {
		const { container } = render(OverlayHypeBar, {
			props: { state: 'idle', score: 0, thresholds: THRESHOLDS }
		});

		expect(screen.getByRole('meter', { name: 'Hype level' })).toHaveAttribute('aria-valuenow', '0');
		expect(container.querySelectorAll('[data-filled="true"]')).toHaveLength(0);
	});

	it('updates fractional segment fill when score drifts inside a state', () => {
		const { container, rerender } = render(OverlayHypeBar, {
			props: { state: 'active', score: 18, thresholds: THRESHOLDS }
		});
		const firstSeg = container.querySelector('.hype-bar__seg') as HTMLElement;
		expect(firstSeg.style.getPropertyValue('--seg-fill')).toBe('1');

		rerender({ state: 'active', score: 22, thresholds: THRESHOLDS });
		const meter = screen.getByRole('meter', { name: 'Hype level' });
		expect(Number(meter.getAttribute('aria-valuenow'))).toBe(12);
		const secondSeg = container.querySelectorAll('.hype-bar__seg')[1] as HTMLElement;
		expect(Number(secondSeg.style.getPropertyValue('--seg-fill'))).toBeGreaterThan(0);
	});
});
