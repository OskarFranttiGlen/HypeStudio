import { render, screen } from '@testing-library/svelte';
import { beforeEach, describe, expect, it } from 'vitest';
import { createDefaultConfig } from './studio-config';
import { studio } from './studio-store.svelte';
import WildcardLightDemo from './WildcardLightDemo.svelte';

describe('WildcardLightDemo', () => {
	beforeEach(() => {
		studio.config = createDefaultConfig();
	});

	it('embeds the lights demo with the real overlay pet', () => {
		render(WildcardLightDemo);

		expect(screen.getByLabelText(/Lights and pet demo/i)).toBeInTheDocument();
		expect(screen.queryByRole('heading', { name: /Lights meet the pet/i })).not.toBeInTheDocument();
		expect(screen.getByLabelText(/Streamer reacting to smart lights/i)).toBeInTheDocument();
		expect(document.querySelector('video.wildcard-demo-video')).toHaveAttribute(
			'src',
			'/dashboard/wildcard/streamer-scared-lights.mp4'
		);
		expect(screen.getByLabelText(/Hype pet idle/i)).toBeInTheDocument();
		expect(screen.queryByText(/^PIP$/i)).not.toBeInTheDocument();
	});

	it('unmounts cleanly without a started animation frame', () => {
		const { unmount } = render(WildcardLightDemo);
		expect(() => unmount()).not.toThrow();
	});
});
