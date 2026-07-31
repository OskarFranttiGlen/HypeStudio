import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import OverlayStateChip from './OverlayStateChip.svelte';

describe('OverlayStateChip', () => {
	it('renders the why-this-state reason', () => {
		render(OverlayStateChip, { props: { reason: 'chat heating up' } });

		expect(screen.getByLabelText('Why this state: chat heating up')).toHaveTextContent(
			'chat heating up'
		);
	});
});
