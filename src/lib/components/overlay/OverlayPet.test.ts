import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import {
	createDefaultPet,
	HYPE_STATES,
	type HypeState,
	type PetSlot
} from '../dashboard/studio-config';
import OverlayPet from './OverlayPet.svelte';

const PETS = Object.fromEntries(HYPE_STATES.map((s) => [s, createDefaultPet(s)])) as Record<
	HypeState,
	PetSlot
>;

const BASE_PROPS = {
	state: 'idle' as const,
	pets: PETS,
	pos: 'br' as const,
	scale: 1,
	opacity: 1
};

describe('OverlayPet', () => {
	it('renders the pet image without a hype bar by default', () => {
		const { container } = render(OverlayPet, { props: BASE_PROPS });

		expect(screen.getByLabelText('Hype pet idle')).toBeInTheDocument();
		expect(container.querySelectorAll('img')).toHaveLength(1);
		expect(screen.queryByRole('meter')).not.toBeInTheDocument();
	});

	it('renders the 8-bit hype bar when enabled', () => {
		render(OverlayPet, {
			props: {
				...BASE_PROPS,
				showHypeBar: true,
				hypeScore: 90,
				hypeThresholds: { t1: 15, t2: 60, t3: 180 }
			}
		});

		expect(screen.getByRole('meter', { name: 'Hype level' })).toHaveAttribute(
			'aria-valuenow',
			'50'
		);
		expect(screen.getByText('IDLE')).toBeVisible();
		expect(screen.getByLabelText('Why this state: warming up')).toBeVisible();
	});

	it('shows a spike toast when hype tier increases', async () => {
		const { rerender } = render(OverlayPet, {
			props: {
				...BASE_PROPS,
				showHypeBar: true,
				hypeScore: 20,
				hypeThresholds: { t1: 15, t2: 60, t3: 180 }
			}
		});

		expect(screen.queryByRole('status')).not.toBeInTheDocument();

		await rerender({
			...BASE_PROPS,
			state: 'active',
			showHypeBar: true,
			hypeScore: 20,
			hypeThresholds: { t1: 15, t2: 60, t3: 180 }
		});

		expect(screen.getByRole('status')).toHaveTextContent('HYPE SPIKE');
	});

	it('crossfades to the incoming state', async () => {
		const { container, rerender } = render(OverlayPet, { props: BASE_PROPS });

		await rerender({ ...BASE_PROPS, state: 'hyped' });
		expect(container.querySelector('[data-state]')).toHaveAttribute('data-state', 'hyped');

		await new Promise((resolve) => setTimeout(resolve, 600));
		expect(container.querySelectorAll('img')).toHaveLength(1);
	});

	it('does not crossfade on first paint when initial state is non-idle', () => {
		const { container } = render(OverlayPet, {
			props: { ...BASE_PROPS, state: 'hyped' }
		});

		expect(container.querySelector('[data-state]')).toHaveAttribute('data-state', 'hyped');
		expect(container.querySelectorAll('img')).toHaveLength(1);
	});
});
