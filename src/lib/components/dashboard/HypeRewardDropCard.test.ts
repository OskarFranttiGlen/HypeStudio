import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import HypeRewardDropCard from './HypeRewardDropCard.svelte';
import { DEFAULT_REWARD_DROPS } from './hype-reward-drop';

describe('HypeRewardDropCard', () => {
	it('shows locked copy before Hyped without a code placeholder box', () => {
		render(HypeRewardDropCard, { props: { hypeState: 'idle' } });

		expect(screen.getByText(/Exclusive drop/i)).toBeInTheDocument();
		expect(screen.getByRole('heading', { name: /Unlocks at Hyped/i })).toBeInTheDocument();
		expect(screen.queryByLabelText(/Drop locked/i)).not.toBeInTheDocument();
		expect(screen.queryByText('••••••••')).not.toBeInTheDocument();
		expect(screen.getByLabelText(/Drop winners/i)).toBeInTheDocument();
		expect(screen.getByText(/Waiting for Hyped/i)).toBeInTheDocument();
		expect(screen.queryByText(DEFAULT_REWARD_DROPS.hyped.code)).not.toBeInTheDocument();
	});

	it('shows live exclusive code and recipients at Hyped', () => {
		render(HypeRewardDropCard, { props: { hypeState: 'hyped' } });

		expect(screen.getByRole('heading', { name: /Exclusive emote pack drop/i })).toBeInTheDocument();
		expect(screen.getByLabelText(/Drop code/i)).toHaveTextContent(DEFAULT_REWARD_DROPS.hyped.code);
		expect(screen.getByText(DEFAULT_REWARD_DROPS.hyped.code)).toBeVisible();
		expect(screen.getByLabelText(/Drop winners/i)).toBeInTheDocument();
		expect(screen.getByText(/Winners/i)).toBeVisible();
		expect(screen.queryByText(/Waiting for Hyped/i)).not.toBeInTheDocument();
	});

	it('shows the Feral drop at peak', () => {
		render(HypeRewardDropCard, { props: { hypeState: 'feral' } });

		expect(
			screen.getByRole('heading', { name: /Feral exclusive badge drop/i })
		).toBeInTheDocument();
		expect(screen.getByText(DEFAULT_REWARD_DROPS.feral.code)).toBeInTheDocument();
	});
});
