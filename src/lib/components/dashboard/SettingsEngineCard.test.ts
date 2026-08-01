import { render, screen } from '@testing-library/svelte';
import { beforeEach, describe, expect, it } from 'vitest';
import SettingsEngineCard from './SettingsEngineCard.svelte';
import { createDefaultConfig } from './studio-config';
import { studio } from './studio-store.svelte';

describe('SettingsEngineCard', () => {
	beforeEach(() => {
		studio.config = createDefaultConfig();
	});

	it('shows advanced weights open by default without the score simulator', () => {
		render(SettingsEngineCard);

		expect(screen.queryByRole('heading', { name: /Score simulator/i })).not.toBeInTheDocument();
		expect(screen.getByRole('heading', { name: /Hype engine/i })).toBeInTheDocument();
		const advanced = screen.getByText(/Advanced weight tuning/i).closest('details');
		expect(advanced).toHaveAttribute('open');
		expect(screen.getByLabelText('Moderator')).toBeInTheDocument();
		expect(screen.getByLabelText('VIP')).toBeInTheDocument();
		const modLabel = screen.getByText('Moderator').closest('label');
		expect(modLabel?.querySelector('svg')).toBeTruthy();
		const vipLabel = screen.getByText('VIP').closest('label');
		expect(vipLabel?.querySelector('svg')).toBeTruthy();
	});
});
