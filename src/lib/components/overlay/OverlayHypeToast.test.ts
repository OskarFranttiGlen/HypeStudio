import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import OverlayHypeToast from './OverlayHypeToast.svelte';

describe('OverlayHypeToast', () => {
	it('shows retro status text for stream captions', () => {
		render(OverlayHypeToast, { props: { text: 'HYPE SPIKE' } });

		expect(screen.getByRole('status')).toHaveTextContent('HYPE SPIKE');
	});
});
