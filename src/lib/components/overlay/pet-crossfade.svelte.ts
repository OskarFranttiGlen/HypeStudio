import { untrack } from 'svelte';
import type { HypeState } from '$lib/components/dashboard/studio-config';
import { crossfadeMix } from '$lib/components/overlay/overlay-pet-transition';

/** Crossfades the displayed pet toward the target state whenever it changes. */
export function createPetCrossfade(targetState: () => HypeState): {
	readonly displayState: HypeState;
	readonly outgoingState: HypeState | null;
	readonly mix: number;
} {
	let displayState = $state<HypeState>(targetState());
	let outgoingState = $state<HypeState | null>(null);
	let mix = $state(1);

	$effect(() => {
		const next = targetState();
		// Reads below are untracked so per-frame mix updates don't retrigger the effect
		// and restart the transition.
		if (next === untrack(() => displayState)) return;

		untrack(() => {
			outgoingState = displayState;
			displayState = next;
			mix = 0;
		});

		const started = performance.now();
		let frame = 0;

		// Uses performance.now() (not the rAF timestamp) so both reads share one clock.
		const tick = (): void => {
			mix = crossfadeMix(performance.now() - started);
			if (mix < 1) {
				frame = requestAnimationFrame(tick);
				return;
			}
			outgoingState = null;
		};

		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	});

	return {
		get displayState() {
			return displayState;
		},
		get outgoingState() {
			return outgoingState;
		},
		get mix() {
			return mix;
		}
	};
}
