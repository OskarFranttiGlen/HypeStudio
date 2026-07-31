import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import CollectEmailForm from './CollectEmailForm.svelte';

describe('CollectEmailForm', () => {
	it('shows email form with submit button', () => {
		render(CollectEmailForm, { props: { next: '/dashboard' } });

		expect(screen.getByRole('heading', { name: /One more step/i })).toBeVisible();
		expect(screen.getByLabelText(/Email/i)).toBeVisible();
		expect(screen.getByRole('button', { name: /Send confirmation link/i })).toBeVisible();
	});

	it('shows inbox message after confirmation sent', () => {
		render(CollectEmailForm, {
			props: {
				next: '/dashboard',
				form: { ok: true, error: null, sent: true }
			}
		});

		expect(screen.getByRole('heading', { name: /Check your inbox/i })).toBeVisible();
		expect(screen.getByRole('link', { name: /Continue to dashboard/i })).toHaveAttribute(
			'href',
			'/dashboard'
		);
	});

	it('shows validation error from server', () => {
		render(CollectEmailForm, {
			props: {
				next: '/dashboard',
				form: { ok: false, error: 'Enter a valid email address.', sent: false }
			}
		});

		expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid email address.');
	});

	it('submits email via form action', async () => {
		const user = userEvent.setup();
		render(CollectEmailForm, { props: { next: '/dashboard' } });

		await user.type(screen.getByLabelText(/Email/i), 'streamer@example.com');
		await user.click(screen.getByRole('button', { name: /Send confirmation link/i }));

		expect(screen.getByLabelText(/Email/i)).toHaveValue('streamer@example.com');
	});
});
