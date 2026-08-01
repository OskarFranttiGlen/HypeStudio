import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import HypeBridgeView from './HypeBridgeView.svelte';

describe('HypeBridgeView', () => {
	it('pitches Wildcard with idea pillars and collab proof at the end', () => {
		render(HypeBridgeView);

		expect(screen.queryByRole('heading', { name: /Hype that leaves the screen/i })).toBeNull();
		expect(screen.queryByText(/60-second pitch/i)).toBeNull();
		expect(screen.getByRole('heading', { name: /Color-reactive lights/i })).toBeInTheDocument();
		expect(screen.getByLabelText(/Lights and pet demo/i)).toBeInTheDocument();
		expect(screen.getByLabelText(/Streamer reacting to smart lights/i)).toBeInTheDocument();
		expect(screen.getByRole('heading', { name: /Google Home/i })).toBeInTheDocument();
		expect(screen.getByRole('heading', { name: /^Alexa$/i })).toBeInTheDocument();
		expect(
			screen.getByRole('img', { name: /Color smart bulbs and phone lighting app/i })
		).toBeInTheDocument();
		expect(screen.getByRole('img', { name: /Google Home Mini/i })).toBeInTheDocument();
		expect(screen.getByRole('img', { name: /spherical smart speaker/i })).toBeInTheDocument();
		expect(screen.getByRole('heading', { name: /Streamer room reacts/i })).toBeInTheDocument();
		expect(screen.getByRole('heading', { name: /Viewers opt in/i })).toBeInTheDocument();
		expect(screen.getByRole('heading', { name: /Same hype signal/i })).toBeInTheDocument();
		expect(screen.getByRole('heading', { name: /Proof of collaboration/i })).toBeInTheDocument();
		expect(screen.getByText(/Slack history since last week/i)).toBeInTheDocument();
		expect(document.querySelector('video.bridge-collab-video')).toHaveAttribute(
			'src',
			'/dashboard/wildcard-slack-collab.mov'
		);
		expect(screen.queryByRole('button', { name: /Simulate feral flash/i })).not.toBeInTheDocument();
		expect(screen.queryByRole('heading', { name: /Demo devices/i })).not.toBeInTheDocument();
	});
});
