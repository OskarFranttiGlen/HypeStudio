import { render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';

vi.mock('$env/dynamic/public', () => ({
	env: { PUBLIC_APP_URL: 'http://localhost:5173' }
}));

import SettingsObsPanelsCard from './SettingsObsPanelsCard.svelte';

describe('SettingsObsPanelsCard', () => {
	it('lists copyable OBS URLs for each Overview panel', () => {
		render(SettingsObsPanelsCard, {
			props: { overlayUserId: '00000000-0000-4000-8000-000000000001' }
		});

		expect(screen.getByRole('heading', { name: /OBS panel URLs/i })).toBeInTheDocument();
		expect(screen.getByRole('textbox', { name: 'Hype status URL' })).toHaveValue(
			'http://localhost:5173/overlay/00000000-0000-4000-8000-000000000001/panel/hype'
		);
		expect(
			screen.queryByRole('textbox', { name: 'Audience sentiment URL' })
		).not.toBeInTheDocument();
		expect(screen.getByRole('textbox', { name: 'Suggested action URL' })).toBeInTheDocument();
		expect(screen.getByRole('textbox', { name: 'Exclusive drop URL' })).toBeInTheDocument();
		expect(screen.getByRole('button', { name: /Copy Hype status URL/i })).toBeInTheDocument();
	});
});
