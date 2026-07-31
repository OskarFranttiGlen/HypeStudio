import type { HypeState } from '$lib/components/dashboard/studio-config';

/** True for hype tiers that should trigger the Gemini sentiment pipeline. */
export function isSpikeHypeState(state: HypeState): boolean {
	return state === 'hyped' || state === 'feral';
}
