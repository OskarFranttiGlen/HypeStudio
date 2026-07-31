import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import SettingsObsChecklistCard from './SettingsObsChecklistCard.svelte';

describe('SettingsObsChecklistCard', () => {
	it('renders the OBS setup checklist with four steps', () => {
		render(SettingsObsChecklistCard, { props: { urlCopied: false, hasOverlayUrl: true } });

		expect(screen.getByRole('list', { name: 'OBS setup checklist' })).toBeVisible();
		expect(screen.getAllByRole('listitem')).toHaveLength(4);
		expect(screen.getByText(/Set Browser Source to 800×800/)).toBeVisible();
		expect(screen.getByText(/Refresh cache of current page/i)).toBeVisible();
	});

	it('marks the copy step complete when urlCopied is true', () => {
		render(SettingsObsChecklistCard, { props: { urlCopied: true, hasOverlayUrl: true } });

		const copyStep = screen.getByRole('listitem', { name: /Copy overlay URL/i });
		expect(copyStep).toHaveAttribute('data-complete', 'true');
	});
});
