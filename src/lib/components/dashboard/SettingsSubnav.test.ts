import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import SettingsSubnavHarness from './SettingsSubnav.harness.svelte';

describe('SettingsSubnav', () => {
	it('orders Engine then Pet before the remaining sections', () => {
		render(SettingsSubnavHarness);
		const labels = screen.getAllByRole('button').map((button) => button.textContent?.trim());
		expect(labels).toEqual(['Engine', 'Pet', 'Overlay', 'Features']);
	});

	it('updates bound section when a tab is clicked', async () => {
		render(SettingsSubnavHarness);

		expect(screen.getByTestId('active-section')).toHaveTextContent('engine');

		await fireEvent.click(screen.getByRole('button', { name: 'Pet' }));

		expect(screen.getByTestId('active-section')).toHaveTextContent('pets');
		expect(screen.getByRole('button', { name: 'Pet' })).toHaveAttribute('aria-current', 'true');
	});
});
