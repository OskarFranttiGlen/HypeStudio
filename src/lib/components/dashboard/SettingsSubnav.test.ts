import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import SettingsSubnavHarness from './SettingsSubnav.harness.svelte';

describe('SettingsSubnav', () => {
	it('updates bound section when a tab is clicked', async () => {
		render(SettingsSubnavHarness);

		expect(screen.getByTestId('active-section')).toHaveTextContent('pets');

		await fireEvent.click(screen.getByRole('button', { name: 'Engine' }));

		expect(screen.getByTestId('active-section')).toHaveTextContent('engine');
		expect(screen.getByRole('button', { name: 'Engine' })).toHaveAttribute('aria-current', 'true');
	});
});
