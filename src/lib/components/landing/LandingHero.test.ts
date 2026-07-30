import { render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import LandingHero from './LandingHero.svelte';

describe('LandingHero', () => {
	it('shows stream mockup with pet overlay and sign-in CTA', () => {
		vi.useFakeTimers();
		render(LandingHero, {
			props: {
				session: null,
				user: null,
				callbackUrl: 'http://localhost:5173/auth/callback',
				form: null
			}
		});

		expect(screen.getByLabelText('Example KICK stream with Hype pet overlay')).toBeVisible();
		expect(screen.getByLabelText('Sample chat')).toBeVisible();
		expect(screen.getByRole('button', { name: /Sign in with Kick/i })).toBeVisible();
		expect(screen.getByRole('heading', { name: /Your chat has a pet now/i })).toBeVisible();
		vi.useRealTimers();
	});

	it('shows dashboard link when auth bypass is enabled', () => {
		render(LandingHero, {
			props: {
				session: null,
				user: null,
				callbackUrl: 'http://localhost:5173/auth/callback',
				form: null,
				authBypass: true
			}
		});

		expect(screen.getByRole('link', { name: /Go to dashboard/i })).toBeVisible();
		expect(screen.queryByRole('button', { name: /Sign in with Kick/i })).toBeNull();
	});
});
