import { fireEvent, render, screen } from '@testing-library/svelte';
import { beforeEach, describe, expect, it } from 'vitest';
import SettingsPetsCard from './SettingsPetsCard.svelte';
import { createDefaultConfig } from './studio-config';
import { studio } from './studio-store.svelte';

describe('SettingsPetsCard', () => {
	beforeEach(() => {
		studio.config = createDefaultConfig();
		studio.levelErrors = [];
		studio.sessionVibe = 'hyped';
	});

	it('shows a plays-from-score control for each pet state', () => {
		render(SettingsPetsCard);

		expect(screen.getByLabelText('Idle plays from score')).toBeDisabled();
		expect(screen.getByLabelText('Idle plays from score')).toHaveAttribute('aria-valuenow', '0');
		expect(screen.getByLabelText('Active plays from score')).toHaveAttribute('aria-valuenow', '15');
		expect(screen.getByLabelText('Hyped plays from score')).toHaveAttribute('aria-valuenow', '60');
		expect(screen.getByLabelText('Wildcard plays from score')).toHaveAttribute(
			'aria-valuenow',
			'180'
		);
	});

	it('shows chat vibe toggles for each pet state', () => {
		render(SettingsPetsCard);

		const hypedGroup = screen.getByRole('group', { name: 'Hyped chat vibe tags' });
		const feralGroup = screen.getByRole('group', { name: 'Wildcard chat vibe tags' });
		expect(hypedGroup).toBeVisible();
		expect(hypedGroup.querySelector('button[aria-pressed="true"]')?.textContent?.trim()).toBe(
			'hyped'
		);
		expect(feralGroup.querySelectorAll('button[aria-pressed="true"]')).toHaveLength(2);
	});

	it('updates the hyped threshold when score input changes', async () => {
		render(SettingsPetsCard);

		await fireEvent.input(screen.getByLabelText('Hyped plays from score'), {
			target: { value: '90' }
		});

		expect(studio.config.levels.hyped.minScore).toBe(90);
		expect(studio.levelErrors).toEqual([]);
	});

	it('toggles vibe tags off on the owning pet card', async () => {
		render(SettingsPetsCard);

		const activeGroup = screen.getByRole('group', { name: 'Active chat vibe tags' });
		const positiveChip = activeGroup.querySelector(
			'button[aria-pressed="true"]'
		) as HTMLButtonElement;
		expect(positiveChip.textContent?.trim()).toBe('positive');

		await fireEvent.click(positiveChip);

		expect(studio.config.levels.active.vibes).not.toContain('positive');
	});

	it('rejects duplicate vibe assignment across pets', async () => {
		render(SettingsPetsCard);

		const activeGroup = screen.getByRole('group', { name: 'Active chat vibe tags' });
		await fireEvent.click(
			Array.from(activeGroup.querySelectorAll('button')).find(
				(btn) => btn.textContent?.trim() === 'hyped'
			)!
		);

		expect(studio.config.levels.active.vibes).not.toContain('hyped');
		expect(studio.config.levels.hyped.vibes).toContain('hyped');
		expect(studio.levelErrors.length).toBeGreaterThan(0);
		expect(screen.getByRole('list')).toBeVisible();
	});

	it('rejects out-of-order thresholds and keeps the previous value', async () => {
		render(SettingsPetsCard);

		await fireEvent.input(screen.getByLabelText('Wildcard plays from score'), {
			target: { value: '10' }
		});

		expect(studio.config.levels.feral.minScore).toBe(180);
		expect(studio.levelErrors.length).toBeGreaterThan(0);
		expect(screen.getByRole('list')).toBeVisible();
	});
});
