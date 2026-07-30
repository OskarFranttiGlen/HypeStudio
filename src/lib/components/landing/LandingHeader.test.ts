import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import LandingHeader from './LandingHeader.svelte';

describe('LandingHeader', () => {
	it('shows sign in button when logged out', () => {
		render(LandingHeader, {
			props: {
				isSignedIn: false,
				callbackUrl: 'http://localhost:5173/auth/callback'
			}
		});

		expect(screen.getByRole('button', { name: 'Sign in' })).toBeVisible();
	});

	it('shows dashboard link when signed in', () => {
		render(LandingHeader, {
			props: {
				isSignedIn: true,
				callbackUrl: 'http://localhost:5173/auth/callback'
			}
		});

		expect(screen.getByRole('link', { name: 'Dashboard' })).toBeVisible();
	});
});
