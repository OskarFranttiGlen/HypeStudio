import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import SettingsPetsCard from './SettingsPetsCard.svelte';
import { createDefaultConfig } from './studio-config';
import { studio } from './studio-store.svelte';

describe('SettingsPetsCard pet reactions', () => {
	beforeEach(() => {
		studio.config = createDefaultConfig();
		studio.levelErrors = [];
	});

	it('renders the Pet reactions section with an Add reaction button', () => {
		render(SettingsPetsCard);

		expect(screen.getByRole('heading', { name: /Pet reactions/i })).toBeInTheDocument();
		expect(screen.getByRole('button', { name: /\+ Add reaction/i })).toBeInTheDocument();
		expect(screen.getByText(/Preview only/i)).toBeInTheDocument();
	});

	it('opens a form and adds a reaction when Add is clicked', async () => {
		const user = userEvent.setup();
		render(SettingsPetsCard);

		await user.click(screen.getByRole('button', { name: /\+ Add reaction/i }));
		expect(screen.getByRole('heading', { name: /Add pet reaction/i })).toBeInTheDocument();

		await user.type(screen.getByLabelText('Reaction name'), 'Gift sub');
		await user.click(screen.getByRole('button', { name: /Add reaction/i }));

		expect(studio.config.reactions).toHaveLength(1);
		const reaction = studio.config.reactions[0];
		expect(reaction?.label).toBe('Gift sub');
		expect(reaction?.trigger).toBe('gift_sub');
		expect(screen.getByRole('button', { name: /Remove Gift sub reaction/i })).toBeInTheDocument();
	});

	it('removes a reaction via the Remove button', async () => {
		const user = userEvent.setup();
		render(SettingsPetsCard);

		await user.click(screen.getByRole('button', { name: /\+ Add reaction/i }));
		await user.type(screen.getByLabelText('Reaction name'), 'Donation');
		await user.click(screen.getByRole('button', { name: /Add reaction/i }));
		expect(studio.config.reactions).toHaveLength(1);

		await user.click(screen.getByRole('button', { name: /Remove Donation reaction/i }));
		expect(studio.config.reactions).toHaveLength(0);
	});

	it('rejects duplicate reaction labels', async () => {
		const user = userEvent.setup();
		render(SettingsPetsCard);

		for (const name of ['Gift sub', 'Gift sub']) {
			await user.click(screen.getByRole('button', { name: /\+ Add reaction/i }));
			await user.type(screen.getByLabelText('Reaction name'), name);
			await user.click(screen.getByRole('button', { name: /Add reaction/i }));
		}

		expect(studio.config.reactions).toHaveLength(1);
		expect(screen.getAllByText(/already exists/i).length).toBeGreaterThan(0);
	});
});
