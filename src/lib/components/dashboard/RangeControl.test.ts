import { Sword } from '@lucide/svelte';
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

	it('applies a custom accent color for Kick role sliders', () => {
		const { container } = render(RangeControl, {
			id: 'mod-weight',
			label: 'Moderator',
			value: 3,
			accent: '#00e701'
		});
		const root = container.querySelector('.range-control') as HTMLElement;
		expect(root.style.getPropertyValue('--range-accent')).toBe('#00e701');
	});

	it('renders an optional icon beside the label', () => {
		const { container } = render(RangeControl, {
			id: 'mod-weight',
			label: 'Moderator',
			value: 3,
			Icon: Sword
		});
		expect(container.querySelector('.range-control-icon svg')).toBeTruthy();
	});
});
