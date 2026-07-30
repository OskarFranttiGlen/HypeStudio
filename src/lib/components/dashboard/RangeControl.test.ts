import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import RangeControl from './RangeControl.svelte';

describe('RangeControl', () => {
	it('renders a slider with live value readout', () => {
		render(RangeControl, {
			id: 'test-range',
			label: 'Hype sensitivity',
			value: 60,
			min: 0,
			max: 300
		});

		expect(screen.getByLabelText('Hype sensitivity')).toHaveAttribute('aria-valuenow', '60');
		expect(screen.getByText('60')).toBeVisible();
	});

	it('calls onchange when dragged', async () => {
		const onchange = vi.fn();
		render(RangeControl, {
			id: 'test-range',
			label: 'Scale',
			value: 50,
			min: 0,
			max: 100,
			onchange
		});

		await fireEvent.input(screen.getByLabelText('Scale'), { target: { value: '80' } });
		expect(onchange).toHaveBeenCalledWith(80);
	});
});
